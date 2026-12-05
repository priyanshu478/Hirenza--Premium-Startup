import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import SiteLayout from './components/shared/SiteLayout.jsx'
import Login from './components/auth/Login.jsx'
import Signup from './components/auth/Signup.jsx'
import Home from './components/Home.jsx'
import HowItWorks from './components/HowItWorks.jsx'
import Jobs from './components/Jobs.jsx'
import Browse from './components/Browse.jsx'
import Profile from './components/Profile.jsx'
import CandidateProfile from './components/CandidateProfile.jsx'
import Applications from './components/Applications.jsx'
import JobDescription from './components/JobDescription.jsx'
import Companies from './components/admin/Companies.jsx'
import CompanyCreate from './components/admin/CompanyCreate.jsx'
import CompanySetup from './components/admin/CompanySetup.jsx'
import AdminJobs from './components/admin/AdminJobs.jsx'
import PostJob from './components/admin/PostJob.jsx'
import Applicants from './components/admin/Applicants.jsx'
import ProtectedRoute from './components/admin/ProtectedRoute.jsx'

const router = createBrowserRouter([
  {
    path: '/',
    element: <SiteLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'how-it-works', element: <HowItWorks /> },
      { path: 'login', element: <Login /> },
      { path: 'signup', element: <Signup /> },
      { path: 'jobs', element: <Jobs /> },
      { path: 'browse', element: <Browse /> },
      { path: 'description/:id', element: <JobDescription /> },
      {
        element: <ProtectedRoute studentOnly />,
        children: [
          { path: 'profile', element: <Profile /> },
          { path: 'candidate-profile', element: <CandidateProfile /> },
          { path: 'applications', element: <Applications /> },
        ],
      },
      {
        element: <ProtectedRoute recruiterOnly />,
        children: [
          { path: 'admin/companies', element: <Companies /> },
          { path: 'admin/companies/create', element: <CompanyCreate /> },
          { path: 'admin/companies/:id', element: <CompanySetup /> },
          { path: 'admin/jobs', element: <AdminJobs /> },
          { path: 'admin/jobs/create', element: <PostJob /> },
          { path: 'admin/jobs/:id/applicants', element: <Applicants /> },
        ],
      },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
