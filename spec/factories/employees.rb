FactoryBot.define do
  factory :employee do
    sequence(:first_name) { |n| Faker::Name.first_name }
    sequence(:last_name)  { |n| Faker::Name.last_name }
    sequence(:email)      { |n| "employee#{n}@example.com" }
    job_title       { %w[Engineer Designer Manager Analyst].sample }
    department      { %w[Engineering Design Product Finance].sample }
    country         { %w[US UK CA AU].sample }
    salary          { rand(40_000..150_000) }
    employment_type { 'full_time' }
    hire_date       { Faker::Date.between(from: 5.years.ago, to: Date.today) }
  end
end
