require 'rails_helper'

RSpec.describe Employee, type: :model do
  describe 'validations' do
    subject { build(:employee) }

    it { is_expected.to validate_presence_of(:first_name) }
    it { is_expected.to validate_presence_of(:last_name) }
    it { is_expected.to validate_presence_of(:job_title) }
    it { is_expected.to validate_presence_of(:department) }
    it { is_expected.to validate_presence_of(:country) }
    it { is_expected.to validate_presence_of(:salary) }
    it { is_expected.to validate_presence_of(:email) }
    it { is_expected.to validate_presence_of(:employment_type) }

    it { is_expected.to validate_uniqueness_of(:email).case_insensitive }

    it { is_expected.to validate_numericality_of(:salary).is_greater_than(0) }

    it 'validates employment_type is one of accepted values' do
      expect(build(:employee, employment_type: 'full_time')).to be_valid
      expect(build(:employee, employment_type: 'part_time')).to be_valid
      expect(build(:employee, employment_type: 'contract')).to be_valid
      expect(build(:employee, employment_type: 'freelance')).not_to be_valid
    end
  end

  describe 'instance methods' do
    let(:employee) { build(:employee, first_name: 'Jane', last_name: 'Doe') }

    describe '#full_name' do
      it 'returns first and last name combined' do
        expect(employee.full_name).to eq('Jane Doe')
      end
    end
  end

  describe 'scopes' do
    let!(:us_employee1)  { create(:employee, country: 'US', salary: 80_000) }
    let!(:us_employee2)  { create(:employee, country: 'US', salary: 120_000) }
    let!(:uk_employee)   { create(:employee, country: 'UK', salary: 70_000) }

    describe '.by_country' do
      it 'returns employees filtered by country' do
        results = Employee.by_country('US')
        expect(results).to include(us_employee1, us_employee2)
        expect(results).not_to include(uk_employee)
      end
    end
  end

  describe 'salary statistics' do
    before do
      create(:employee, country: 'US', job_title: 'Engineer', salary: 80_000)
      create(:employee, country: 'US', job_title: 'Engineer', salary: 100_000)
      create(:employee, country: 'US', job_title: 'Designer', salary: 70_000)
      create(:employee, country: 'UK', job_title: 'Engineer', salary: 60_000)
    end

    describe '.salary_stats_by_country' do
      it 'returns min, max, and average salary for a country' do
        stats = Employee.salary_stats_by_country('US')
        expect(stats[:min]).to eq(70_000)
        expect(stats[:max]).to eq(100_000)
        expect(stats[:avg]).to be_within(0.01).of(83_333.33)
        expect(stats[:count]).to eq(3)
      end
    end

    describe '.avg_salary_by_job_title_and_country' do
      it 'returns average salary for a job title in a country' do
        avg = Employee.avg_salary_by_job_title_and_country('Engineer', 'US')
        expect(avg).to be_within(0.01).of(90_000)
      end

      it 'returns nil when no employees match' do
        avg = Employee.avg_salary_by_job_title_and_country('CEO', 'US')
        expect(avg).to be_nil
      end
    end
  end
end
