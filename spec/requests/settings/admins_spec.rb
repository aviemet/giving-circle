require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Settings::Admins", type: :request do
  def admin_of(circle)
    user = create(:user, confirmed_at: Time.current)
    user.add_role(:admin, circle)
    user
  end

  def emails(prop)
    inertia.props[prop].pluck(:email)
  end

  it "lists the circle's admins and the members who could become one" do
    circle = create(:circle)
    admin = admin_of(circle)
    primary, additional = create_list(:user, 2)
    create(:membership, circle:, person: primary.person).others << additional.person
    create(:membership, circle:)
    admin_of(create(:circle))
    create(:membership, person: create(:user).person)
    sign_in admin

    get settings_admins_path(circle)

    expect(emails(:admins)).to eq([admin.email])
    expect(emails(:candidates)).to contain_exactly(primary.email, additional.email)
  end

  it "makes a member an admin of this circle only" do
    circle = create(:circle)
    member = create(:user)
    create(:membership, circle:, person: member.person)
    sign_in admin_of(circle)

    post settings_admins_path(circle), params: { user_id: member.id }

    expect(response).to redirect_to(settings_admins_path(circle))
    expect(member.reload.roles.sole).to have_attributes(name: "admin", resource: circle)
  end

  it "does not make someone outside the circle an admin" do
    circle = create(:circle)
    outsider = create(:user)
    create(:membership, person: outsider.person)
    sign_in admin_of(circle)

    post settings_admins_path(circle), params: { user_id: outsider.id }

    expect(response).to have_http_status(:not_found)
    expect(circle.admins).not_to include(outsider)
  end

  it "removes an admin but keeps their membership" do
    circle = create(:circle)
    other = admin_of(circle)
    membership = create(:membership, circle:, person: other.person)
    current = admin_of(circle)
    sign_in current

    delete settings_admin_path(circle, other.id)

    expect(circle.admins).to contain_exactly(current)
    expect(Membership.exists?(membership.id)).to be(true)
  end

  it "keeps the last admin" do
    circle = create(:circle)
    admin = admin_of(circle)
    sign_in admin

    delete settings_admin_path(circle, admin.id)

    expect(flash[:alert]).to eq(I18n.t("settings.admins.errors.last_admin"))
    expect(circle.admins).to contain_exactly(admin)
  end

  it "lets an admin step down" do
    circle = create(:circle)
    remaining = admin_of(circle)
    admin = admin_of(circle)
    sign_in admin

    delete settings_admin_path(circle, admin.id)

    expect(response).to redirect_to(circles_path)
    expect(circle.admins).to contain_exactly(remaining)
  end

  it "is refused to admins of other circles" do
    circle = create(:circle)
    admin = admin_of(circle)
    admin_of(circle)
    outsider = admin_of(create(:circle))
    create(:membership, circle:, person: outsider.person)
    sign_in outsider

    get settings_admins_path(circle)
    expect(response).to have_http_status(:not_found)
    post settings_admins_path(circle), params: { user_id: outsider.id }
    delete settings_admin_path(circle, admin.id)

    expect(circle.admins).to include(admin)
    expect(circle.admins).not_to include(outsider)
  end
end
