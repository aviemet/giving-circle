require "rails_helper"

RSpec.describe PresentationPolicy, type: :policy do
  let(:circle) { create(:circle) }
  let(:theme) { create(:theme, circle:) }
  let(:presentation) { create(:presentation, theme:) }

  shared_examples "circle admin only" do |action|
    it "allows super admins" do
      user = create(:user)
      user.add_role(:super_admin)

      expect(described_class.new(user, presentation).public_send(action)).to be(true)
    end

    it "allows circle admins" do
      user = create(:user)
      user.add_role(:admin, circle)

      expect(described_class.new(user, presentation).public_send(action)).to be(true)
    end

    it "denies theme admins" do
      user = create(:user)
      user.add_role(:admin, theme)

      expect(described_class.new(user, presentation).public_send(action)).to be(false)
    end

    it "denies theme editors" do
      user = create(:user)
      user.add_role(:editor, theme)

      expect(described_class.new(user, presentation).public_send(action)).to be(false)
    end

    it "denies unrelated users" do
      user = create(:user)

      expect(described_class.new(user, presentation).public_send(action)).to be(false)
    end
  end

  it "lets everyone who can create a presentation save one as a template" do
    super_admin, circle_admin, theme_admin, member = create_list(:user, 4)
    super_admin.add_role(:super_admin)
    circle_admin.add_role(:admin, circle)
    theme_admin.add_role(:admin, theme)

    [super_admin, circle_admin, theme_admin, member].each do |user|
      policy = described_class.new(user, presentation)

      expect(policy.save_as_template?).to be(true) if policy.create?
    end
  end

  %i[activate? controls? index? overview? members? messaging? settings? save_as_template? update_from_template?].each do |action|
    describe "##{action}" do
      it_behaves_like "circle admin only", action
    end
  end
end
