require "rails_helper"

RSpec.describe Presentations::TemplateUpdates do
  def template_with(*titles)
    template = create(:template)
    titles.each { |title| template.slides << create(:slide, title:, data: { "content" => [{ "id" => title }] }) }
    template
  end

  def updates_for(presentation)
    described_class.new(Presentation.find(presentation.id))
  end

  def titles(presentation)
    presentation.slides.reload.map(&:title)
  end

  it "offers nothing right after the presentation is created" do
    template = template_with("A", "B")
    presentation = template.create_presentation("Night", create(:theme, circle: template.circle))

    expect(updates_for(presentation).changes).to be_empty
  end

  it "offers changed and added slides, and tells which were edited here" do
    template = template_with("A", "B", "C")
    presentation = template.create_presentation("Night", create(:theme, circle: template.circle))
    a, b, = template.slides.reload.to_a
    [a, b].each { |slide| slide.update!(data: { "content" => [{ "id" => "new" }] }) }
    presentation.slides.second.update!(title: "Mine")
    template.slides << create(:slide, title: "D")

    changes = updates_for(presentation).changes

    expect(changes.map { |change| [change.source.title, change.added?, change.edited?] })
      .to eq([["A", false, false], ["B", false, true], ["D", true, false]])
  end

  it "does not offer slides that were deleted from the presentation" do
    template = template_with("A", "B")
    presentation = template.create_presentation("Night", create(:theme, circle: template.circle))
    presentation.slides.first.destroy!
    template.slides.reload.second.update!(title: "B2")

    expect(updates_for(presentation).changes.map { |change| change.source.title }).to eq(["B2"])
  end

  it "updates chosen slides in place, puts new ones where the template has them, and keeps local slides" do
    template = template_with("A", "B")
    presentation = template.create_presentation("Night", create(:theme, circle: template.circle))
    presentation.slides << create(:slide, title: "Local")
    original_id = presentation.slides.first.id
    a, b = template.slides.reload.to_a
    a.update!(title: "A2")
    b.update!(title: "B2")
    added = create(:slide, title: "Between")
    template.slides << added
    template.reorder_slides([a.id, added.id, b.id])

    updates_for(presentation).apply([a.id, added.id], version: template.reload.version)

    expect(titles(presentation)).to eq(["A2", "Between", "B", "Local"])
    expect(presentation.slides.first.id).to eq(original_id)
    expect(updates_for(presentation).changes).to be_empty
  end

  it "offers a declined slide again when the template next changes" do
    template = template_with("A")
    presentation = template.create_presentation("Night", create(:theme, circle: template.circle))
    slide = template.slides.reload.first
    slide.update!(title: "A2")
    updates_for(presentation).apply([], version: template.reload.version)
    expect(updates_for(presentation).changes).to be_empty

    slide.update!(title: "A3")

    expect(updates_for(presentation).changes.map { |change| change.source.title }).to eq(["A3"])
  end

  it "refuses updates chosen from an outdated list" do
    template = template_with("A")
    presentation = template.create_presentation("Night", create(:theme, circle: template.circle))
    seen_version = template.reload.version
    template.slides.reload.first.update!(title: "A2")

    expect { updates_for(presentation).apply([], version: seen_version) }.to raise_error(described_class::OutdatedVersionError)
  end

  it "ignores the key order of slide data" do
    slide = build(:slide, data: { "a" => 1, "b" => { "c" => 1, "d" => 2 } })
    reordered = build(:slide, title: slide.title, data: { "b" => { "d" => 2, "c" => 1 }, "a" => 1 })

    expect(slide.content_digest).to eq(reordered.content_digest)
  end
end
