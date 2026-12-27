require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Slide deck APIs", type: :request do
  def add_slides(deck, *titles)
    titles.map do |title|
      Slide.new(title:).tap do |slide|
        slide.public_send("#{deck.model_name.singular}=", deck)
        slide.save!
      end
    end
  end

  def response_titles
    response.parsed_body["slides"].pluck("title")
  end

  [:template, :presentation].each do |kind|
    describe "#{kind} slides" do
      login_super_admin

      it "reorders, duplicates, and deletes slides" do
        circle = @admin.circles.first
        deck = kind == :template ? create(:template, circle:) : create(:presentation, theme: create(:theme, circle:))
        a, b = add_slides(deck, "A", "B")

        patch public_send("api_circle_#{kind}_slide_order_path", circle, deck), params: { slide_ids: [b.id, a.id] }
        expect(response).to be_successful
        expect(response_titles).to eq(%w[B A])

        post public_send("duplicate_api_circle_#{kind}_slide_path", circle, deck, b)
        expect(response_titles).to eq(["B", "B copy", "A"])

        delete public_send("api_circle_#{kind}_slide_path", circle, deck, a)
        expect(response_titles).to eq(["B", "B copy"])
      end

      it "rejects an order based on an outdated deck" do
        circle = @admin.circles.first
        deck = kind == :template ? create(:template, circle:) : create(:presentation, theme: create(:theme, circle:))
        a, = add_slides(deck, "A", "B")

        patch public_send("api_circle_#{kind}_slide_order_path", circle, deck), params: { slide_ids: [a.id] }

        expect(response).to have_http_status(:unprocessable_content)
      end
    end

    describe "#{kind} slides without permission" do
      login_user(:editor)

      it "does not delete" do
        circle = @user.roles.first.resource
        deck = kind == :template ? create(:template, circle:) : create(:presentation, theme: create(:theme, circle:))
        a, = add_slides(deck, "A")

        delete public_send("api_circle_#{kind}_slide_path", circle, deck, a)

        expect(Slide.exists?(a.id)).to be(true)
      end
    end
  end

  describe "deleting a template slide that presentations copied" do
    login_super_admin

    it "keeps the copy" do
      circle = @admin.circles.first
      template = create(:template, circle:)
      slide, = add_slides(template, "Intro")
      presentation = template.create_presentation("Night", create(:theme, circle:))

      delete api_circle_template_slide_path(circle, template, slide)

      expect(response).to be_successful
      expect(presentation.slides.reload.map(&:title)).to eq(["Intro"])
    end
  end
end
