class MembershipInvitationMailer < ApplicationMailer
  def invite(invitation)
    @invitation = invitation
    @circle = invitation.circle
    @url = invitation_url(token: invitation.generate_token_for(:accept))
    @days = MembershipInvitation::EXPIRES_IN.in_days.to_i

    mail to: invitation.email, subject: t("membership_invitation_mailer.invite.subject", circle: @circle.name)
  end
end
