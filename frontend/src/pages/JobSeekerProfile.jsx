import { useEffect, useState } from "react";
import api, { uploadBaseUrl } from "../api/axios";
import EmptyState from "../components/EmptyState.jsx";
import ErrorAlert from "../components/ErrorAlert.jsx";
import Spinner from "../components/Spinner.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { Pagination } from "./Jobs.jsx";
import { typeLabel } from "../components/JobCard.jsx";
import {
  Phone,
  MapPin,
  Briefcase,
  Calendar,
  FileText,
  Pencil,
} from "lucide-react";

const APP_STATUS_STYLES = {
  PENDING: { background: "#F1F5F9", color: "#475569" },
  REVIEWED: { background: "#DBEAFE", color: "#1d4ed8" },
  ACCEPTED: { background: "#dcfce7", color: "#166534" },
  REJECTED: { background: "#fee2e2", color: "#991b1b" },
};

const JOB_STATUS_STYLES = {
  OPEN: { background: "#EAF3DE", color: "#3B6D11" },
  CLOSED: { background: "#FCEBEB", color: "#A32D2D" },
};

const TYPE_STYLE = { background: "#E0F2FE", color: "#075985" };
const TYPE_CONTRACT = { background: "#ede9fe", color: "#5b21b6" };
const TYPE_PART = { background: "#fef3c7", color: "#92400e" };

function typeStyle(type) {
  if (type === "CONTRACT") return TYPE_CONTRACT;
  if (type === "PART_TIME") return TYPE_PART;
  return TYPE_STYLE;
}

function pill(style, label) {
  return (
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
}

function Avatar({ name }) {
  const initials = (name || "?")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div
      style={{
        width: 56,
        height: 56,
        borderRadius: "50%",
        flexShrink: 0,
        background: "#E1F5EE",
        color: "#085041",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 18,
        fontWeight: 500,
      }}
    >
      {initials}
    </div>
  );
}

const card = {
  background: "white",
  border: "0.5px solid #e2e8f0",
  borderRadius: 12,
  padding: "1.25rem 1.5rem",
};

export default function JobSeekerProfile() {
  const { user, login, token } = useAuth();
  const [form, setForm] = useState({
    fullName: user?.fullName || "",
    phone: user?.phone || "",
    location: user?.location || "",
  });
  const [editing, setEditing] = useState(false);
  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [page, setPage] = useState("1");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/applications/mine?page=${page}`)
      .then((res) => {
        setApplications(res.data.data);
        setPagination(res.data.pagination);
      })
      .catch(() => setError("Unable to load applications"))
      .finally(() => setLoading(false));
  }, [page]);

  const saveProfile = async (e) => {
    e.preventDefault();
    const res = await api.put("/users/profile", form);
    login({ token, user: res.data.data });
    setEditing(false);
  };

  const meta = [
    { icon: Phone, label: user?.phone || "No phone", key: "phone" },
    { icon: MapPin, label: user?.location || "No location", key: "location" },
    {
      icon: Briefcase,
      label: `${applications.length} application${applications.length !== 1 ? "s" : ""}`,
      key: "apps",
    },
  ];

  return (
    <section
      className="container section"
      style={{ display: "grid", gap: "1.5rem" }}
    >
      {/* Profile card */}
      <div style={card}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Avatar name={user?.fullName} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p
              style={{
                margin: 0,
                fontSize: 16,
                fontWeight: 500,
                color: "#0f172a",
              }}
            >
              {user?.fullName}
            </p>
            <p style={{ margin: "2px 0 0", fontSize: 13, color: "#64748b" }}>
              {user?.email}
            </p>
          </div>
          <button
            onClick={() => setEditing(!editing)}
            style={{
              fontSize: 13,
              padding: "7px 14px",
              borderRadius: 8,
              border: "0.5px solid #cbd5e1",
              background: "transparent",
              color: "#1f2937",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <Pencil size={14} /> {editing ? "Cancel" : "Edit profile"}
          </button>
        </div>

        {editing ? (
          <form
            onSubmit={saveProfile}
            style={{
              marginTop: "1.25rem",
              borderTop: "0.5px solid #e2e8f0",
              paddingTop: "1.25rem",
              display: "grid",
              gap: "1rem",
            }}
          >
            <label>
              Full name
              <input
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </label>
            <label>
              Phone
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </label>
            <label>
              Location
              <input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </label>
            <button
              className="button"
              type="submit"
              style={{ justifySelf: "start" }}
            >
              Save changes
            </button>
          </form>
        ) : (
          <div
            style={{
              marginTop: "1.25rem",
              borderTop: "0.5px solid #e2e8f0",
              paddingTop: "1.25rem",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
              gap: 12,
            }}
          >
            {meta.map(({ icon: Icon, label, key }) => (
              <div key={key}>
                <p
                  style={{
                    margin: 0,
                    fontSize: 12,
                    color: "#64748b",
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                  }}
                >
                  <Icon size={13} />{" "}
                  {key === "apps"
                    ? "Applications"
                    : key.charAt(0).toUpperCase() + key.slice(1)}
                </p>
                <p
                  style={{ margin: "4px 0 0", fontSize: 14, color: "#0f172a" }}
                >
                  {label}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Applications */}
      <div>
        <p
          style={{
            margin: "0 0 0.75rem",
            fontSize: 15,
            fontWeight: 500,
            color: "#0f172a",
          }}
        >
          My applications
        </p>
        <ErrorAlert message={error} />
        {loading ? (
          <Spinner />
        ) : applications.length === 0 ? (
          <EmptyState
            title="No applications yet"
            message="Apply for open jobs and track their status here."
          />
        ) : (
          <div style={{ display: "grid", gap: "0.75rem" }}>
            {applications.map((app) => (
              <ApplicationCard key={app.id} app={app} />
            ))}
            <Pagination pagination={pagination} onPage={setPage} />
          </div>
        )}
      </div>
    </section>
  );
}

function ApplicationCard({ app }) {
  const jobStatus = JOB_STATUS_STYLES[app.job.status] ?? JOB_STATUS_STYLES.OPEN;
  const appStatus = APP_STATUS_STYLES[app.status] ?? APP_STATUS_STYLES.PENDING;
  const jobType = typeStyle(app.job.type);

  return (
    <article style={{ ...card, display: "grid", gap: "0.75rem" }}>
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
              fontSize: 15,
              fontWeight: 500,
              color: "#0f172a",
            }}
          >
            {app.job.title}
          </p>
          <p
            style={{
              margin: "3px 0 0",
              fontSize: 13,
              color: "#64748b",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            {app.job.company}
            <span
              style={{
                width: 3,
                height: 3,
                borderRadius: "50%",
                background: "#94a3b8",
                display: "inline-block",
              }}
            />
            {app.job.location}
          </p>
        </div>
        {pill(
          jobStatus,
          app.job.status.charAt(0) + app.job.status.slice(1).toLowerCase(),
        )}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          flexWrap: "wrap",
        }}
      >
        {pill(jobType, typeLabel(app.job.type))}
        {pill(
          appStatus,
          app.status.charAt(0) + app.status.slice(1).toLowerCase(),
        )}
      </div>

      <div
        style={{
          borderTop: "0.5px solid #e2e8f0",
          paddingTop: "0.75rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span
          style={{
            fontSize: 12,
            color: "#94a3b8",
            display: "flex",
            alignItems: "center",
            gap: 5,
          }}
        >
          <Calendar size={13} /> Applied{" "}
          {new Date(app.appliedAt).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </span>
        <a
          href={`${uploadBaseUrl}/${app.resumePath}`}
          target="_blank"
          rel="noreferrer"
          style={{
            fontSize: 13,
            color: "#0f766e",
            fontWeight: 500,
            textDecoration: "none",
            display: "flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          <FileText size={14} /> Open resume
        </a>
      </div>
    </article>
  );
}
