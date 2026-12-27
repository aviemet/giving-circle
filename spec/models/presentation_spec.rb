# == Schema Information
#
# Table name: presentations
#
#  id                    :uuid             not null, primary key
#  active                :boolean          default(FALSE), not null
#  element_controls      :jsonb            not null
#  funding_goal_cents    :integer
#  funding_goal_currency :string           default("USD"), not null
#  name                  :string           not null
#  settings              :jsonb
#  slug                  :string
#  template_synced_at    :datetime
#  template_version      :integer
#  created_at            :datetime         not null
#  updated_at            :datetime         not null
#  active_slide_id       :uuid
#  template_id           :uuid
#  theme_id              :uuid             not null
#
# Indexes
#
#  index_presentations_on_active_slide_id  (active_slide_id)
#  index_presentations_on_slug             (slug) UNIQUE
#  index_presentations_on_template_id      (template_id)
#  index_presentations_on_theme_id         (theme_id)
#
# Foreign Keys
#
#  fk_rails_...  (active_slide_id => slides.id)
#  fk_rails_...  (template_id => templates.id)
#  fk_rails_...  (theme_id => themes.id)
#
require "rails_helper"

RSpec.describe Presentation do
  describe "Validations" do
    it "is valid with valid attributes" do
      expect(build(:presentation)).to be_valid
    end

    it "is invalid when finalist_count is not positive" do
      presentation = build(:presentation)
      presentation.settings = { finalist_count: 0 }

      expect(presentation).not_to be_valid
      expect(presentation.errors[:settings]).to be_present
    end

    it "is invalid with invalid attributes" do
      expect(build(:presentation, name: nil)).not_to be_valid
    end
  end

  describe "Associations" do
    it { is_expected.to belong_to(:theme) }
    it { is_expected.to have_many(:memberships).through(:presentations_memberships) }
    it { is_expected.to have_many(:orgs).through(:presentations_orgs) }
    it { is_expected.to have_many(:elements).through(:presentations_elements) }

    describe "#orgs" do
      it "includes ask_cents and ask_currency from the join table" do
        presentation = create(:presentation)
        org = create(:org, circle: presentation.circle)
        create(:presentations_org, presentation: presentation, org: org, ask_cents: 20_000, ask_currency: "USD")

        loaded = presentation.orgs.find { |presentation_org| presentation_org.id == org.id }

        expect(loaded.ask_cents).to eq(20_000)
        expect(loaded.ask_currency).to eq("USD")
      end

      it "returns a successful count value" do
        presentation = create(:presentation)
        first_org = create(:org, circle: presentation.circle)
        second_org = create(:org, circle: presentation.circle)
        create(:presentations_org, presentation: presentation, org: first_org)
        create(:presentations_org, presentation: presentation, org: second_org)
        create(:org, circle: presentation.circle)

        expect(presentation.orgs.count).to eq(2)
      end

      it "loads ask values when accessed after includes_associated" do
        presentation = create(:presentation)
        org = create(:org, circle: presentation.circle)
        create(:presentations_org, presentation: presentation, org: org, ask_cents: 20_000, ask_currency: "USD")

        loaded = described_class.includes_associated.find(presentation.id)
        presentation_org = loaded.orgs.find { |candidate| candidate.id == org.id }

        expect(presentation_org.ask_cents).to eq(20_000)
        expect(presentation_org.ask_currency).to eq("USD")
      end
    end
  end

  describe "org sync" do
    it "copies theme orgs after create when presentation has none" do
      theme = create(:theme)
      org = create(:org, circle: theme.circle)
      create(:themes_org, theme: theme, org: org)

      presentation = create(:presentation, theme: theme)

      expect(presentation.orgs).to contain_exactly(org)
    end
  end

  describe "#save_with_template_contents" do
    it "copies slide thumbnails from the template" do
      template = create(:template)
      slide = create(:slide, title: "Intro")
      slide.thumbnail.attach(
        io: StringIO.new("img"),
        filename: "thumb.jpg",
        content_type: "image/jpeg",
      )
      template.slides << slide
      theme = create(:theme, circle: template.circle)
      presentation = build(:presentation, theme:, template:)

      presentation.save_with_template_contents

      copied = presentation.slides.find_by!(title: "Intro")
      expect(copied.thumbnail).to be_attached
      expect(copied.thumbnail.blob).to eq(slide.thumbnail.blob)
    end
  end

  describe "participants" do
    it "adds active circle memberships with their funds on create" do
      circle = create(:circle)
      member = create(:membership, circle:, funds_cents: 75_000)
      create(:membership, circle:, active: false)

      presentation = create(:presentation, theme: create(:theme, circle:))

      expect(presentation.memberships).to contain_exactly(member)
      expect(presentation.available_funds_for(member).cents).to eq(75_000)
    end

    it "gives later additions a place in existing interactions" do
      presentation = create(:presentation)
      interaction = create(:presentation_interaction, presentation:)
      member = create(:membership, circle: presentation.circle)

      presentation.add_memberships([member])
      presentation.add_memberships([member])

      expect(presentation.presentations_memberships.count).to eq(1)
      expect(interaction.interaction_memberships.pluck(:membership_id)).to eq([member.id])
    end
  end

  describe "#deactivate" do
    it "ends the presentation and closes open interactions" do
      presentation = create(:presentation, active: true)
      interaction = create(:presentation_interaction, presentation:, accepting_responses: true)

      presentation.deactivate

      expect(presentation.reload).not_to be_active
      expect(interaction.reload).not_to be_accepting_responses
    end
  end

  describe "#deck_version" do
    it "changes when a slide is added or edited" do
      presentation = create(:presentation)
      slide = create(:slide)
      empty = presentation.deck_version
      presentation.slides << slide
      added = described_class.find(presentation.id).deck_version
      slide.update!(title: "Edited")
      edited = described_class.find(presentation.id).deck_version

      expect([empty, added, edited].uniq.length).to eq(3)
    end
  end
end
