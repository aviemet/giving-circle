class CreatePresentations < ActiveRecord::Migration[7.1]
  def change
    create_table :presentations, id: :uuid do |t|
      t.string :name, null: false
      t.boolean :active, null: false, default: false
      t.jsonb :settings, default: {}
      t.jsonb :element_controls, null: false, default: {}
      t.integer :template_version
      t.datetime :template_synced_at

      t.monetize :funding_goal, amount: { null: true, default: nil }

      t.references :active_slide, type: :uuid, foreign_key: { to_table: :slides }
      t.references :theme, type: :uuid, null: false, foreign_key: true
      t.references :template, type: :uuid, null: true, foreign_key: true

      t.string :slug, index: { unique: true }

      t.timestamps
    end
  end
end
