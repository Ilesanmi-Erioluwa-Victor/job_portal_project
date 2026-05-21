/*
  Employer page for reviewing applicants and updating application status.
*/
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api, { uploadBaseUrl } from '../api/axios';
import ErrorAlert from '../components/ErrorAlert.jsx';
import Spinner from '../components/Spinner.jsx';
import { Pagination } from './Jobs.jsx';

export default function JobApplicants() {
  const { jobId } = useParams();
  const [data, setData] = useState({ job: null, applications: [], counts: {} });
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [page, setPage] = useState('1');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadApplicants = () => {
    setLoading(true);
    api.get(`/applications/job/${jobId}?page=${page}`)
      .then((res) => {
        setData(res.data.data);
        setPagination(res.data.pagination);
      })
      .catch(() => setError('Unable to load applicants'))
      .finally(() => setLoading(false));
  };

  useEffect(loadApplicants, [jobId, page]);

  const updateStatus = async (id, status) => {
    setMessage('');
    await api.patch(`/applications/${id}/status`, { status });
    setMessage('Application status updated');
    loadApplicants();
  };

  if (loading) return <Spinner />;

  return (
    <section className="container section">
      <h1>Applicants for {data.job?.title}</h1>
      <div className="statsGrid">
        <Stat label="Total" value={data.counts.total || 0} />
        <Stat label="Pending" value={data.counts.pending || 0} />
        <Stat label="Reviewed" value={data.counts.reviewed || 0} />
        <Stat label="Accepted" value={data.counts.accepted || 0} />
        <Stat label="Rejected" value={data.counts.rejected || 0} />
      </div>
      <ErrorAlert message={error} />
      {message && <div className="alert successAlert">{message}</div>}
      <div className="stack">
        {data.applications.map((app) => (
          <ApplicantCard key={app.id} app={app} onStatus={updateStatus} />
        ))}
      </div>
      <Pagination pagination={pagination} onPage={setPage} />
    </section>
  );
}

function ApplicantCard({ app, onStatus }) {
  const [expanded, setExpanded] = useState(false);
  const text = expanded ? app.coverLetter : `${app.coverLetter.slice(0, 140)}${app.coverLetter.length > 140 ? '...' : ''}`;
  return (
    <article className="card">
      <div className="cardHeader">
        <div><h3>{app.applicant.fullName}</h3><p className="muted">{app.applicant.email} • {app.applicant.phone || 'No phone'}</p></div>
        <select value={app.status} onChange={(e) => onStatus(app.id, e.target.value)}>
          <option value="PENDING">Pending</option><option value="REVIEWED">Reviewed</option><option value="ACCEPTED">Accepted</option><option value="REJECTED">Rejected</option>
        </select>
      </div>
      <p>{text}</p>
      {app.coverLetter.length > 140 && <button className="linkButton" onClick={() => setExpanded(!expanded)}>{expanded ? 'Show less' : 'Read more'}</button>}
      <a href={`${uploadBaseUrl}/${app.resumePath}`} target="_blank" rel="noreferrer">Open Resume</a>
    </article>
  );
}

function Stat({ label, value }) {
  return <div className="statCard"><strong>{value}</strong><span>{label}</span></div>;
}
