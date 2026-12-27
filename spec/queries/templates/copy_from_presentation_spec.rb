require "rails_helper"

RSpec.describe Templates::CopyFromPresentation do
  describe ".call with a new template name" do
    it "creates a template with copied slides" do
      circle = create(:circle)
      theme = create(:theme, circle:)
      template = create(:template, circle:)
      presentation = create(:presentation, theme:, template:)
      source_slide = create(:slide, title: "Intro")
      source_slide.thumbnail.attach(
        io: StringIO.new("img"),
        filename: "thumb.jpg",
        content_type: "image/jpeg",
      )
      presentation.slides << source_slide

      result = described_class.call(presentation:, name: "Exported Template")

      expect(result).to be_persisted
      expect(result.name).to eq("Exported Template")
      expect(result.circle).to eq(circle)
      expect(result.slides.count).to eq(1)
      expect(result.slides.first.title).to eq("Intro")
      expect(result.slides.first.source_slide_id).to be_nil
      expect(result.slides.first.thumbnail).to be_attached
      expect(result.slides.first.thumbnail.blob).to eq(source_slide.thumbnail.blob)
    end
  end

  describe ".call with interactions, messages and settings" do
    it "links identical library items and creates new ones for changed content" do
      circle = create(:circle)
      vote = create(:interaction_config_template, circle:, name: "Vote")
      invitation = create(:message_template, circle:, name: "Invitation")
      source = create(:template, circle:, settings: { finalist_count: 3 })
      source.replace_interaction_config_templates([vote])
      source.message_templates = [invitation]
      presentation = source.create_presentation("Night", create(:theme, circle:))
      presentation.messages.first.update!(subject: "Changed")

      result = described_class.call(presentation:, name: "Exported")

      expect(result.settings).to eq("finalist_count" => 3)
      expect(result.interaction_config_templates).to eq([vote])
      expect(result.message_templates.map(&:subject)).to eq(["Changed"])
      expect(result.message_templates).not_to include(invitation)
      expect(invitation.reload.subject).not_to eq("Changed")
    end
  end

  describe ".call with the source template" do
    it "updates slides in place so other presentations stay linked" do
      template = create(:template)
      theme = create(:theme, circle: template.circle)
      kept, removed = %w[Intro Removed].map { |title| create(:slide, title:).tap { |slide| template.slides << slide } }
      presentation = template.create_presentation("Night", theme)
      other = template.create_presentation("Other", theme)
      presentation.slides.find_by!(title: "Intro").update!(title: "Better intro")
      presentation.slides.find_by!(title: "Removed").destroy!
      presentation.slides << create(:slide, title: "Local")
      template.slides << create(:slide, title: "Unseen")

      described_class.call(presentation: Presentation.find(presentation.id), template: Template.find(template.id))

      expect(template.reload.slides.map(&:title)).to eq(["Better intro", "Local", "Unseen"])
      expect(template.slides.first).to eq(kept)
      expect(Slide.exists?(removed.id)).to be(false)
      expect(Presentations::TemplateUpdates.new(other.reload).changes.map { |change| change.source.title })
        .to eq(["Better intro", "Local", "Unseen"])
      expect(presentation.slides.reload.map(&:source_slide_id)).to eq(template.slides.first(2).map(&:id))
    end

    it "changes a library item only when no other template uses it" do
      circle = create(:circle)
      own, shared = %w[Own Shared].map { |name| create(:message_template, circle:, name:) }
      template = create(:template, circle:)
      template.message_templates = [own, shared]
      create(:template, circle:).message_templates = [shared]
      presentation = template.create_presentation("Night", create(:theme, circle:))
      presentation.messages.each { |message| message.update!(subject: "Changed") }

      described_class.call(presentation:, template:)

      expect(own.reload.subject).to eq("Changed")
      expect(shared.reload.subject).not_to eq("Changed")
      expect(template.reload.message_templates.map(&:subject)).to eq(%w[Changed Changed])
      expect(template.message_templates).not_to include(shared)
    end
  end
end
