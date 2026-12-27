# == Schema Information
#
# Table name: templates
#
#  id         :uuid             not null, primary key
#  name       :string
#  settings   :jsonb            not null
#  slug       :string
#  version    :integer          default(0), not null
#  created_at :datetime         not null
#  updated_at :datetime         not null
#  circle_id  :uuid             not null
#
# Indexes
#
#  index_templates_on_circle_id  (circle_id)
#  index_templates_on_slug       (slug) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (circle_id => circles.id)
#
require "rails_helper"

RSpec.describe Template, type: :model do
  describe "Associations" do
    it { is_expected.to belong_to(:circle) }
    it { is_expected.to have_many(:slides).through(:slide_parents) }
    it { is_expected.to have_many(:message_templates).through(:templates_message_templates) }
  end

  describe "#create_presentation" do
    it "creates a presentation and copies template slides and linked messages" do
      circle = create(:circle)
      theme = create(:theme, circle:)
      template = create(:template, circle:)
      slide = create(:slide, title: "Intro")
      template.slides << slide
      email_template = create(:message_template, circle:, name: "Interact invitation")
      sms_template = create(:message_template, :sms, circle:, name: "Interact invitation SMS")
      unrelated_template = create(:message_template, circle:, name: "Unrelated")
      template.message_templates = [email_template, sms_template]

      presentation = template.create_presentation("Allocation Night", theme)

      expect(presentation).to be_persisted
      expect(presentation.template).to eq(template)
      expect(presentation.slides.count).to eq(1)
      expect(presentation.slides.first.title).to eq("Intro")
      expect(presentation.slides.first.source_slide).to eq(slide)
      expect(presentation.messages.count).to eq(2)
      expect(presentation.messages.map(&:name)).to contain_exactly(
        "Interact invitation",
        "Interact invitation SMS",
      )
      expect(presentation.messages.map(&:message_template)).to contain_exactly(
        email_template,
        sms_template,
      )
      expect(presentation.messages.map(&:message_template)).not_to include(unrelated_template)
    end
  end

  describe "#create_presentation with event setup" do
    it "copies interactions, settings and budgets" do
      circle = create(:circle)
      membership = create(:membership, circle:)
      template = create(:template, circle:, settings: { finalist_count: 3 })
      template.replace_interaction_config_templates(create_list(:interaction_config_template, 2, circle:))

      presentation = template.create_presentation("Allocation Night", create(:theme, circle:))

      expect(presentation.settings.finalist_count).to eq(3)
      expect(presentation.interactions.order(:created_at).map(&:name)).to eq(template.interaction_config_templates.map(&:name))
      expect(presentation.interactions.first.interaction_memberships.map(&:membership)).to eq([membership])
    end

    it "creates nothing when part of the template cannot be copied" do
      template = create(:template)
      template.slides << create(:slide)
      theme = create(:theme, circle: template.circle)
      template.replace_interaction_config_templates([create(:interaction_config_template, circle: template.circle)])
      template.interaction_config_templates.first.tap { |config| config.name = "" }.save!(validate: false)

      expect {
        template.reload.create_presentation("Allocation Night", theme)
      }.to raise_error(ActiveRecord::RecordInvalid)

      expect(theme.presentations.count).to eq(0)
      expect(Slide.count).to eq(1)
    end

    it "rejects a template from another circle" do
      expect {
        create(:template).create_presentation("Allocation Night", create(:theme))
      }.to raise_error(ActiveRecord::RecordInvalid)
    end
  end

  describe "#destroy" do
    it "keeps presentations and their slides" do
      template = create(:template)
      slide = create(:slide, title: "Intro")
      template.slides << slide
      presentation = template.create_presentation("Night", create(:theme, circle: template.circle))

      described_class.find(template.id).destroy!

      expect(presentation.reload.template).to be_nil
      expect(presentation.slides.reload.map(&:title)).to eq(["Intro"])
    end
  end

  describe "slug regeneration" do
    it "updates the slug when the name changes" do
      template = create(:template, name: "Original Name")

      template.update!(name: "Renamed Template")

      expect(template.slug).to eq("renamed-template")
    end
  end
end
