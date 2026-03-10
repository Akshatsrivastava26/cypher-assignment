/**
 * seed.js
 *
 * Populates MongoDB with sample assignments.
 * Run with:  node src/utils/seed.js
 *
 * This only seeds metadata. The PostgreSQL tables must already exist.
 */

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const Assignment = require('../models/Assignment');

const sampleAssignments = [
  {
    title: 'Select All Employees',
    slug: 'select-all-employees',
    description:
      'Write a SQL query to retrieve all columns and rows from the `employees` table.',
    difficulty: 'easy',
    category: 'Basics',
    order: 1,
    tables: [
      {
        tableName: 'employees',
        description: 'Stores employee information.',
        columns: [
          { column: 'id', type: 'INTEGER', constraints: 'PRIMARY KEY' },
          { column: 'name', type: 'VARCHAR(100)', constraints: 'NOT NULL' },
          { column: 'department_id', type: 'INTEGER', constraints: 'FK → departments.id' },
          { column: 'salary', type: 'NUMERIC(10,2)', constraints: '' },
          { column: 'hire_date', type: 'DATE', constraints: '' },
        ],
      },
    ],
    hints: [
      'The SELECT statement is used to retrieve data.',
      'The asterisk (*) wildcard selects all columns.',
    ],
  },
  {
    title: 'Filter by Department',
    slug: 'filter-by-department',
    description:
      'Write a query to retrieve the names and salaries of all employees in the "Engineering" department.',
    difficulty: 'easy',
    category: 'Filtering',
    order: 2,
    tables: [
      {
        tableName: 'employees',
        columns: [
          { column: 'id', type: 'INTEGER', constraints: 'PRIMARY KEY' },
          { column: 'name', type: 'VARCHAR(100)', constraints: 'NOT NULL' },
          { column: 'department_id', type: 'INTEGER', constraints: 'FK → departments.id' },
          { column: 'salary', type: 'NUMERIC(10,2)', constraints: '' },
        ],
      },
      {
        tableName: 'departments',
        columns: [
          { column: 'id', type: 'INTEGER', constraints: 'PRIMARY KEY' },
          { column: 'name', type: 'VARCHAR(100)', constraints: 'NOT NULL' },
        ],
      },
    ],
    hints: [
      'Think about how to combine rows from two tables.',
      'The WHERE clause lets you filter results based on a condition.',
      'String comparisons in SQL are case-sensitive by default.',
    ],
  },
  {
    title: 'Highest Paid Employee',
    slug: 'highest-paid-employee',
    description:
      'Find the name and salary of the employee with the highest salary in the company.',
    difficulty: 'medium',
    category: 'Aggregations',
    order: 3,
    tables: [
      {
        tableName: 'employees',
        columns: [
          { column: 'id', type: 'INTEGER', constraints: 'PRIMARY KEY' },
          { column: 'name', type: 'VARCHAR(100)', constraints: 'NOT NULL' },
          { column: 'salary', type: 'NUMERIC(10,2)', constraints: '' },
        ],
      },
    ],
    hints: [
      'The MAX() aggregate function can find the maximum value.',
      'Consider how you would use a subquery or ORDER BY with LIMIT.',
    ],
  },
  {
    title: 'Department Headcount',
    slug: 'department-headcount',
    description:
      'List every department name along with the number of employees in it. Include departments with zero employees.',
    difficulty: 'medium',
    category: 'Joins',
    order: 4,
    tables: [
      {
        tableName: 'departments',
        columns: [
          { column: 'id', type: 'INTEGER', constraints: 'PRIMARY KEY' },
          { column: 'name', type: 'VARCHAR(100)', constraints: 'NOT NULL' },
        ],
      },
      {
        tableName: 'employees',
        columns: [
          { column: 'id', type: 'INTEGER', constraints: 'PRIMARY KEY' },
          { column: 'name', type: 'VARCHAR(100)', constraints: '' },
          { column: 'department_id', type: 'INTEGER', constraints: 'FK → departments.id' },
        ],
      },
    ],
    hints: [
      'To include departments with no employees, think about which type of JOIN preserves all rows from one table.',
      'COUNT() with GROUP BY can group counts per department.',
    ],
  },
  {
    title: 'Running Salary Total',
    slug: 'running-salary-total',
    description:
      'For each employee ordered by hire date, show their name, salary, and a running total of salaries up to and including that employee.',
    difficulty: 'hard',
    category: 'Window Functions',
    order: 5,
    tables: [
      {
        tableName: 'employees',
        columns: [
          { column: 'id', type: 'INTEGER', constraints: 'PRIMARY KEY' },
          { column: 'name', type: 'VARCHAR(100)', constraints: '' },
          { column: 'salary', type: 'NUMERIC(10,2)', constraints: '' },
          { column: 'hire_date', type: 'DATE', constraints: '' },
        ],
      },
    ],
    hints: [
      'Window functions compute values across a set of rows related to the current row.',
      'Look into the SUM() OVER() syntax with ORDER BY inside the OVER clause.',
    ],
  },
];

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding...');

  await Assignment.deleteMany({});
  console.log('Cleared existing assignments.');

  const inserted = await Assignment.insertMany(sampleAssignments);
  console.log(`✅  Seeded ${inserted.length} assignments.`);

  await mongoose.disconnect();
  console.log('Done. MongoDB disconnected.');
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
