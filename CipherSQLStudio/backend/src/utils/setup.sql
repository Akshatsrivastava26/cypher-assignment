-- ============================================================
--  PostgreSQL sample schema for CipherSQLStudio
--  Run this once against your PG_DATABASE to set up test data.
--  psql -U postgres -d sql_assignments -f setup.sql
-- ============================================================

-- ── Departments ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS departments (
  id   SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL
);

TRUNCATE departments RESTART IDENTITY CASCADE;

INSERT INTO departments (name) VALUES
  ('Engineering'),
  ('Marketing'),
  ('Human Resources'),
  ('Finance'),
  ('Design');

-- ── Employees ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS employees (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  department_id INTEGER REFERENCES departments(id),
  salary        NUMERIC(10, 2),
  hire_date     DATE
);

TRUNCATE employees RESTART IDENTITY CASCADE;

INSERT INTO employees (name, department_id, salary, hire_date) VALUES
  ('Alice Johnson',   1, 95000.00, '2019-03-15'),
  ('Bob Smith',       1, 87500.00, '2020-07-01'),
  ('Carol White',     2, 72000.00, '2018-11-20'),
  ('David Brown',     3, 65000.00, '2021-01-10'),
  ('Eve Davis',       1, 102000.00, '2017-06-05'),
  ('Frank Miller',    4, 78000.00, '2022-04-18'),
  ('Grace Wilson',    5, 83000.00, '2019-09-23'),
  ('Hank Moore',      2, 69000.00, '2023-02-14'),
  ('Iris Taylor',     4, 91000.00, '2016-12-01'),
  ('Jack Anderson',   NULL, 55000.00, '2024-01-07');

-- ── Orders (for more advanced assignments) ───────────────────
CREATE TABLE IF NOT EXISTS orders (
  id          SERIAL PRIMARY KEY,
  employee_id INTEGER REFERENCES employees(id),
  amount      NUMERIC(10, 2),
  order_date  DATE,
  status      VARCHAR(20) DEFAULT 'pending'
);

TRUNCATE orders RESTART IDENTITY CASCADE;

INSERT INTO orders (employee_id, amount, order_date, status) VALUES
  (1, 1500.00, '2024-01-05', 'completed'),
  (2, 2300.50, '2024-01-12', 'completed'),
  (1,  800.00, '2024-02-01', 'pending'),
  (3, 4500.00, '2024-02-14', 'completed'),
  (5, 1200.75, '2024-03-01', 'cancelled'),
  (5, 3300.00, '2024-03-15', 'completed'),
  (7,  950.25, '2024-04-02', 'pending'),
  (8, 7800.00, '2024-04-20', 'completed');
