module Api
  class InsightsController < BaseController
    def salary_by_country
      stats = Employee
              .select("country, MIN(salary) as min, MAX(salary) as max, AVG(salary) as avg, COUNT(*) as count")
              .group(:country)
              .order(:country)
              .map do |row|
                {
                  country: row.country,
                  min:     row.min.to_f,
                  max:     row.max.to_f,
                  avg:     row.avg.to_f.round(2),
                  count:   row.count
                }
              end

      render json: stats
    end

    def salary_by_job_title
      unless params[:country].present?
        return render json: { error: 'country parameter is required' }, status: :bad_request
      end

      breakdown = Employee
                  .where(country: params[:country])
                  .select("job_title, AVG(salary) as avg_salary, COUNT(*) as headcount")
                  .group(:job_title)
                  .order(:job_title)
                  .map do |row|
                    {
                      job_title:  row.job_title,
                      avg_salary: row.avg_salary.to_f.round(2),
                      headcount:  row.headcount
                    }
                  end

      render json: breakdown
    end

    def department_breakdown
      breakdown = Employee
                  .select("department, COUNT(*) as headcount, AVG(salary) as avg_salary, MIN(salary) as min_salary, MAX(salary) as max_salary")
                  .group(:department)
                  .order(Arel.sql('headcount DESC'))
                  .map do |row|
                    {
                      department:  row.department,
                      headcount:   row.headcount,
                      avg_salary:  row.avg_salary.to_f.round(2),
                      min_salary:  row.min_salary.to_f,
                      max_salary:  row.max_salary.to_f
                    }
                  end

      render json: breakdown
    end

    def top_earners
      limit = [(params[:limit] || 10).to_i, 100].min
      employees = Employee.order(salary: :desc).limit(limit)
      render json: employees.map { |e|
        {
          id:        e.id,
          full_name: e.full_name,
          job_title: e.job_title,
          country:   e.country,
          salary:    e.salary.to_f
        }
      }
    end

    def country_headcount
      counts = Employee
               .select("country, COUNT(*) as headcount, AVG(salary) as avg_salary")
               .group(:country)
               .order(Arel.sql('headcount DESC'))
               .map { |row| { country: row.country, headcount: row.headcount, avg_salary: row.avg_salary.to_f.round(2) } }

      render json: counts
    end
  end
end
