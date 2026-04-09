require 'rails_helper'

RSpec.describe 'API::Employees', type: :request do
  let(:valid_params) do
    {
      employee: {
        first_name:      'Alice',
        last_name:       'Smith',
        email:           'alice.smith@example.com',
        job_title:       'Engineer',
        department:      'Engineering',
        country:         'US',
        salary:          95_000,
        employment_type: 'full_time',
        hire_date:       '2022-01-15'
      }
    }
  end

  describe 'GET /api/employees' do
    before { create_list(:employee, 3) }

    it 'returns HTTP 200 and a list of employees' do
      get '/api/employees', headers: { 'Accept' => 'application/json' }
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json['data'].length).to eq(3)
      expect(json).to have_key('meta')
    end

    it 'paginates results' do
      create_list(:employee, 22)
      get '/api/employees?page=1&per_page=10', headers: { 'Accept' => 'application/json' }
      json = JSON.parse(response.body)
      expect(json['data'].length).to eq(10)
      expect(json['meta']['total_count']).to eq(25)
    end

    it 'filters by country' do
      create(:employee, country: 'UK')
      get '/api/employees?country=UK', headers: { 'Accept' => 'application/json' }
      json = JSON.parse(response.body)
      expect(json['data'].all? { |e| e['country'] == 'UK' }).to be true
    end

    it 'filters by job_title' do
      create(:employee, job_title: 'Designer', country: 'US')
      get '/api/employees?job_title=Designer', headers: { 'Accept' => 'application/json' }
      json = JSON.parse(response.body)
      expect(json['data'].all? { |e| e['job_title'] == 'Designer' }).to be true
    end

    it 'supports search by first name' do
      create(:employee, first_name: 'Unique', last_name: 'Person')
      get '/api/employees?search=Unique', headers: { 'Accept' => 'application/json' }
      json = JSON.parse(response.body)
      expect(json['data'].any? { |e| e['first_name'] == 'Unique' }).to be true
    end

    it 'supports search by full name' do
      create(:employee, first_name: 'Unique', last_name: 'Person')
      get '/api/employees?search=Unique+Person', headers: { 'Accept' => 'application/json' }
      json = JSON.parse(response.body)
      expect(json['data'].any? { |e| e['full_name'] == 'Unique Person' }).to be true
    end
  end

  describe 'GET /api/employees/:id' do
    let(:employee) { create(:employee) }

    it 'returns the employee' do
      get "/api/employees/#{employee.id}", headers: { 'Accept' => 'application/json' }
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json['id']).to eq(employee.id)
      expect(json['full_name']).to eq(employee.full_name)
    end

    it 'returns 404 for a missing employee' do
      get '/api/employees/999999', headers: { 'Accept' => 'application/json' }
      expect(response).to have_http_status(:not_found)
    end
  end

  describe 'POST /api/employees' do
    it 'creates a new employee and returns 201' do
      expect {
        post '/api/employees', params: valid_params, headers: { 'Accept' => 'application/json' }
      }.to change(Employee, :count).by(1)

      expect(response).to have_http_status(:created)
      json = JSON.parse(response.body)
      expect(json['email']).to eq('alice.smith@example.com')
    end

    it 'returns 422 with errors for invalid data' do
      post '/api/employees', params: { employee: { first_name: '' } },
           headers: { 'Accept' => 'application/json' }
      expect(response).to have_http_status(:unprocessable_entity)
      json = JSON.parse(response.body)
      expect(json).to have_key('errors')
    end
  end

  describe 'PATCH /api/employees/:id' do
    let(:employee) { create(:employee) }

    it 'updates the employee and returns 200' do
      patch "/api/employees/#{employee.id}",
            params: { employee: { salary: 110_000 } },
            headers: { 'Accept' => 'application/json' }
      expect(response).to have_http_status(:ok)
      expect(employee.reload.salary).to eq(110_000)
    end

    it 'returns 422 when update is invalid' do
      patch "/api/employees/#{employee.id}",
            params: { employee: { salary: -1 } },
            headers: { 'Accept' => 'application/json' }
      expect(response).to have_http_status(:unprocessable_entity)
    end
  end

  describe 'DELETE /api/employees/:id' do
    let!(:employee) { create(:employee) }

    it 'destroys the employee and returns 204' do
      expect {
        delete "/api/employees/#{employee.id}", headers: { 'Accept' => 'application/json' }
      }.to change(Employee, :count).by(-1)

      expect(response).to have_http_status(:no_content)
    end
  end
end
