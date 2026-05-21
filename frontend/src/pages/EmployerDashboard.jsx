import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  MapPin,
  Users,
  Pencil,
  CircleX,
  CircleCheck,
  Trash2,
} from "lucide-react";
import api from "../api/axios";
import EmptyState from "../components/EmptyState.jsx";
import ErrorAlert from "../components/ErrorAlert.jsx";
import { typeLabel } from "../components/JobCard.jsx";
import Spinner from "../components/Spinner.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { Pagination } from "./Jobs.jsx";

const COUNT_STYLES = {
  total: { background: "#F1F5F9", color: "#475569" },
  pending: { background: "#DBEAFE", color: "#1d4ed8" },
  accepted: { background: "#dcfce7", color: "#166534" },
  rejected: { background: "#fee2e2", color: "#991b1b" },
};

const pill = (style, label) => (
  <span
    style={{
      ...style,
      fontSize: 12,
      fontWeight: 500,
      padding: "3px 10px",
      borderRadius: 999,
    }}
  >
    {label}
  </span>
);

const actBtn = {
  fontSize: 12,
  padding: "6px 13px",
  borderRadius: 8,
  border: "0.5px solid #cbd5e1",
  background: "transparent",
  color: "#1f2937",
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: 5,
  textDecoration: "none",
};

export default function EmployerDashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [page, setPage] = useState("1");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadJobs = () => {
    setLoading(true);
    api
      .get(`/jobs/employer/mine?page=${page}`)
      .then((res) => {
        setJobs(res.data.data);
        setPagination(res.data.pagination);
      })
      .catch(() => setError("Unable to load dashboard"))
      .finally(() => setLoading(false));
  };

  useEffect(loadJobs, [page]);

  const toggleStatus = async (id) => {
    await api.patch(`/jobs/${id}/status`);
    loadJobs();
  };
  const deleteJob = async (id) => {
    if (!window.confirm("Delete this job?")) return;
    await api.delete(`/jobs/${id}`);
    loadJobs();
  };

  const stats = jobs.reduce(
    (acc, job) => {
      acc.totalJobs += 1;
      acc.totalApplications += job.applicationCounts?.total || 0;
      acc.openJobs += job.status === "OPEN" ? 1 : 0;
      acc.closedJobs += job.status === "CLOSED" ? 1 : 0;
      return acc;
    },
    { totalJobs: 0, totalApplications: 0, openJobs: 0, closedJobs: 0 },
  );

  const STATS = [
    { label: "Total jobs posted", value: stats.totalJobs },
    { label: "Applications received", value: stats.totalApplications },
    { label: "Open listings", value: stats.openJobs },
    { label: "Closed listings", value: stats.closedJobs },
  ];

  return (
    <section
      className="container section"
      style={{ display: "grid", gap: "1rem" }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "1rem",
          flexWrap: "wrap",
        }}
      >
        <div>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "#E1F5EE",
              borderRadius: 999,
              padding: "4px 10px",
              marginBottom: ".75rem",
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: "#4ade80",
              }}
            />
            <span style={{ fontSize: 11, color: "#085041", fontWeight: 500 }}>
              Employer dashboard
            </span>
          </div>
          <p
            style={{
              margin: 0,
              fontSize: 18,
              fontWeight: 500,
              color: "#0f172a",
            }}
          >
            Good morning, {user?.fullName}
          </p>
          <p style={{ margin: "3px 0 0", fontSize: 13, color: "#64748b" }}>
            Here's how your listings are performing today.
          </p>
        </div>
        <Link
          to="/post-job"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "9px 16px",
            borderRadius: 8,
            background: "#0f766e",
            color: "white",
            fontSize: 13,
            fontWeight: 500,
            textDecoration: "none",
          }}
        >
          <Plus size={15} /> Post a job
        </Link>
      </div>

      {/* Stats */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
          gap: 10,
        }}
      >
        {STATS.map(({ label, value }) => (
          <div
            key={label}
            style={{
              background: "white",
              border: "0.5px solid #e2e8f0",
              borderRadius: 12,
              padding: "1rem 1.25rem",
            }}
          >
            <p
              style={{
                margin: "0 0 2px",
                fontSize: "1.6rem",
                fontWeight: 500,
                color: "#0f766e",
              }}
            >
              {value}
            </p>
            <p style={{ margin: 0, fontSize: 12, color: "#64748b" }}>{label}</p>
          </div>
        ))}
      </div>

      <ErrorAlert message={error} />

      {/* Job list */}
      {loading ? (
        <Spinner />
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No jobs posted yet"
          message="Create your first job listing to start receiving applications."
        />
      ) : (
        <div style={{ display: "grid", gap: ".75rem" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: 14,
                fontWeight: 500,
                color: "#0f172a",
              }}
            >
              Your job listings
            </p>
            <span style={{ fontSize: 12, color: "#64748b" }}>
              {stats.totalJobs} total
            </span>
          </div>

          {jobs.map((job) => {
            const counts = job.applicationCounts || {};
            const isOpen = job.status === "OPEN";
            return (
              <article
                key={job.id}
                style={{
                  background: "white",
                  border: "0.5px solid #e2e8f0",
                  borderRadius: 12,
                  padding: "1.25rem 1.5rem",
                  display: "grid",
                  gap: ".75rem",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: "1rem",
                  }}
                >
                  <div>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 14,
                        fontWeight: 500,
                        color: "#0f172a",
                      }}
                    >
                      {job.title}
                    </p>
                    <p
                      style={{
                        margin: "3px 0 0",
                        fontSize: 12,
                        color: "#64748b",
                        display: "flex",
                        alignItems: "center",
                        gap: 5,
                      }}
                    >
                      <MapPin size={12} /> {job.location}
                      <span
                        style={{
                          width: 3,
                          height: 3,
                          background: "#94a3b8",
                          borderRadius: "50%",
                          display: "inline-block",
                        }}
                      />
                      {typeLabel(job.type)}
                    </p>
                  </div>
                  {pill(
                    isOpen
                      ? { background: "#EAF3DE", color: "#3B6D11" }
                      : { background: "#FCEBEB", color: "#A32D2D" },
                    isOpen ? "Open" : "Closed",
                  )}
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    flexWrap: "wrap",
                  }}
                >
                  <span style={{ fontSize: 12, color: "#64748b" }}>
                    Applications:
                  </span>
                  {pill(COUNT_STYLES.total, `${counts.total || 0} total`)}
                  {pill(COUNT_STYLES.pending, `${counts.pending || 0} pending`)}
                  {pill(
                    COUNT_STYLES.accepted,
                    `${counts.accepted || 0} accepted`,
                  )}
                  {pill(
                    COUNT_STYLES.rejected,
                    `${counts.rejected || 0} rejected`,
                  )}
                </div>

                <div
                  style={{
                    borderTop: "0.5px solid #e2e8f0",
                    paddingTop: ".75rem",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    flexWrap: "wrap",
                  }}
                >
                  <Link to={`/applicants/${job.id}`} style={actBtn}>
                    <Users size={13} /> View applicants
                  </Link>
                  <Link to={`/edit-job/${job.id}`} style={actBtn}>
                    <Pencil size={13} /> Edit
                  </Link>
                  <button
                    onClick={() => toggleStatus(job.id)}
                    style={{
                      ...actBtn,
                      ...(isOpen
                        ? {
                            borderColor: "#fcd34d",
                            color: "#92400e",
                            background: "#fffbeb",
                          }
                        : {
                            borderColor: "#86efac",
                            color: "#166534",
                            background: "#f0fdf4",
                          }),
                    }}
                  >
                    {isOpen ? (
                      <>
                        <CircleX size={13} /> Close listing
                      </>
                    ) : (
                      <>
                        <CircleCheck size={13} /> Reopen listing
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => deleteJob(job.id)}
                    style={{
                      ...actBtn,
                      marginLeft: "auto",
                      borderColor: "#fca5a5",
                      color: "#b91c1c",
                      background: "#fff5f5",
                    }}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </article>
            );
          })}
          <Pagination pagination={pagination} onPage={setPage} />
        </div>
      )}
    </section>
  );
}
