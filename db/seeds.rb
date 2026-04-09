require 'set'

BATCH_SIZE = 500

COUNTRIES = %w[US UK CA AU DE FR IN SG JP BR].freeze

JOB_TITLES = [
  'Software Engineer', 'Senior Software Engineer', 'Staff Engineer',
  'Product Manager', 'Senior Product Manager',
  'Data Analyst', 'Senior Data Analyst', 'Data Scientist',
  'UX Designer', 'Senior UX Designer',
  'DevOps Engineer', 'Site Reliability Engineer',
  'QA Engineer', 'Technical Lead',
  'HR Manager', 'Recruiter', 'HR Specialist',
  'Finance Analyst', 'Senior Finance Analyst', 'Controller',
  'Marketing Manager', 'Content Strategist',
  'Sales Representative', 'Account Executive',
  'Customer Success Manager', 'Support Specialist'
].freeze

DEPARTMENTS = {
  'Software Engineer'         => 'Engineering',
  'Senior Software Engineer'  => 'Engineering',
  'Staff Engineer'            => 'Engineering',
  'Technical Lead'            => 'Engineering',
  'DevOps Engineer'           => 'Engineering',
  'Site Reliability Engineer' => 'Engineering',
  'QA Engineer'               => 'Engineering',
  'Product Manager'           => 'Product',
  'Senior Product Manager'    => 'Product',
  'Data Analyst'              => 'Data & Analytics',
  'Senior Data Analyst'       => 'Data & Analytics',
  'Data Scientist'            => 'Data & Analytics',
  'UX Designer'               => 'Design',
  'Senior UX Designer'        => 'Design',
  'HR Manager'                => 'Human Resources',
  'Recruiter'                 => 'Human Resources',
  'HR Specialist'             => 'Human Resources',
  'Finance Analyst'           => 'Finance',
  'Senior Finance Analyst'    => 'Finance',
  'Controller'                => 'Finance',
  'Marketing Manager'         => 'Marketing',
  'Content Strategist'        => 'Marketing',
  'Sales Representative'      => 'Sales',
  'Account Executive'         => 'Sales',
  'Customer Success Manager'  => 'Customer Success',
  'Support Specialist'        => 'Customer Success'
}.freeze

SALARY_RANGES = {
  'Software Engineer'         => [70_000,  110_000],
  'Senior Software Engineer'  => [110_000, 160_000],
  'Staff Engineer'            => [150_000, 220_000],
  'Technical Lead'            => [140_000, 200_000],
  'DevOps Engineer'           => [90_000,  140_000],
  'Site Reliability Engineer' => [110_000, 170_000],
  'QA Engineer'               => [65_000,  100_000],
  'Product Manager'           => [100_000, 150_000],
  'Senior Product Manager'    => [140_000, 190_000],
  'Data Analyst'              => [65_000,  100_000],
  'Senior Data Analyst'       => [95_000,  140_000],
  'Data Scientist'            => [100_000, 160_000],
  'UX Designer'               => [70_000,  110_000],
  'Senior UX Designer'        => [100_000, 145_000],
  'HR Manager'                => [80_000,  120_000],
  'Recruiter'                 => [55_000,   85_000],
  'HR Specialist'             => [50_000,   75_000],
  'Finance Analyst'           => [65_000,  100_000],
  'Senior Finance Analyst'    => [95_000,  135_000],
  'Controller'                => [120_000, 170_000],
  'Marketing Manager'         => [80_000,  120_000],
  'Content Strategist'        => [55_000,   85_000],
  'Sales Representative'      => [45_000,   80_000],
  'Account Executive'         => [70_000,  120_000],
  'Customer Success Manager'  => [70_000,  110_000],
  'Support Specialist'        => [40_000,   65_000]
}.freeze

EMPLOYMENT_TYPES = %w[full_time part_time contract].freeze

def load_names(filename)
  File.readlines(Rails.root.join('db', filename)).map(&:strip).reject(&:empty?)
end

puts "Loading name lists..."
first_names = load_names('first_names.txt')
last_names  = load_names('last_names.txt')

target   = 10_000
existing = Employee.count

if existing >= target
  puts "Database already has #{existing} employees. Nothing to do."
else
  to_create = target - existing
  puts "Seeding #{to_create} employees..."

  now    = Time.current
  emails = Set.new(Employee.pluck(:email))
  created = 0

  (to_create / BATCH_SIZE.to_f).ceil.times do
    batch_size = [BATCH_SIZE, to_create - created].min
    batch = []

    batch_size.times do
      first = first_names.sample
      last  = last_names.sample
      title = JOB_TITLES.sample
      range = SALARY_RANGES[title]

      email = loop do
        candidate = "#{first.downcase}.#{last.downcase}#{rand(9999)}@company.com"
        break candidate unless emails.include?(candidate)
      end
      emails << email

      batch << {
        first_name:      first,
        last_name:       last,
        email:           email,
        job_title:       title,
        department:      DEPARTMENTS[title],
        country:         COUNTRIES.sample,
        salary:          rand(range[0]..range[1]).to_f,
        employment_type: EMPLOYMENT_TYPES.sample,
        hire_date:       rand(5 * 365).days.ago.to_date,
        created_at:      now,
        updated_at:      now
      }
    end

    Employee.insert_all(batch)
    created += batch.size
    print "\r  #{created}/#{to_create}"
    $stdout.flush
  end

  puts "\nDone! Total employees: #{Employee.count}"
end
