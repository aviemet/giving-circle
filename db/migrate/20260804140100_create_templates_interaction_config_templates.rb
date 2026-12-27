class CreateTemplatesInteractionConfigTemplates < ActiveRecord::Migration[8.1]
  def change
    create_table :templates_interaction_config_templates, id: :uuid do |t|
      t.references :template, null: false, foreign_key: true, type: :uuid
      t.references :interaction_config_template,
        null: false,
        foreign_key: true,
        type: :uuid,
        index: { name: "index_templates_interaction_config_templates_on_config" }
      t.integer :order, null: false

      t.timestamps
    end

    add_index :templates_interaction_config_templates,
      [:template_id, :interaction_config_template_id],
      unique: true,
      name: "index_templates_interaction_config_templates_uniqueness"
  end
end
