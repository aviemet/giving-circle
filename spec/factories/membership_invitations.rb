FactoryBot.define do
  factory :membership_invitation do
    membership
    person { membership.person }
    email { Faker::Internet.unique.email }
    sent_at { Time.current }
  end
end
