require 'rails_helper'

RSpec.describe 'API::Insights', type: :request do
  before do
    create(:employee, country: 'US', job_title: 'Engineer', department: 'Engineering', salary: 80_000)
    create(:employee, country: 'US', job_title: 'Engineer', department: 'Engineering', salary: 100_000)
    create(:employee, country: 'US', job_title: 'Designer', department: 'Design',      salary: 70_000)
    create(:employee, country: 'UK', job_title: 'Engineer', department: 'Engineering', salary: 60_000)
  end

  describe 'GET /api/insights/salary_by_country' do
    it 'returns salary stats grouped by each country' do
      get '/api/insights/salary_by_country', headers: { 'Accept' => 'application/json' }
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      us = json.find { |r| r['country'] == 'US' }
      expect(us['min']).to eq(70_000)
      expect(us['max']).to eq(100_000)
      expect(us['avg']).to be_within(0.1).of(83_333.33)
      expect(us['count']).to eq(3)
    end
  end

  describe 'GET /api/insights/salary_by_job_title' do
    it 'returns avg salary per job title for a given country' do
      get '/api/insights/salary_by_job_title?country=US', headers: { 'Accept' => 'application/json' }
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      engineer_row = json.find { |r| r['job_title'] == 'Engineer' }
      expect(engineer_row['avg_salary']).to be_within(0.1).of(90_000)
    end

    it 'requires country param' do
      get '/api/insights/salary_by_job_title', headers: { 'Accept' => 'application/json' }
      expect(response).to have_http_status(:bad_request)
    end
  end

  describe 'GET /api/insights/department_breakdown' do
    it 'returns headcount and avg salary per department' do
      get '/api/insights/department_breakdown', headers: { 'Accept' => 'application/json' }
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json).to be_an(Array)
      eng = json.find { |r| r['department'] == 'Engineering' }
      expect(eng['headcount']).to eq(3)
    end
  end

  describe 'GET /api/insights/top_earners' do
    it 'returns top N employees by salary' do
      get '/api/insights/top_earners?limit=2', headers: { 'Accept' => 'application/json' }
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json.length).to eq(2)
      expect(json.first['salary'].to_f).to be >= json.last['salary'].to_f
    end
  end

  describe 'GET /api/insights/country_headcount' do
    it 'returns employee count per country' do
      get '/api/insights/country_headcount', headers: { 'Accept' => 'application/json' }
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      us = json.find { |r| r['country'] == 'US' }
      expect(us['headcount']).to eq(3)
    end
  end
end
