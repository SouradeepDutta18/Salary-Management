class Employee < ApplicationRecord
  EMPLOYMENT_TYPES = %w[full_time part_time contract].freeze

  validates :first_name, presence: true
  validates :last_name,  presence: true
  validates :email,      presence: true, uniqueness: { case_sensitive: false }
  validates :job_title,  presence: true
  validates :department, presence: true
  validates :country,    presence: true
  validates :salary,     presence: true, numericality: { greater_than: 0 }
  validates :employment_type, presence: true, inclusion: { in: EMPLOYMENT_TYPES }
  validates :hire_date,  presence: true

  before_save { email.downcase! }

  scope :by_country, ->(country) { where(country: country) }
  scope :by_job_title, ->(title) { where(job_title: title) }

  def full_name
    "#{first_name} #{last_name}"
  end

  def self.salary_stats_by_country(country)
    result = by_country(country).pick(
      Arel.sql('MIN(salary), MAX(salary), AVG(salary), COUNT(*)')
    )
    return nil if result.nil? || result[3].zero?

    { min: result[0].to_f, max: result[1].to_f, avg: result[2].to_f, count: result[3] }
  end

  def self.avg_salary_by_job_title_and_country(job_title, country)
    avg = where(job_title: job_title, country: country).average(:salary)
    avg&.to_f
  end
end
