/*
  Employer page for editing an existing job.
*/
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import ErrorAlert from '../components/ErrorAlert.jsx';
import Spinner from '../components/Spinner.jsx';
import { JobForm, emptyJobForm } from './PostJob.jsx';

export default function EditJob() {
  const { id } = useParams();
  const [form, setForm] = useState(emptyJobForm);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/jobs/${id}`)
      .then((res) => setForm({ ...emptyJobForm, ...res.data.data }))
      .catch(() => setError('Unable to load job'))
      .finally(() => setFetching(false));
  }, [id]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      await api.put(`/jobs/${id}`, form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update job');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <Spinner />;
  return <div className="authPage"><ErrorAlert message={error} /><JobForm form={form} setForm={setForm} onSubmit={handleSubmit} loading={loading} title="Edit Job" /></div>;
}
