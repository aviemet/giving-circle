# Three presentations, one for each stage worth testing:
#   Practice Night   - its template has changed since, so template updates are waiting for review
#   Allocation Night - up to date and ready to start
#   Live Night       - running, with votes and allocations in and pledges open
if Rails.env.development?
  circle = Circle.find_by!(slug: "battery-powered")
  template = circle.templates.find_by!(slug: "allocation-night")
  theme = circle.themes.first

  # Must come first, because it changes the template that the others are created from.
  Presentation.transaction do
    unless theme.presentations.exists?(name: "Practice Night")
      practice = template.create_presentation("Practice Night", theme)

      # Changed in both places, so the update must be chosen by hand.
      practice.slides.find_by!(title: "Results").update!(title: "Our Results")
      practice.copy_slide(practice.slides.first, title: "Only in this presentation")

      template.slides.find_by!(title: "Results").update!(title: "Final Results")
      template.slides.find_by!(title: "Timer").update!(title: "Discussion Timer")
      template.copy_slide(template.slides.first, title: "Thank You")
    end
  end

  live_settings = {
    question: Faker::ChuckNorris.fact,
    matched_funds_multiplier: 2,
  }

  Presentation.transaction do
    unless theme.presentations.exists?(name: "Allocation Night")
      template.create_presentation("Allocation Night", theme).update!(settings: live_settings)
    end
  end

  unless theme.presentations.exists?(name: "Live Night")
    live = nil

    # Inactive until the responses are committed, so that they do not each schedule a cache refresh.
    Presentation.transaction do
      live = template.create_presentation("Live Night", theme)
      live.update!(settings: live_settings)
      live.interactions.find_each(&:sync_interaction_memberships!)

      random = Random.new(42)
      orgs = live.orgs.to_a
      # The people who can sign in have not answered yet, so they can be used to test the member screens.
      responders = live.memberships.where.not(person_id: User.select(:person_id)).order(:number).to_a.first(35)

      # Splits a whole number between some organizations.
      split = lambda do |total, choices|
        cuts = Array.new(choices.size - 1) { random.rand(0..total) }.sort
        parts = [0, *cuts, total].each_cons(2).map { |from, to| to - from }
        choices.zip(parts).map { |org, part| { org_id: org.id, amount_cents: part } }
      end

      vote = live.interactions.find_by!(name: "Finalist vote")
      responders.each do |membership|
        total = vote.available_votes_for(membership)
        vote.interaction_responses.create!(
          membership:,
          response_data: { votes: split.call(total, orgs.sample(4, random:)) },
        )
      end

      snapshot = PresentationValues::Aggregator.call(live)
      finalists = orgs.select { |org| snapshot[:finalist_org_ids].include?(org.id) }

      allocation = live.interactions.find_by!(name: "Allocation round")
      responders.each do |membership|
        allocation.interaction_responses.create!(
          membership:,
          response_data: { allocations: split.call(live.available_funds_for(membership).cents, finalists) },
        )
      end

      pledges = live.interactions.find_by!(name: "Pledges")
      responders.first(6).each_with_index do |membership, index|
        pledges.interaction_responses.create!(
          membership:,
          response_data: {
            pledges: [{ org_id: finalists[index % finalists.size].id, amount_cents: 25_000 * (index + 1) }],
            anonymous: index.even?,
          },
        )
      end

      pledges.open_responses!
    end

    live.update!(active: true, active_slide: live.slides.find_by!(title: "Allocation"))
  end
end
