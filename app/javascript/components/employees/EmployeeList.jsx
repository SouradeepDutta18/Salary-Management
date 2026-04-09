import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { employeesApi } from '../../api/client';
import Spinner from '../shared/Spinner';
import Pagination from '../shared/Pagination';
import Modal from '../shared/Modal';
import EmployeeForm from './EmployeeForm';

const fmtSalary = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

const employmentLabel = { full_time: 'Full Time', part_time: 'Part Time', contract: 'Contract' };

function FiltersBar({ filters, onChange }) {
  return (
    <div className="flex flex-wrap gap-3">
      <input
        placeholder="Search name or email…"
        value={filters.search}
        onChange={(e) => onChange({ ...filters, search: e.target.value, page: 1 })}
        className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-56"
      />
      <input
        placeholder="Country (US, UK…)"
        value={filters.country}
        onChange={(e) => onChange({ ...filters, country: e.target.value.toUpperCase(), page: 1 })}
        className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-36"
      />
      <input
        placeholder="Job title"
        value={filters.job_title}
        onChange={(e) => onChange({ ...filters, job_title: e.target.value, page: 1 })}
        className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-44"
      />
    </div>
  );
}

export default function EmployeeList() {
  const qc = useQueryClient();
  const [filters, setFilters] = useState({ search: '', country: '', job_title: '', page: 1 });
  const [modal, setModal] = useState(null); // null | 'create' | { mode: 'edit', employee }
  const [apiError, setApiError] = useState('');

  const queryParams = {
    page:      filters.page,
    per_page:  25,
    search:    filters.search   || undefined,
    country:   filters.country  || undefined,
    job_title: filters.job_title || undefined,
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: ['employees', queryParams],
    queryFn:  () => employeesApi.list(queryParams),
    keepPreviousData: true,
  });

  function invalidateAll() {
    qc.invalidateQueries({ queryKey: ['employees'] });
    qc.invalidateQueries({ queryKey: ['insights'] });
  }

  const createMutation = useMutation({
    mutationFn: employeesApi.create,
    onSuccess: () => { invalidateAll(); setModal(null); },
    onError:   (err) => setApiError(err.response?.data?.errors?.join(', ') || 'Failed to save'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => employeesApi.update(id, data),
    onSuccess: () => { invalidateAll(); setModal(null); },
    onError:   (err) => setApiError(err.response?.data?.errors?.join(', ') || 'Failed to save'),
  });

  const deleteMutation = useMutation({
    mutationFn: employeesApi.remove,
    onSuccess: () => invalidateAll(),
  });

  function openEdit(employee) {
    setApiError('');
    setModal({ mode: 'edit', employee });
  }

  function openCreate() {
    setApiError('');
    setModal('create');
  }

  function handleDelete(employee) {
    if (window.confirm(`Remove ${employee.full_name}?`)) {
      deleteMutation.mutate(employee.id);
    }
  }

  function handleFormSubmit(formData) {
    setApiError('');
    if (modal === 'create') {
      createMutation.mutate(formData);
    } else {
      updateMutation.mutate({ id: modal.employee.id, data: formData });
    }
  }

  const isMutating = createMutation.isPending || updateMutation.isPending;

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Employees</h1>
          {data?.meta && (
            <p className="text-sm text-gray-500 mt-0.5">
              {data.meta.total_count.toLocaleString()} total employees
            </p>
          )}
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Employee
        </button>
      </div>

      <div className="mb-4">
        <FiltersBar filters={filters} onChange={setFilters} />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        {isLoading && (
          <div className="flex justify-center py-16">
            <Spinner size="lg" />
          </div>
        )}

        {isError && (
          <p className="py-10 text-center text-sm text-red-500">Failed to load employees.</p>
        )}

        {!isLoading && !isError && data?.data?.length === 0 && (
          <p className="py-10 text-center text-sm text-gray-400">No employees found.</p>
        )}

        {!isLoading && data?.data?.length > 0 && (
          <table className="w-full text-sm">
            <thead className="border-b border-gray-100 bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Job Title</th>
                <th className="px-4 py-3 text-left">Department</th>
                <th className="px-4 py-3 text-left">Country</th>
                <th className="px-4 py-3 text-left">Type</th>
                <th className="px-4 py-3 text-right">Salary</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.data.map((emp) => (
                <tr key={emp.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{emp.full_name}</div>
                    <div className="text-xs text-gray-400">{emp.email}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{emp.job_title}</td>
                  <td className="px-4 py-3 text-gray-500">{emp.department}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                      {emp.country}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{employmentLabel[emp.employment_type]}</td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">{fmtSalary(emp.salary)}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openEdit(emp)}
                        className="text-indigo-600 hover:text-indigo-800 text-xs font-medium transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(emp)}
                        className="text-red-500 hover:text-red-700 text-xs font-medium transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {data?.meta && (
          <Pagination
            meta={data.meta}
            onPageChange={(p) => setFilters((f) => ({ ...f, page: p }))}
          />
        )}
      </div>

      {modal && (
        <Modal
          title={modal === 'create' ? 'Add Employee' : `Edit ${modal.employee.full_name}`}
          onClose={() => setModal(null)}
        >
          {apiError && (
            <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{apiError}</p>
          )}
          <EmployeeForm
            initial={modal !== 'create' ? modal.employee : {}}
            onSubmit={handleFormSubmit}
            onCancel={() => setModal(null)}
            loading={isMutating}
          />
        </Modal>
      )}
    </div>
  );
}
