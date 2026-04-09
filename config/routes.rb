Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check
  get "service-worker" => "rails/pwa#service_worker", as: :pwa_service_worker
  get "manifest" => "rails/pwa#manifest", as: :pwa_manifest

  namespace :api do
    resources :employees

    scope :insights do
      get :salary_by_country,    to: 'insights#salary_by_country'
      get :salary_by_job_title,  to: 'insights#salary_by_job_title'
      get :department_breakdown, to: 'insights#department_breakdown'
      get :top_earners,          to: 'insights#top_earners'
      get :country_headcount,    to: 'insights#country_headcount'
    end
  end

  root 'application#index'
  get '*path', to: 'application#index', constraints: ->(req) { !req.xhr? && req.format.html? }
end
