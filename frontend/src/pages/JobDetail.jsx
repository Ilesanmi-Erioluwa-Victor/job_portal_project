/*
  Job detail page with application form and employer controls.
*/
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import ErrorAlert from "../components/ErrorAlert.jsx";
import Spinner from "../components/Spinner.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { StatusBadge, typeLabel } from "../components/JobCard.jsx";

export default function JobDetail() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadJob = () => {
    setLoading(true);
    api
      .get(`/jobs/${id}`)
      .then((res) => setJob(res.data.data))
      .catch(() => setError("Unable to load job"))
      .finally(() => setLoading(false));
  };

  useEffect(loadJob, [id]);

  const apply = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");
    try {
      const data = new FormData();
      data.append("jobId", id);
      data.append("coverLetter", coverLetter);
      data.append("resumeFile", resumeFile);
      await api.post("/applications", data);
      setSuccess("Application submitted successfully");
      setCoverLetter("");
      setResumeFile(null);
    } catch (err) {
      setError(err.response?.data?.message || "Application failed");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async () => {
    await api.patch(`/jobs/${id}/status`);
    loadJob();
  };

  const deleteJob = async () => {
    if (!window.confirm("Delete this job?")) return;
    await api.delete(`/jobs/${id}`);
    navigate("/dashboard");
  };

  if (loading) return <Spinner />;
  if (!job)
    return (
      <section className="container section">
        <ErrorAlert message={error} />
      </section>
    );

  const ownsJob = user?.role === "EMPLOYER" && job.employer?.id === user.id;

  return (
    <section className="container section detailLayout">
      <article className="card detailCard">
        <div className="cardHeader">
          <div>
            <h1>{job.title}</h1>
            <p className="muted">
              {job.company} • {job.location}
            </p>
          </div>
          <StatusBadge status={job.status} />
        </div>
        <div className="badgeRow">
          <typeLabel type={job.type} />
          <span className="salary">{job.salary || "Not specified"}</span>
        </div>
        <h3>Description</h3>
        <p>{job.description}</p>
        <h3>Requirements</h3>
        <p>{job.requirements}</p>
        <h3>Employer Info</h3>
        <p>
          {job.employer.fullName} • {job.employer.email} •{" "}
          {job.employer.phone || "No phone"} •{" "}
          {job.employer.location || "No location"}
        </p>
        <p className="muted">
          Total applications: {job._count?.applications || 0}
        </p>
        {ownsJob && (
          <div className="actionRow">
            <Link className="button secondary" to={`/edit-job/${job.id}`}>
              Edit
            </Link>
            <button className="button secondary" onClick={toggleStatus}>
              {job.status === "OPEN" ? "Close Job" : "Reopen Job"}
            </button>
            <button className="button danger" onClick={deleteJob}>
              Delete
            </button>
          </div>
        )}
      </article>

      {isAuthenticated && user?.role === "JOBSEEKER" && (
        <article className="card">
          <h2>Apply for this job</h2>
          <ErrorAlert message={error} />
          {success && <div className="alert successAlert">{success}</div>}
          {job.status === "CLOSED" ? (
            <p className="closedNotice">
              This job is no longer accepting applications
            </p>
          ) : (
            <form onSubmit={apply} className="stack">
              <label>
                Cover Letter
                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  required
                  minLength={20}
                />
              </label>
              <label>
                Resume PDF
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setResumeFile(e.target.files[0])}
                  required
                />
              </label>
              {submitting ? (
                <Spinner message="Submitting..." />
              ) : (
                <button className="button" type="submit">
                  Submit Application
                </button>
              )}
            </form>
          )}
        </article>
      )}
    </section>
  );
}
