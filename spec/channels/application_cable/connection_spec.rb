require "rails_helper"

RSpec.describe ApplicationCable::Connection, type: :channel do
  it "identifies the signed-in user" do
    user = create(:user)

    connect "/ws", env: { "warden" => instance_double(Warden::Proxy, user: user) }

    expect(connection.current_user).to eq(user)
  end

  it "rejects visitors who are not signed in" do
    expect {
      connect "/ws", env: { "warden" => instance_double(Warden::Proxy, user: nil) }
    }.to have_rejected_connection
  end
end
