import axios from 'axios';

const client = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

export const employeesApi = {
  list: (params = {}) => client.get('/employees', { params }).then(r => r.data),
  get:  (id)           => client.get(`/employees/${id}`).then(r => r.data),
  create: (data)       => client.post('/employees', { employee: data }).then(r => r.data),
  update: (id, data)   => client.patch(`/employees/${id}`, { employee: data }).then(r => r.data),
  remove: (id)         => client.delete(`/employees/${id}`),
};

export const insightsApi = {
  salaryByCountry:    ()        => client.get('/insights/salary_by_country').then(r => r.data),
  salaryByJobTitle:   (country) => client.get('/insights/salary_by_job_title', { params: { country } }).then(r => r.data),
  departmentBreakdown:()        => client.get('/insights/department_breakdown').then(r => r.data),
  topEarners:         (limit)   => client.get('/insights/top_earners', { params: { limit } }).then(r => r.data),
  countryHeadcount:   ()        => client.get('/insights/country_headcount').then(r => r.data),
};

export default client;
