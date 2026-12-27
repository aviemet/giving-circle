# Saves a membership together with the people who share it, or nothing at all.
#
# People with an account keep the name they have: they may belong to other circles, so one
# circle's admins cannot rename them.
class Memberships::Save
  def initialize(membership:, attributes:)
    attributes = attributes.to_h.with_indifferent_access
    @membership = membership
    @person_attributes = attributes.delete(:person)
    @others_attributes = attributes.delete(:others)
    @attributes = attributes
  end

  def call
    assign_attributes
    return false unless valid?

    Membership.transaction do
      @membership.save!
      save_others unless @others.nil?
    end
    @membership.others.reset
    true
  end

  private

  def assign_attributes
    @membership.assign_attributes(@attributes)
    assign_primary_person if @person_attributes
    # Leaving out the additional people keeps them. An empty list removes them.
    @others = @others_attributes&.map { |attributes| find_or_build_other(attributes) }
  end

  def assign_primary_person
    person = @membership.person || @membership.build_person
    person.assign_attributes(@person_attributes) unless person.account?
  end

  # Returns nil when the id is not one of this membership's own people.
  def find_or_build_other(attributes)
    names = attributes.slice(:first_name, :last_name)
    return Person.new(names) if attributes[:id].blank?

    person = @membership.others.find_by(id: attributes[:id])
    person.assign_attributes(names) if person && !person.account?
    person
  end

  def valid?
    @membership.valid?
    @others&.each_with_index { |person, index| add_other_errors(person, index) }
    @membership.errors.empty?
  end

  def add_other_errors(person, index)
    if person.nil?
      @membership.errors.add(:"others.#{index}.first_name", I18n.t("memberships.validations.person_removed"))
    elsif person.invalid?
      person.errors.each { |error| @membership.errors.add(:"others.#{index}.#{error.attribute}", error.message) }
    end
  end

  def save_others
    @others.each(&:save!)
    removed = @membership.memberships_people.where.not(person_id: @others.map(&:id)).includes(:person).to_a
    removed.each do |link|
      link.destroy!
      @membership.invitations.where(person: link.person).destroy_all
      link.person.destroy_if_unused!
    end
    (@others.map(&:id) - @membership.memberships_people.pluck(:person_id)).each do |person_id|
      @membership.memberships_people.create!(person_id:)
    end
  end
end
