/*
  Employer page for creating a new job.
  Redesigned with a refined, professional UI.
*/
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import ErrorAlert from "../components/ErrorAlert.jsx";
import Spinner from "../components/Spinner.jsx";

export const emptyJobForm = {
  title: "",
  company: "",
  location: "",
  description: "",
  requirements: "",
  salary: "",
  type: "FULL_TIME",
};

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Playfair+Display:wght@600&display=swap');

  .pj-page {
    min-height: 100vh;
    background: ;
    font-family: 'DM Sans', sans-serif;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 48px 20px 80px;
  }

  .pj-header {
    width: 100%;
    max-width: 680px;
    margin-bottom: 36px;
  }

  .pj-label-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #7c6f5b;
    background: #4ade80;
    border: 1px solid #d8d2c4;
    border-radius: 4px;
    padding: 4px 10px;
    margin-bottom: 16px;
  }

  .pj-label-badge span {
    width: 6px;
    height: 6px;
    background: #b5965a;
    border-radius: 50%;
    display: inline-block;
  }

  .pj-title {
    font-family: 'Playfair Display', serif;
    font-size: 34px;
    font-weight: 600;
    color: #1a1814;
    margin: 0 0 8px;
    line-height: 1.2;
  }

  .pj-subtitle {
    font-size: 15px;
    color: #8a8375;
    margin: 0;
    font-weight: 400;
    line-height: 1.6;
  }

  .pj-card {
    width: 100%;
    max-width: 680px;
    background: #ffffff;
    border: 1px solid #e4dfd6;
    border-radius: 12px;
    padding: 40px 44px;
    box-shadow: 0 2px 12px rgba(0,0,0,0.05), 0 1px 3px rgba(0,0,0,0.04);
  }

  .pj-section-label {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #b5965a;
    margin: 0 0 22px;
    padding-bottom: 12px;
    border-bottom: 1px solid #ede9e0;
  }

  .pj-grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
    margin-bottom: 24px;
  }

  .pj-grid-2-alt {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
    margin-bottom: 28px;
  }

  .pj-field {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 0;
  }

  .pj-field-full {
    margin-bottom: 24px;
  }

  .pj-field label {
    font-size: 14px;
    font-weight: 600;
    color: #4a453d;
    letter-spacing: 0.01em;
  }

  .pj-field label .pj-required {
    color: #c0845a;
    margin-left: 2px;
  }

  .pj-field input,
  .pj-field select {
    height: 48px;
    padding: 0 16px;
    border: 1.5px solid #ddd8d0;
    border-radius: 8px;
    font-family: 'DM Sans', sans-serif;
    font-size: 15px;
    color: #1a1814;
    background: #fafaf8;
    transition: border-color 0.18s, box-shadow 0.18s, background 0.18s;
    outline: none;
    -webkit-appearance: none;
    appearance: none;
    width: 100%;
    box-sizing: border-box;
  }

  .pj-field select {
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%238a8375' stroke-width='1.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 14px center;
    padding-right: 36px;
  }

  .pj-field textarea {
    padding: 14px 16px;
    border: 1.5px solid #ddd8d0;
    border-radius: 8px;
    font-family: 'DM Sans', sans-serif;
    font-size: 15px;
    color: #1a1814;
    background: #fafaf8;
    resize: vertical;
    min-height: 130px;
    transition: border-color 0.18s, box-shadow 0.18s, background 0.18s;
    outline: none;
    line-height: 1.65;
    width: 100%;
    box-sizing: border-box;
  }

  .pj-field input:focus,
  .pj-field select:focus,
  .pj-field textarea:focus {
    border-color: #4ade80;
    background: #ffffff;
    box-shadow: 0 0 0 3px rgba(181, 150, 90, 0.12);
  }

  .pj-field input::placeholder,
  .pj-field textarea::placeholder {
    color: #c2bdb5;
  }

  .pj-divider {
    height: 1px;
    background: #ede9e0;
    margin: 28px 0;
  }

  .pj-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 8px;
  }

  .pj-footer-hint {
    font-size: 13.5px;
    color: #a8a096;
  }

  .pj-btn-submit {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 50px;
    padding: 0 32px;
    background: #1a1814;
    color: #f5f4f0;
    border: none;
    border-radius: 8px;
    font-family: 'DM Sans', sans-serif;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.03em;
    cursor: pointer;
    transition: background 0.18s, transform 0.12s, box-shadow 0.18s;
    box-shadow: 0 2px 6px rgba(0,0,0,0.18);
  }

  .pj-btn-submit:hover {
    background: #2e2b24;
    box-shadow: 0 4px 14px rgba(0,0,0,0.22);
    transform: translateY(-1px);
  }

  .pj-btn-submit:active {
    transform: translateY(0);
  }

  .pj-btn-submit svg {
    opacity: 0.8;
  }

  .pj-spinner-wrap {
    display: flex;
    align-items: center;
    justify-content: flex-end;
  }

  .pj-error-wrap {
    width: 100%;
    max-width: 680px;
    margin-bottom: 16px;
  }

  @media (max-width: 600px) {
    .pj-card {
      padding: 28px 20px;
    }
    .pj-grid-2,
    .pj-grid-2-alt {
      grid-template-columns: 1fr;
    }
    .pj-title {
      font-size: 28px;
    }
    .pj-footer {
      flex-direction: column;
      align-items: flex-start;
      gap: 16px;
    }
    .pj-btn-submit {
      width: 100%;
      justify-content: center;
    }
  }
`;

export function JobForm({ form, setForm, onSubmit, loading, title }) {
  const update = (key, value) => setForm({ ...form, [key]: value });

  return (
    <>
      <style>{styles}</style>
      <div className="pj-header">
        <div className="pj-label-badge">
          <span />
          Employer Portal
        </div>
        <h1 className="pj-title">{title}</h1>
        <p className="pj-subtitle">
          Fill in the details below to publish your listing and reach qualified
          candidates.
        </p>
      </div>

      <div className="pj-card">
        <form onSubmit={onSubmit}>
          {/* Role Info */}
          <p className="pj-section-label">Role Information</p>
          <div className="pj-grid-2">
            <div className="pj-field">
              <label>
                Job Title <span className="pj-required">*</span>
              </label>
              <input
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
                placeholder="e.g. Senior Product Designer"
                required
              />
            </div>
            <div className="pj-field">
              <label>
                Company <span className="pj-required">*</span>
              </label>
              <input
                value={form.company}
                onChange={(e) => update("company", e.target.value)}
                placeholder="e.g. Acme Inc."
                required
              />
            </div>
          </div>

          <div className="pj-grid-2">
            <div className="pj-field">
              <label>
                Location <span className="pj-required">*</span>
              </label>
              <input
                value={form.location}
                onChange={(e) => update("location", e.target.value)}
                placeholder="e.g. Remote / Lagos"
                required
              />
            </div>
            <div className="pj-field">
              <label>Employment Type</label>
              <select
                value={form.type}
                onChange={(e) => update("type", e.target.value)}
              >
                <option value="FULL_TIME">Full Time</option>
                <option value="PART_TIME">Part Time</option>
                <option value="CONTRACT">Contract</option>
              </select>
            </div>
          </div>

          <div className="pj-grid-2-alt">
            <div className="pj-field">
              <label>Salary / Range</label>
              <input
                value={form.salary || ""}
                onChange={(e) => update("salary", e.target.value)}
                placeholder="e.g. $80,000 – $100,000"
              />
            </div>
          </div>

          <div className="pj-divider" />

          {/* Details */}
          <p className="pj-section-label">Job Details</p>
          <div className="pj-field pj-field-full">
            <label>
              Description <span className="pj-required">*</span>
            </label>
            <textarea
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Describe the role, responsibilities, team culture, and what success looks like…"
              required
            />
          </div>
          <div className="pj-field pj-field-full">
            <label>
              Requirements <span className="pj-required">*</span>
            </label>
            <textarea
              value={form.requirements}
              onChange={(e) => update("requirements", e.target.value)}
              placeholder="List key qualifications, skills, and experience required for this role…"
              required
            />
          </div>

          <div className="pj-divider" />

          <div className="pj-footer">
            <span className="pj-footer-hint">
              Fields marked <span style={{ color: "#c0845a" }}>*</span> are
              required
            </span>
            {loading ? (
              <div className="pj-spinner-wrap">
                <Spinner message="Saving…" />
              </div>
            ) : (
              <button className="pj-btn-submit" type="submit">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 15 15"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M7.5 1v13M1 7.5h13"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
                Publish Job
              </button>
            )}
          </div>
        </form>
      </div>
    </>
  );
}

export default function PostJob() {
  const [form, setForm] = useState(emptyJobForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api.post("/jobs", form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create job");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pj-page">
      {error && (
        <div className="pj-error-wrap">
          <ErrorAlert message={error} />
        </div>
      )}
      <JobForm
        form={form}
        setForm={setForm}
        onSubmit={handleSubmit}
        loading={loading}
        title="Post a New Job"
      />
    </div>
  );
}
