import api from './api';

/**
 * Fetch all published assignments from MongoDB via the backend API.
 * @returns {Promise<Assignment[]>}
 */
export const fetchAssignments = async () => {
  const res = await api.get('/assignments');
  return res.data.data;
};

/**
 * Fetch a single assignment by slug.
 * @param {string} slug
 * @returns {Promise<Assignment>}
 */
export const fetchAssignment = async (slug) => {
  const res = await api.get(`/assignments/${slug}`);
  return res.data.data;
};

/**
 * Execute a SQL query against PostgreSQL.
 * @param {string} sql
 * @param {string} assignmentSlug
 * @returns {Promise<QueryResult>}
 */
export const executeQuery = async (sql, assignmentSlug) => {
  const res = await api.post('/query/execute', { sql, assignmentSlug });
  return res.data;
};

/**
 * Fetch table schema + preview rows for the Sample Data Viewer.
 * @param {string} tableName
 * @returns {Promise<TablePreview>}
 */
export const fetchTablePreview = async (tableName) => {
  const res = await api.post('/query/schema', { tableName });
  return res.data.data;
};

/**
 * Request an LLM-generated hint.
 * @param {object} params – { question, userQuery, assignmentSlug }
 * @returns {Promise<string>} – hint text
 */
export const fetchHint = async ({ question, userQuery, assignmentSlug }) => {
  const res = await api.post('/hint', { question, userQuery, assignmentSlug });
  return res.data.hint;
};
