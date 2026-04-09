# Architecture & Design Notes

## Overview

A single-repo Rails + React application. No microservices, no separate frontend
project — React is bundled by esbuild and served as static assets by Rails.

---

## Backend

**Rails 7.2 / SQLite / Puma**

```
app/
  controllers/
    api/
      base_controller.rb      # shared rescue_from, null_session CSRF
      employees_controller.rb # CRUD + pagination + filter/search
      insights_controller.rb  # 5 read-only aggregate endpoints
  models/
    employee.rb               # validations, scopes, class-level stat methods
```

### Why SQLite?

For a read-heavy HR dashboard with a single writer (the seed script + occasional
CRUD), SQLite is more than sufficient and keeps the deployment surface minimal.
Composite index on `(country, job_title)` covers the most common insight queries.

### API design

All responses are JSON. The employees list endpoint returns `{ data: [...], meta: {...} }`
with Kaminari pagination metadata so the frontend doesn't need to guess page counts.

Insights endpoints do aggregation in a single SQL `GROUP BY` pass — no N+1 issues.

---

## Frontend

**React 19 / React Query v5 / React Router v6 / Tailwind CSS v4**

```
app/javascript/
  application.jsx             # root: QueryClientProvider + BrowserRouter
  api/client.js               # axios instances with typed methods
  components/
    Layout.jsx                # sidebar nav
    employees/
      EmployeeList.jsx        # table with search/filter + create/edit/delete
      EmployeeForm.jsx        # controlled form with client-side validation
    insights/
      SalaryInsights.jsx      # all insight panels + summary stat cards
      StatCard.jsx
    shared/
      Modal.jsx               # keyboard-accessible (Escape to close)
      Pagination.jsx
      Spinner.jsx
```

React Query handles caching and background refetch — `staleTime: 30s` means
rapid navigation doesn't hammer the API. Mutations invalidate the relevant
query keys so the table auto-refreshes after create/update/delete.

The catch-all Rails route (`get '*path' => 'application#index'`) means React Router
handles all client-side navigation without full page reloads.

---

## Seed Script

`db/seeds.rb` inserts 10,000 employees via `Employee.insert_all` in 500-row
batches. A Ruby `Set` tracks generated emails in memory to avoid per-row
database uniqueness checks. Total time on dev hardware: ~2.5 seconds.

The script is idempotent — re-running it when the DB already has ≥ 10,000
records is a no-op.

---

## Testing

**RSpec / FactoryBot / Shoulda Matchers / DatabaseCleaner**

| Layer | What's covered |
|---|---|
| Model specs | Validations, scopes, salary stat class methods |
| Request specs | All CRUD endpoints + filter/pagination behaviour |
| | All 5 insight endpoints including error paths |

Tests are fast (~0.5 s for 34 examples) because they use transactional
rollback rather than truncation, and there's no external I/O.

---

## TDD commit progression

1. `Initial project setup` — Rails skeleton + RSpec configured
2. `[RED] Employee model specs` — failing specs written first
3. `[GREEN] Employee model` — migration + model to pass specs
4. `[RED] API request specs` — failing request specs for all endpoints
5. `[GREEN] API controllers` — controllers + routes to pass all specs
6. `Seed script` — idempotent 10k seed via insert_all
7. `React frontend` — complete UI integrated into Rails

---

## Trade-offs considered

- **esbuild vs Vite**: esbuild is simpler to wire into Rails without a dev proxy.
  Vite's HMR would be nicer in development but adds setup complexity.
- **SQLite vs Postgres**: SQLite is fine here; swapping to Postgres later only
  requires changing `database.yml` and the gem.
- **No Redux**: React Query's server-state cache makes client-side state management
  unnecessary for a CRUD+dashboard app.
