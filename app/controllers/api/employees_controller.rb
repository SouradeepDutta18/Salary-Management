module Api
  class EmployeesController < BaseController
    before_action :set_employee, only: %i[show update destroy]

    def index
      employees = filtered_employees
                  .order(created_at: :desc)
                  .page(params[:page])
                  .per(params[:per_page] || 25)

      render json: {
        data: employees.map { |e| serialize(e) },
        meta: {
          total_count:  employees.total_count,
          current_page: employees.current_page,
          total_pages:  employees.total_pages,
          per_page:     employees.limit_value
        }
      }
    end

    def show
      render json: serialize(@employee)
    end

    def create
      employee = Employee.new(employee_params)
      if employee.save
        render json: serialize(employee), status: :created
      else
        render json: { errors: employee.errors.full_messages }, status: :unprocessable_entity
      end
    end

    def update
      if @employee.update(employee_params)
        render json: serialize(@employee)
      else
        render json: { errors: @employee.errors.full_messages }, status: :unprocessable_entity
      end
    end

    def destroy
      @employee.destroy
      head :no_content
    end

    private

    def set_employee
      @employee = Employee.find(params[:id])
    end

    def employee_params
      params.require(:employee).permit(
        :first_name, :last_name, :email, :job_title, :department,
        :country, :salary, :employment_type, :hire_date
      )
    end

    def filtered_employees
      scope = Employee.all

      scope = scope.by_country(params[:country])       if params[:country].present?
      scope = scope.by_job_title(params[:job_title])   if params[:job_title].present?

      if params[:search].present?
        term = "%#{params[:search].downcase}%"
        scope = scope.where(
          "LOWER(first_name) LIKE :t OR LOWER(last_name) LIKE :t OR LOWER(email) LIKE :t",
          t: term
        )
      end

      scope
    end

    def serialize(employee)
      {
        id:              employee.id,
        first_name:      employee.first_name,
        last_name:       employee.last_name,
        full_name:       employee.full_name,
        email:           employee.email,
        job_title:       employee.job_title,
        department:      employee.department,
        country:         employee.country,
        salary:          employee.salary.to_f,
        employment_type: employee.employment_type,
        hire_date:       employee.hire_date,
        created_at:      employee.created_at
      }
    end
  end
end
