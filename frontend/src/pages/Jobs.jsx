/*
  Browse jobs page with search, filters, and pagination.
*/
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import JobCard from '../components/JobCard.jsx';
import Spinner from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorAlert from '../components/ErrorAlert.jsx';

export default function Jobs() {
  const [params, setParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api.get(`/jobs?${params.toString()}`)
      .then((res) => {
        setJobs(res.data.data);
        setPagination(res.data.pagination);
      })
      .catch(() => setError('Unable to load jobs'))
      .finally(() => setLoading(false));
  }, [params]);

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    next.set('page', '1');
    setParams(next);
  };

  const changePage = (page) => {
    const next = new URLSearchParams(params);
    next.set('page', page);
    setParams(next);
  };

  return (
    <section className="container section">
      <h1>Browse Jobs</h1>
      <div className="filters">
        <input placeholder="Search" value={params.get('search') || ''} onChange={(e) => setFilter('search', e.target.value)} />
        <input placeholder="Location" value={params.get('location') || ''} onChange={(e) => setFilter('location', e.target.value)} />
        <select value={params.get('type') || ''} onChange={(e) => setFilter('type', e.target.value)}>
          <option value="">All Types</option><option value="FULL_TIME">Full Time</option><option value="PART_TIME">Part Time</option><option value="CONTRACT">Contract</option>
        </select>
        <select value={params.get('status') || ''} onChange={(e) => setFilter('status', e.target.value)}>
          <option value="">All Statuses</option><option value="OPEN">Open</option><option value="CLOSED">Closed</option>
        </select>
      </div>
      <ErrorAlert message={error} />
      {loading ? <Spinner /> : jobs.length === 0 ? (
        <EmptyState title="No jobs found" message="Try adjusting your search." />
      ) : (
        <>
          <div className="grid">{jobs.map((job) => <JobCard key={job.id} job={job} />)}</div>
          <Pagination pagination={pagination} onPage={changePage} />
        </>
      )}
    </section>
  );
}

export function Pagination({ pagination, onPage }) {
  if (!pagination || pagination.totalPages <= 1) return null;
  return (
    <div className="pagination">
      <button disabled={pagination.page <= 1} onClick={() => onPage(String(pagination.page - 1))}>Previous</button>
      {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (
        <button key={page} className={page === pagination.page ? 'activePage' : ''} onClick={() => onPage(String(page))}>{page}</button>
      ))}
      <button disabled={pagination.page >= pagination.totalPages} onClick={() => onPage(String(pagination.page + 1))}>Next</button>
    </div>
  );
}
