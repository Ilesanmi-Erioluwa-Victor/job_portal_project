import { Link } from "react-router-dom";
import {
  MapPin,
  Clock,
  DollarSign,
  Calendar,
  ArrowRight,
  HashIcon,
} from "lucide-react";

export const typeLabel = (type) =>
  ({ FULL_TIME: "Full Time", PART_TIME: "Part Time", CONTRACT: "Contract" })[
    type
  ] || type;

function CompanyInitial({ name }) {
  const palettes = [
    { bg: "#E6F1FB", color: "#0C447C" },
    { bg: "#EEEDFE", color: "#3C3489" },
    { bg: "#E1F5EE", color: "#085041" },
    { bg: "#FAEEDA", color: "#633806" },
    { bg: "#FBEAF0", color: "#72243E" },
  ];
  const idx = (name?.charCodeAt(0) ?? 0) % palettes.length;
  const { bg, color } = palettes[idx];
  return (
    <div
      style={{
        width: 44,
        height: 44,
        borderRadius: 8,
        background: bg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 18,
        fontWeight: 500,
        color,
        flexShrink: 0,
      }}
    >
      {name?.[0]?.toUpperCase() ?? "?"}
    </div>
  );
}

export function StatusBadge({ status }) {
  const styles = {
    OPEN: { background: "#EAF3DE", color: "#3B6D11" },
    CLOSED: { background: "#FCEBEB", color: "#A32D2D" },
  };
  const s = styles[status] ?? { background: "#F1F5F9", color: "#475569" };
  return (
    <span
      style={{
        ...s,
        fontSize: 12,
        fontWeight: 500,
        padding: "4px 10px",
        borderRadius: 999,
        whiteSpace: "nowrap",
        flexShrink: 0,
      }}
    >
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}

export default function JobCard({ job }) {
  const meta = [
    { icon: MapPin, label: job.location },
    { icon: Clock, label: typeLabel(job.type) },
    { icon: HashIcon, label: job.salary || "Not specified" },
  ];

  return (
    <article
      style={{
        background: "var(--color-background-primary, white)",
        border: "0.5px solid #e2e8f0",
        borderRadius: 12,
        padding: "1.25rem 1.5rem",
        display: "grid",
        gap: "1rem",
        opacity: job.status === "CLOSED" ? 0.75 : 1,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "1rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <CompanyInitial name={job.company} />
          <div>
            <p
              style={{
                margin: 0,
                fontSize: 16,
                fontWeight: 500,
                color: "#0f172a",
              }}
            >
              {job.title}
            </p>
            <p style={{ margin: "2px 0 0", fontSize: 13, color: "#64748b" }}>
              {job.company}
            </p>
          </div>
        </div>
        <StatusBadge status={job.status} />
      </div>

      {/* Description */}
      {job.description && (
        <p
          style={{
            margin: 0,
            fontSize: 13,
            color: "#475569",
            lineHeight: 1.6,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {job.description}
        </p>
      )}

      {/* Meta row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "1rem",
          flexWrap: "wrap",
        }}
      >
        {meta.map(({ icon: Icon, label }) => (
          <span
            key={label}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              fontSize: 13,
              color: "#64748b",
            }}
          >
            <Icon size={14} /> {label}
          </span>
        ))}
      </div>

      {/* Footer */}
      <div
        style={{
          borderTop: "0.5px solid #e2e8f0",
          paddingTop: "1rem",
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
          <Calendar size={13} /> {job.postedAt ?? "Recently posted"}
        </span>
        <Link
          to={`/jobs/${job.id}`}
          style={{
            fontSize: 13,
            fontWeight: 500,
            color: "#0f766e",
            display: "flex",
            alignItems: "center",
            gap: 4,
            textDecoration: "none",
          }}
        >
          View details <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
}
