class Memberships::InvitationsController < ApplicationController
  expose :circle, id: -> { params[:circle_slug] }, find_by: :slug
  expose :membership, id: -> { params[:membership_slug] }, scope: -> { circle.memberships }, find_by: :slug

  strong_params :invitation, permit: [:person_id, :email]

  # Inviting someone again sends a new link and stops the old one from working.
  # @route POST /:circle_slug/memberships/:membership_slug/invitations (membership_invitations)
  def create
    invitation = membership.invitations.find_or_initialize_by(person: invited_person)
    authorize invitation
    invitation.assign_attributes(email: invitation_params[:email], invited_by: current_user, sent_at: Time.current)

    if invitation.person.account?
      redirect_to membership_path(circle, membership), alert: t("invitations.errors.has_account")
    elsif invitation.save
      MembershipInvitationMailer.invite(invitation).deliver_later
      redirect_to membership_path(circle, membership), notice: t("invitations.notices.sent", email: invitation.email)
    else
      redirect_to membership_path(circle, membership), inertia: { errors: invitation.errors }
    end
  end

  # @route DELETE /:circle_slug/memberships/:membership_slug/invitations/:id (membership_invitation)
  def destroy
    invitation = membership.invitations.pending.find(params.expect(:id))
    authorize invitation

    invitation.destroy!
    redirect_to membership_path(circle, membership), notice: t("invitations.notices.cancelled")
  end

  private

  def invited_person
    membership.members.find { |person| person.id == invitation_params[:person_id] } || raise(ActiveRecord::RecordNotFound)
  end
end
