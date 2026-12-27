class CreateMembershipInvitations < ActiveRecord::Migration[8.1]
  def change
    create_table :membership_invitations, id: :uuid do |t|
      t.references :membership, null: false, foreign_key: true, type: :uuid, index: false
      t.references :person, null: false, foreign_key: true, type: :uuid
      t.references :invited_by, foreign_key: { to_table: :users, on_delete: :nullify }, type: :uuid
      t.string :email, null: false
      t.datetime :sent_at, null: false
      t.datetime :accepted_at

      t.timestamps
    end

    add_index :membership_invitations, [:membership_id, :person_id], unique: true
  end
end
