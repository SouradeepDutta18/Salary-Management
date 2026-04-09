# Salary Management Tool

An HR dashboard for managing 10,000 employees — built with Rails 7, React 19, and SQLite.

## Requirements

- Ruby 3.3.5
- Node 20+
- Bundler

## Setup

```bash
bundle install
npm install

# Build frontend assets
npm run build

# Create DB, run migrations, seed 10k employees
bin/rails db:setup db:seed

# Start the server
bin/rails server
```

Open http://localhost:3000

## Development

Watch mode (rebuilds JS/CSS on file changes):

```bash
npm run watch
```

## Testing

```bash
bundle exec rspec
```

## Features

**Employees tab**
- Paginated table (25 per page) of all employees
- Filter by country, job title, or free-text search
- Add / edit / delete via modal form

**Salary Insights tab**
- Min / max / average salary per country
- Average salary per job title, filtered by country
- Department headcount + salary breakdown
- Top 10 earners
- Country headcount bar chart

## Tech Stack

| Layer | Choice |
|---|---|
| Backend | Rails 7.2 |
| Database | SQLite (composite indexes on country+job_title) |
| Frontend | React 19 + React Query v5 + React Router v6 |
| Styling | Tailwind CSS v4 |
| Bundler | esbuild |
| Testing | RSpec + FactoryBot + Shoulda Matchers |
