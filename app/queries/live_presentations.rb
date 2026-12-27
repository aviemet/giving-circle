# The running presentations that a user can take part in as a member.
class LivePresentations
  def self.for(user:)
    return Presentation.none if user.person_id.nil?

    memberships = Membership.where(active: true).including_person(user.person_id)

    Presentation
      .where(active: true, id: PresentationsMembership.where(membership: memberships).select(:presentation_id))
      .includes(theme: :circle)
      .order(:name)
  end
end
