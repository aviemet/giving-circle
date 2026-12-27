# Connects the account of whoever accepts an invitation to the membership they were invited to.
#
# Someone without an account gets one for the person the admin entered. Someone whose account already
# belongs to a person, such as a member of another circle, takes that entered person's place.
class Memberships::AcceptInvitation
  attr_reader :user, :errors

  def initialize(invitation:, user: nil, password: nil)
    @invitation = invitation
    @user = user
    @password = password
    @errors = {}
  end

  def call
    @invitation.with_lock do
      if @invitation.accepted_at?
        @errors[:base] = I18n.t("invitations.errors.already_accepted")
      else
        connect_account
        @invitation.update!(accepted_at: Time.current) if @errors.empty?
      end
    end

    @errors.empty?
  end

  private

  def connect_account
    if @user.nil?
      create_account
    elsif @user.person.nil?
      @user.update!(person: @invitation.person)
    elsif @invitation.membership.members.include?(@user.person)
      @errors[:base] = I18n.t("invitations.errors.already_member")
    else
      take_place_of(@invitation.person)
    end
  end

  # Receiving the email proves the address, so the account needs no separate confirmation.
  def create_account
    @user = User.new(email: @invitation.email, password: @password, person: @invitation.person)
    @user.skip_confirmation!
    @errors = @user.errors unless @user.save
  end

  def take_place_of(entered_person)
    membership = @invitation.membership
    if membership.person_id == entered_person.id
      membership.update!(person: @user.person)
    else
      membership.memberships_people.find_by!(person: entered_person).update!(person: @user.person)
    end

    @invitation.update!(person: @user.person)
    entered_person.destroy_if_unused!
  end
end
