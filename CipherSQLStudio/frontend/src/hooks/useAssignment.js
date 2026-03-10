import { useState, useEffect } from 'react';
import { fetchAssignments, fetchAssignment } from '../services/assignmentService';

/**
 * useFetchAssignments
 * Fetches the full assignment list.
 */
export const useFetchAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);
        const data = await fetchAssignments();
        if (!cancelled) setAssignments(data);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => { cancelled = true; };
  }, []);

  return { assignments, loading, error };
};

/**
 * useFetchAssignment
 * Fetches a single assignment by slug.
 *
 * @param {string} slug
 */
export const useFetchAssignment = (slug) => {
  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);
        const data = await fetchAssignment(slug);
        if (!cancelled) setAssignment(data);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => { cancelled = true; };
  }, [slug]);

  return { assignment, loading, error };
};
