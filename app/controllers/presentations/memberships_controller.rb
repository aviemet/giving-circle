class Presentations::MembershipsController < ApplicationController
  expose :circle, id: -> { params[:circle_slug] }, find_by: :slug
  expose :theme, id: -> { params[:theme_slug] }, scope: -> { circle.themes }, find_by: :slug
  expose :presentation, id: -> { params[:presentation_slug] }, scope: -> { theme.presentations }, find_by: :slug

  # @route POST /:circle_slug/themes/:theme_slug/presentations/:presentation_slug/memberships (theme_presentation_memberships)
  def create
    authorize presentation, :manage_members?

    presentation.add_memberships(circle.memberships.where(id: params.expect(membership_ids: [])))

    redirect_to members_path, notice: t("presentations.active.members.notices.added")
  end

  # @route DELETE /:circle_slug/themes/:theme_slug/presentations/:presentation_slug/memberships/:id (theme_presentation_membership)
  def destroy
    authorize presentation, :manage_members?

    presentation_membership = presentation.presentations_memberships.find_by!(membership_id: params.expect(:id))

    if presentation_membership.destroy
      redirect_to members_path, notice: t("presentations.active.members.notices.removed")
    else
      redirect_to members_path, alert: presentation_membership.errors.full_messages.to_sentence
    end
  end

  private

  def members_path
    theme_presentation_members_path(params[:circle_slug], params[:theme_slug], params[:presentation_slug])
  end
end
