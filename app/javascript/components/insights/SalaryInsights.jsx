import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { insightsApi } from '../../api/client';
import Spinner from '../shared/Spinner';
import StatCard from './StatCard';

const fmt = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

const fmtCompact = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 }).format(n);

function CountryStats() {
  const { data, isLoading } = useQuery({ queryKey: ['insights', 'salary_by_country'], queryFn: insightsApi.salaryByCountry });

  if (isLoading) return <div className="flex justify-center py-8"><Spinner /></div>;

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <div className="border-b border-gray-100 px-5 py-4">
        <h2 className="font-semibold text-gray-800">Salary Stats by Country</h2>
        <p className="text-xs text-gray-400 mt-0.5">Min, max, and average salary across all roles</p>
      </div>
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
          <tr>
            <th className="px-5 py-3 text-left">Country</th>
            <th className="px-5 py-3 text-right">Employees</th>
            <th className="px-5 py-3 text-right">Min</th>
            <th className="px-5 py-3 text-right">Average</th>
            <th className="px-5 py-3 text-right">Max</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {data?.map((row) => (
            <tr key={row.country} className="hover:bg-gray-50 transition-colors">
              <td className="px-5 py-3 font-medium text-gray-900">
                <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700 mr-2">
                  {row.country}
                </span>
              </td>
              <td className="px-5 py-3 text-right text-gray-600">{row.count.toLocaleString()}</td>
              <td className="px-5 py-3 text-right text-gray-600">{fmt(row.min)}</td>
              <td className="px-5 py-3 text-right font-semibold text-indigo-700">{fmt(row.avg)}</td>
              <td className="px-5 py-3 text-right text-gray-600">{fmt(row.max)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function JobTitleBreakdown() {
  const [country, setCountry] = useState('US');
  const [input, setInput]     = useState('US');

  const { data, isLoading } = useQuery({
    queryKey: ['insights', 'salary_by_job_title', country],
    queryFn:  () => insightsApi.salaryByJobTitle(country),
  });

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <div className="border-b border-gray-100 px-5 py-4 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="font-semibold text-gray-800">Avg Salary by Job Title</h2>
          <p className="text-xs text-gray-400 mt-0.5">Filtered by country</p>
        </div>
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value.toUpperCase())}
            placeholder="US"
            className="w-20 rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            onClick={() => setCountry(input)}
            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
          >
            Apply
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8"><Spinner /></div>
      ) : (
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
            <tr>
              <th className="px-5 py-3 text-left">Job Title</th>
              <th className="px-5 py-3 text-right">Headcount</th>
              <th className="px-5 py-3 text-right">Avg Salary</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data?.length === 0 && (
              <tr>
                <td colSpan={3} className="py-8 text-center text-sm text-gray-400">
                  No data for country "{country}"
                </td>
              </tr>
            )}
            {data?.map((row) => (
              <tr key={row.job_title} className="hover:bg-gray-50 transition-colors">
                <td className="px-5 py-3 font-medium text-gray-900">{row.job_title}</td>
                <td className="px-5 py-3 text-right text-gray-600">{row.headcount.toLocaleString()}</td>
                <td className="px-5 py-3 text-right font-semibold text-indigo-700">{fmt(row.avg_salary)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function DepartmentBreakdown() {
  const { data, isLoading } = useQuery({
    queryKey: ['insights', 'department_breakdown'],
    queryFn:  insightsApi.departmentBreakdown,
  });

  if (isLoading) return <div className="flex justify-center py-8"><Spinner /></div>;

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <div className="border-b border-gray-100 px-5 py-4">
        <h2 className="font-semibold text-gray-800">Department Breakdown</h2>
        <p className="text-xs text-gray-400 mt-0.5">Headcount and salary range per department</p>
      </div>
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
          <tr>
            <th className="px-5 py-3 text-left">Department</th>
            <th className="px-5 py-3 text-right">Headcount</th>
            <th className="px-5 py-3 text-right">Avg Salary</th>
            <th className="px-5 py-3 text-right">Range</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {data?.map((row) => (
            <tr key={row.department} className="hover:bg-gray-50 transition-colors">
              <td className="px-5 py-3 font-medium text-gray-900">{row.department}</td>
              <td className="px-5 py-3 text-right text-gray-600">{row.headcount.toLocaleString()}</td>
              <td className="px-5 py-3 text-right font-semibold text-indigo-700">{fmt(row.avg_salary)}</td>
              <td className="px-5 py-3 text-right text-gray-500 text-xs">
                {fmtCompact(row.min_salary)} – {fmtCompact(row.max_salary)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TopEarners() {
  const { data, isLoading } = useQuery({
    queryKey: ['insights', 'top_earners'],
    queryFn:  () => insightsApi.topEarners(10),
  });

  if (isLoading) return <div className="flex justify-center py-8"><Spinner /></div>;

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <div className="border-b border-gray-100 px-5 py-4">
        <h2 className="font-semibold text-gray-800">Top Earners</h2>
        <p className="text-xs text-gray-400 mt-0.5">10 highest-paid employees</p>
      </div>
      <ol className="divide-y divide-gray-100">
        {data?.map((emp, idx) => (
          <li key={emp.id} className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition-colors">
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-gray-300 w-5 text-center">{idx + 1}</span>
              <div>
                <p className="font-medium text-gray-900">{emp.full_name}</p>
                <p className="text-xs text-gray-400">{emp.job_title} · {emp.country}</p>
              </div>
            </div>
            <span className="font-semibold text-green-700">{fmt(emp.salary)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function CountryHeadcount() {
  const { data, isLoading } = useQuery({
    queryKey: ['insights', 'country_headcount'],
    queryFn:  insightsApi.countryHeadcount,
  });

  if (isLoading) return <div className="flex justify-center py-8"><Spinner /></div>;

  const max = data?.[0]?.headcount || 1;

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
      <div className="border-b border-gray-100 px-5 py-4">
        <h2 className="font-semibold text-gray-800">Headcount by Country</h2>
        <p className="text-xs text-gray-400 mt-0.5">Employee distribution across countries</p>
      </div>
      <div className="p-5 space-y-3">
        {data?.map((row) => (
          <div key={row.country}>
            <div className="flex justify-between text-sm mb-1">
              <span className="font-medium text-gray-700">{row.country}</span>
              <span className="text-gray-500">{row.headcount.toLocaleString()} · {fmt(row.avg_salary)} avg</span>
            </div>
            <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-500 transition-all"
                style={{ width: `${(row.headcount / max) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function SalaryInsights() {
  const { data: countryData } = useQuery({
    queryKey: ['insights', 'salary_by_country'],
    queryFn: insightsApi.salaryByCountry,
  });

  const globalAvg = countryData
    ? countryData.reduce((sum, r) => sum + r.avg * r.count, 0) /
      countryData.reduce((sum, r) => sum + r.count, 0)
    : null;

  const maxAvgCountry = countryData?.reduce((a, b) => (a.avg > b.avg ? a : b), countryData[0]);
  const minAvgCountry = countryData?.reduce((a, b) => (a.avg < b.avg ? a : b), countryData[0]);

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-gray-900">Salary Insights</h1>
        <p className="text-sm text-gray-500 mt-0.5">Aggregated compensation data across the organisation</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard
          label="Global Average Salary"
          value={globalAvg ? fmt(globalAvg) : '—'}
          accent="indigo"
        />
        <StatCard
          label="Highest-Paying Country"
          value={maxAvgCountry?.country || '—'}
          sub={maxAvgCountry ? fmt(maxAvgCountry.avg) + ' avg' : ''}
          accent="green"
        />
        <StatCard
          label="Lowest-Paying Country"
          value={minAvgCountry?.country || '—'}
          sub={minAvgCountry ? fmt(minAvgCountry.avg) + ' avg' : ''}
          accent="amber"
        />
      </div>

      <div className="space-y-6">
        <CountryStats />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TopEarners />
          <CountryHeadcount />
        </div>
        <JobTitleBreakdown />
        <DepartmentBreakdown />
      </div>
    </div>
  );
}
