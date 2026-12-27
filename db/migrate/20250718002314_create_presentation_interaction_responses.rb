class CreatePresentationInteractionResponses < ActiveRecord::Migration[8.0]
  def change
    create_table :presentation_interaction_responses, id: :uuid do |t|
      t.references :presentation_interaction, null: false, foreign_key: true, type: :uuid
      t.references :membership, null: false, foreign_key: true, type: :uuid
      t.jsonb :response_data, null: false, default: {}
      t.uuid :submission_id

      t.timestamps
    end

    add_index :presentation_interaction_responses,
      [:presentation_interaction_id, :membership_id],
      name: "idx_pres_interaction_responses_on_interaction_and_membership"

    # One submitted form can only ever be recorded once.
    add_index :presentation_interaction_responses,
      [:membership_id, :submission_id],
      unique: true,
      name: "idx_pres_interaction_responses_on_membership_and_submission"
  end
end
