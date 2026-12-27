require "rails_helper"

RSpec.describe SlideDeck do
  def add_slides(deck, *titles)
    titles.map do |title|
      Slide.new(title:).tap do |slide|
        slide.public_send("#{deck.model_name.singular}=", deck)
        slide.save!
      end
    end
  end

  def titles(deck)
    deck.class.includes(:slides).find(deck.id).slides.map(&:title)
  end

  [:template, :presentation].each do |kind|
    context "with a #{kind}" do
      it "keeps slides in the order they were added, even after edits" do
        deck = create(kind)
        first, = add_slides(deck, "A", "B", "C")
        first.update!(data: { root: {} })

        expect(titles(deck)).to eq(%w[A B C])
      end

      it "reorders slides" do
        deck = create(kind)
        a, b, c = add_slides(deck, "A", "B", "C")

        deck.reorder_slides([c, a, b].map(&:id))

        expect(titles(deck)).to eq(%w[C A B])
      end

      it "refuses an order that does not match the deck" do
        deck = create(kind)
        a, = add_slides(deck, "A", "B")

        expect { deck.reorder_slides([a.id]) }.to raise_error(described_class::OutdatedOrderError)
        expect(titles(deck)).to eq(%w[A B])
      end

      it "duplicates a slide next to the original" do
        deck = create(kind)
        a, = add_slides(deck, "A", "B")

        deck.duplicate_slide(a)

        expect(titles(deck)).to eq(["A", "A copy", "B"])
        expect(deck.slides.map(&:slug).uniq.length).to eq(3)
      end

      it "deletes its slides when destroyed" do
        deck = create(kind)
        add_slides(deck, "A", "B")

        expect { deck.destroy! }.to change(Slide, :count).by(-2)
      end
    end
  end

  it "adds new slides after slides that never had a position" do
    deck = create(:template)
    add_slides(deck, "Old 1", "Old 2")
    SlideParent.where(parentable: deck).find_each { |parent| parent.update!(order: nil) }
    add_slides(deck, "New")

    expect(titles(deck)).to eq(["Old 1", "Old 2", "New"])
  end

  it "keeps the template order when copying to a presentation" do
    template = create(:template)
    a, b, c = add_slides(template, "A", "B", "C")
    template.reorder_slides([b, c, a].map(&:id))

    presentation = template.create_presentation("Night", create(:theme, circle: template.circle))

    expect(titles(presentation)).to eq(%w[B C A])
    expect(presentation.slides.map(&:source_slide_id)).to eq([b, c, a].map(&:id))
  end
end
