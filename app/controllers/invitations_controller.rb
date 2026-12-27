# Where the link in an invitation email leads.
class InvitationsController < ApplicationController
  skip_before_action :authenticate_user!

  expose :invitation, -> { MembershipInvitation.find_by_token_for(:accept, params[:token]) }

  # @route GET /invitation (invitation)
  def show
    store_location_for(:user, invitation_path(token: params[:token])) if visitor_status == "sign_in"

    render inertia: "Auth/Invitations/Show", props: {
      status: visitor_status,
      token: params[:token],
      email: invitation&.email,
      circle_name: invitation&.circle&.name,
    }
  end

  # @route PATCH /invitation (invitation)
  # @route PUT /invitation (invitation)
  def update
    return redirect_to(invitation_path(token: params[:token])) unless ["new_account", "accept"].include?(visitor_status)

    acceptance = Memberships::AcceptInvitation.new(invitation:, user: current_user, password: new_password)

    if acceptance.call
      sign_in(acceptance.user) unless user_signed_in?
      redirect_to about_circle_path(invitation.circle), notice: t("invitations.notices.accepted", circle: invitation.circle.name)
    else
      redirect_to invitation_path(token: params[:token]), inertia: { errors: acceptance.errors }
    end
  end

  private

  def new_password
    params.fetch(:user, {}).permit(:password)[:password]
  end

  # What the visitor has to do next. Only someone holding the link can learn whether the email has an account.
  def visitor_status
    @visitor_status ||= if invitation.nil?
                          "invalid"
                        elsif user_signed_in?
                          current_user.email == invitation.email ? "accept" : "wrong_account"
                        else
                          User.exists?(email: invitation.email) ? "sign_in" : "new_account"
                        end
  end
end
