Rails.application.routes.draw do
  # root "pages#home" # Public home page for entire project

  mount ActionCable.server => "/ws"

  # CONCERNS #
  concern :bulk_delete do
    collection do
      delete :destroy
    end
  end

  # DEVISE PATHS #

  devise_for(
    :users,
    controllers: {
      sessions: "users/sessions"
    },
    path: "/",
    path_names: {
      sign_in: "login",
      sign_out: "logout"
    },
    only: [:sessions],
  )

  devise_for(
    :users,
    controllers: {
      passwords: "users/passwords",
      registrations: "users/registrations",
      unlocks: "users/unlocks",
      confirmations: "users/confirmations",
      # omniauth_callbacks: "users/omniauth_callbacks",
    },
    path_names: {
      sign_up: :register,
    },
    skip: [:sessions],
  )
  get "/", to: redirect("/circles"), as: "home"

  # RESOURCEFUL PATHS #

  resources :users

  # The link in an invitation email. The token is a query parameter.
  resource :invitation, only: [:show, :update]

  # SETTINGS PAGES #

  namespace :settings do
    get "/", to: redirect("/settings/general")
    [:general, :localizations].freeze.each do |path|
      get path, to: "#{path}#index"
      patch path, to: "#{path}#update"
    end

    scope ":circle_slug" do
      [:branding, :notifications].freeze.each do |path|
        get path, to: "#{path}#index"
        patch path, to: "#{path}#update"
      end

      resources :admins, only: [:index, :create, :destroy]
      resources :integrations, only: [:index, :new, :create, :edit, :update, :destroy], concerns: [:bulk_delete]
      get "mail", to: redirect(status: 301) { |params, _req|
        "/settings/#{params[:circle_slug]}/integrations"
      }
      get "mail/*path", to: redirect(status: 301) { |params, _req|
        "/settings/#{params[:circle_slug]}/integrations"
      }

      resources :templates, param: :slug, shallow: false, except: [:new], concerns: [:bulk_delete]
      resources :interaction_config_templates,
        path: "interaction_templates",
        param: :slug,
        as: :interaction_templates,
        shallow: false,
        concerns: [:bulk_delete] do
        member do
          get "member_ui/edit", action: :edit_member_ui, as: :edit_member_ui
        end
      end
      resources :message_templates,
        param: :slug,
        shallow: false,
        concerns: [:bulk_delete]
      namespace :templates do
        get ":template_slug/slides/:slug/edit", to: "slides#edit", as: :edit_slide
        post ":template_slug/slides", to: "slides#create", as: :create_slide
      end
    end
  end

  draw(:api)

  get "/preview/slide", to: "preview#slide", as: :preview_slide

  # Public presentation routes (shorter URL)
  get "/:circle_slug/p/:presentation_slug", to: "presentations/active#public_show", as: :circle_public_presentation
  get "/:circle_slug/p/:presentation_slug/memberships", to: "presentations/active#public_memberships", as: :circle_public_presentation_memberships
  get "/:circle_slug/p/:presentation_slug/interact", to: "presentations/interact#show", as: :circle_presentation_interact
  patch "/:circle_slug/p/:presentation_slug/interact", to: "presentations/interact#upsert"

  # :circle_slug being a param in the first position needs to come after any other first position routing names
  resources :circles, param: :circle_slug, only: [:new, :create, :index]

  # Nested resources under Circle with standard slug param
  scope ":circle_slug" do
    resource :circle, path: "/", param: :circle_slug, as: :circle, shallow: true, except: [:new, :create] do
      get :about

      resources :memberships, param: :slug, concerns: [:bulk_delete] do
        resources :invitations, only: [:create, :destroy], shallow: false, controller: "memberships/invitations"
      end

      resources :orgs, param: :slug do
        member do
          get :about
        end
      end

      get "templates", to: redirect(status: 301) { |params, _req|
        "/settings/#{params[:circle_slug]}/templates"
      }
      get "templates/*path", to: redirect(status: 301) { |params, _req|
        "/settings/#{params[:circle_slug]}/templates/#{params[:path]}"
      }
      get "interaction_templates", to: redirect(status: 301) { |params, _req|
        "/settings/#{params[:circle_slug]}/interaction_templates"
      }
      get "interaction_templates/*path", to: redirect(status: 301) { |params, _req|
        "/settings/#{params[:circle_slug]}/interaction_templates/#{params[:path]}"
      }

      resources :themes, param: :theme_slug
      resources :themes, param: :slug, except: [:show, :edit, :new, :index, :create, :update, :destroy] do
        get :about

        get "orgs", to: "theme_orgs#index"
        post "orgs", to: "theme_orgs#create"
        get "orgs/import", to: "theme_orgs#import"
        resources :theme_orgs, path: :orgs, param: :slug, shallow: false, as: :org, except: [:index, :create]

        # Presentation routes
        resources :presentations, param: :presentation_slug, shallow: false, except: [:edit]
        resources :presentations, param: :slug, shallow: false, except: [:show, :edit, :new, :index, :create, :update, :destroy] do
          # Presentation builder components
          resources :presentation_slides,
            path: "slides",
            param: :slug,
            shallow: false,
            as: :slides,
            controller: "presentations/slides"

          resources :interactions,
            path: "interactions",
            param: :slug,
            shallow: false,
            as: :interactions,
            controller: "presentations/interactions" do
            member do
              post :open_responses
              post :close_responses
              get "member_ui/edit", action: :edit_member_ui, as: :edit_member_ui
            end

            resources :interaction_responses,
              path: "responses",
              shallow: false,
              as: :responses,
              controller: "presentations/interaction_responses"
          end

          resources :presentation_elements,
            path: "elements",
            param: :slug,
            shallow: false,
            as: :elements,
            controller: "presentations/elements",
            concerns: [:bulk_delete]

          get "messaging", to: "presentations/messages#index", as: :messaging
          resources :presentation_messages,
            path: "messaging/messages",
            param: :slug,
            as: :messages,
            controller: "presentations/messages",
            except: [:index, :show] do
            member do
              post :send_message, as: :send
            end
          end

          resources :presentation_memberships,
            path: "memberships",
            as: :memberships,
            controller: "presentations/memberships",
            only: [:create, :destroy]

          # Active Presentation
          get "admin", as: :controls, to: "presentations/active#index"
          get "admin/overview", to: "presentations/active#overview", as: :overview
          get "admin/members", to: "presentations/active#members", as: :members
          get "admin/messaging", to: "presentations/active#messaging", as: :admin_messaging
          get "admin/settings", to: "presentations/active#settings", as: :admin_settings

          resources :template_updates, only: [:index, :create], controller: "presentations/template_updates"

          post "activate", to: "presentations#activate", as: :activate
          post "deactivate", to: "presentations#deactivate", as: :deactivate
          get "settings", to: "presentations#settings", as: :settings
          post "save_as_template", to: "presentations#save_as_template", as: :save_as_template
        end
      end
    end
  end

end
