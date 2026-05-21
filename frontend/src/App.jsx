/*
  Defines all frontend routes for the SME Job Portal.
*/
import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Jobs from "./pages/Jobs.jsx";
import JobDetail from "./pages/JobDetail.jsx";
import PostJob from "./pages/PostJob.jsx";
import EditJob from "./pages/EditJob.jsx";
import EmployerDashboard from "./pages/EmployerDashboard.jsx";
import JobApplicants from "./pages/JobApplicants.jsx";
import JobSeekerProfile from "./pages/JobSeekerProfile.jsx";

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/post-job"
            element={
              <ProtectedRoute role="EMPLOYER">
                <PostJob />
              </ProtectedRoute>
            }
          />
          <Route
            path="/edit-job/:id"
            element={
              <ProtectedRoute role="EMPLOYER">
                <EditJob />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute role="EMPLOYER">
                <EmployerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/applicants/:jobId"
            element={
              <ProtectedRoute role="EMPLOYER">
                <JobApplicants />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute role="JOBSEEKER">
                <JobSeekerProfile />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </>
  );
}
