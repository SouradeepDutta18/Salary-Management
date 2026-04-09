import { useState } from 'react';
import Spinner from '../shared/Spinner';

const EMPLOYMENT_TYPES = [
  { value: 'full_time', label: 'Full Time' },
  { value: 'part_time', label: 'Part Time' },
  { value: 'contract',  label: 'Contract' },
];

const COUNTRIES = ['AU', 'BR', 'CA', 'DE', 'FR', 'IN', 'JP', 'SG', 'UK', 'US'];

function Field({ label, error, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

const inputCls = (err) =>
  `block w-full rounded-lg border px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
    err ? 'border-red-400' : 'border-gray-300'
  }`;

export default function EmployeeForm({ initial = {}, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState({
    first_name:      initial.first_name      || '',
    last_name:       initial.last_name       || '',
    email:           initial.email           || '',
    job_title:       initial.job_title       || '',
    department:      initial.department      || '',
    country:         initial.country         || 'US',
    salary:          initial.salary          || '',
    employment_type: initial.employment_type || 'full_time',
    hire_date:       initial.hire_date       || '',
  });

  const [errors, setErrors] = useState({});

  const set = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  function validate() {
    const errs = {};
    if (!form.first_name.trim()) errs.first_name = 'Required';
    if (!form.last_name.trim())  errs.last_name  = 'Required';
    if (!form.email.trim())      errs.email      = 'Required';
    if (!form.job_title.trim())  errs.job_title  = 'Required';
    if (!form.department.trim()) errs.department = 'Required';
    if (!form.country)           errs.country    = 'Required';
    if (!form.hire_date)         errs.hire_date  = 'Required';
    if (!form.salary || Number(form.salary) <= 0) errs.salary = 'Must be a positive number';
    return errs;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    onSubmit({ ...form, salary: Number(form.salary) });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Field label="First Name" error={errors.first_name}>
          <input value={form.first_name} onChange={set('first_name')} className={inputCls(errors.first_name)} />
        </Field>
        <Field label="Last Name" error={errors.last_name}>
          <input value={form.last_name} onChange={set('last_name')} className={inputCls(errors.last_name)} />
        </Field>
      </div>

      <Field label="Email" error={errors.email}>
        <input type="email" value={form.email} onChange={set('email')} className={inputCls(errors.email)} />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Job Title" error={errors.job_title}>
          <input value={form.job_title} onChange={set('job_title')} className={inputCls(errors.job_title)} />
        </Field>
        <Field label="Department" error={errors.department}>
          <input value={form.department} onChange={set('department')} className={inputCls(errors.department)} />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Country" error={errors.country}>
          <select value={form.country} onChange={set('country')} className={inputCls(errors.country)}>
            {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Employment Type">
          <select value={form.employment_type} onChange={set('employment_type')} className={inputCls()}>
            {EMPLOYMENT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Salary (USD)" error={errors.salary}>
          <input
            type="number"
            min="1"
            value={form.salary}
            onChange={set('salary')}
            className={inputCls(errors.salary)}
            placeholder="85000"
          />
        </Field>
        <Field label="Hire Date" error={errors.hire_date}>
          <input type="date" value={form.hire_date} onChange={set('hire_date')} className={inputCls(errors.hire_date)} />
        </Field>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors"
        >
          {loading && <Spinner size="sm" />}
          Save
        </button>
      </div>
    </form>
  );
}
