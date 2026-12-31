import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './App.css';
import ProtectedRoute from './routes/ProtectedRoute';
import GuestRoute from './routes/GuestRoute';
import { AuthProvider } from './context/AuthContext';
import PublicLayout from './layouts/PublicLayout';
import AuthLayout from './layouts/AuthLayout';

// Existing components & pages
import Dashboard from './components/Dashboard';
import CoordinatorRegister from './components/CoordinatorRegister';
import EventRegister from './components/EventRegister';
import EventDetails from './components/EventDetails';
import Login from './Pages/Login';
import Home from './Pages/Home';

// Public pages
import PublicHome from './Pages/public/PublicHome';
import ExploreEvents from './Pages/public/ExploreEvents';
import ExploreFests from './Pages/public/ExploreFests';
import PublicFestDetails from './Pages/public/PublicFestDetails';
import ExploreColleges from './Pages/public/ExploreColleges';
import PublicEventDetails from './Pages/public/PublicEventDetails';
import CollegeProfile from './Pages/public/CollegeProfile';
import RegisterCollege from './Pages/public/RegisterCollege';

// Auth pages
import StudentRegistration from './Pages/auth/StudentRegistration';
import ForgotPassword from './Pages/auth/ForgotPassword';
import ResetPassword from './Pages/auth/ResetPassword';
import EmailVerification from './Pages/auth/EmailVerification';
import SetPassword from './Pages/auth/SetPassword';

// Student pages
import StudentDashboard from './Pages/student/StudentDashboard';
import MyRegistrations from './Pages/student/MyRegistrations';
import MyProfile from './Pages/student/MyProfile';
import AcceptInvitation from './Pages/student/AcceptInvitation';
import TeamManage from './Pages/student/TeamManage';

// Coordinator pages
import CoordinatorDashboard from './Pages/coordinator/CoordinatorDashboard';
import MyEvents from './Pages/coordinator/MyEvents';
import CreateEvent from './Pages/coordinator/CreateEvent';
import EditEvent from './Pages/coordinator/EditEvent';
import EventRegistrations from './Pages/coordinator/EventRegistrations';
import RegistrationDetails from './Pages/coordinator/RegistrationDetails';

// College Admin pages
import CollegeAdminDashboard from './Pages/college-admin/CollegeAdminDashboard';
import CollegeProfileManage from './Pages/college-admin/CollegeProfileManage';
import Fests from './Pages/college-admin/Fests';
import Coordinators from './Pages/college-admin/Coordinators';
import CoordinatorAssignments from './Pages/college-admin/CoordinatorAssignments';
import CollegeEvents from './Pages/college-admin/CollegeEvents';

// Platform Admin pages
import PlatformAdminDashboard from './Pages/platform-admin/PlatformAdminDashboard';
import CollegeApplications from './Pages/platform-admin/CollegeApplications';
import ApplicationDetails from './Pages/platform-admin/ApplicationDetails';
import Colleges from './Pages/platform-admin/Colleges';
import AccountProfile from './Pages/AccountProfile';

export default function App() {
  return (
    <AuthProvider>
      <div>
        <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route element={<PublicLayout />}>
            <Route path='/' element={<PublicHome />} />
            <Route path='/explore' element={<ExploreEvents />} />
            <Route path='/events' element={<ExploreEvents />} />
            <Route path='/events/:id' element={<PublicEventDetails />} />
            <Route path='/fests' element={<ExploreFests />} />
            <Route path='/fests/:id' element={<PublicFestDetails />} />
            <Route path='/colleges' element={<ExploreColleges />} />
            <Route path='/colleges/:id' element={<CollegeProfile />} />
            <Route path='/register-college' element={<RegisterCollege />} />
          </Route>

          {/* Auth */}
          <Route element={<AuthLayout />}>
            <Route
              path='/login'
              element={
                <GuestRoute>
                  <Login />
                </GuestRoute>
              }
            />
            <Route
              path='/register'
              element={
                <GuestRoute>
                  <StudentRegistration />
                </GuestRoute>
              }
            />
            <Route path='/forgot-password' element={<ForgotPassword />} />
            <Route path='/reset-password/:token' element={<ResetPassword />} />
            <Route path='/verify-email/:token' element={<EmailVerification />} />
            <Route path='/set-password/:token' element={<SetPassword />} />
          </Route>

          {/* Student */}
          <Route
            path='/student/dashboard'
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path='/student/registrations'
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <MyRegistrations />
              </ProtectedRoute>
            }
          />
          <Route
            path='/student/profile'
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <MyProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path='/teams/invitations/:token'
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <AcceptInvitation />
              </ProtectedRoute>
            }
          />
          <Route
            path='/student/teams/:id'
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <TeamManage />
              </ProtectedRoute>
            }
          />

          {/* Coordinator */}
          <Route
            path='/coordinator/dashboard'
            element={
              <ProtectedRoute allowedRoles={['coordinator']}>
                <CoordinatorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path='/coordinator/events'
            element={
              <ProtectedRoute allowedRoles={['coordinator']}>
                <MyEvents />
              </ProtectedRoute>
            }
          />
          <Route
            path='/coordinator/events/create'
            element={
              <ProtectedRoute allowedRoles={['coordinator']}>
                <CreateEvent />
              </ProtectedRoute>
            }
          />
          <Route
            path='/coordinator/events/:id/edit'
            element={
              <ProtectedRoute allowedRoles={['coordinator']}>
                <EditEvent />
              </ProtectedRoute>
            }
          />
          <Route
            path='/coordinator/events/:id/registrations'
            element={
              <ProtectedRoute allowedRoles={['coordinator', 'collegeAdmin']}>
                <EventRegistrations />
              </ProtectedRoute>
            }
          />
          <Route
            path='/coordinator/registrations/:id'
            element={
              <ProtectedRoute allowedRoles={['coordinator', 'collegeAdmin']}>
                <RegistrationDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path='/coordinator/profile'
            element={
              <ProtectedRoute allowedRoles={['coordinator']}>
                <AccountProfile />
              </ProtectedRoute>
            }
          />

          {/* College Admin */}
          <Route
            path='/college-admin/dashboard'
            element={
              <ProtectedRoute allowedRoles={['collegeAdmin']}>
                <CollegeAdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path='/college-admin/profile'
            element={
              <ProtectedRoute allowedRoles={['collegeAdmin']}>
                <CollegeProfileManage />
              </ProtectedRoute>
            }
          />
          <Route
            path='/college-admin/fests'
            element={
              <ProtectedRoute allowedRoles={['collegeAdmin']}>
                <Fests />
              </ProtectedRoute>
            }
          />
          <Route
            path='/college-admin/coordinators'
            element={
              <ProtectedRoute allowedRoles={['collegeAdmin']}>
                <Coordinators />
              </ProtectedRoute>
            }
          />
          <Route
            path='/college-admin/assignments'
            element={
              <ProtectedRoute allowedRoles={['collegeAdmin']}>
                <CoordinatorAssignments />
              </ProtectedRoute>
            }
          />
          <Route
            path='/college-admin/events'
            element={
              <ProtectedRoute allowedRoles={['collegeAdmin']}>
                <CollegeEvents />
              </ProtectedRoute>
            }
          />
          <Route
            path='/college-admin/my-profile'
            element={
              <ProtectedRoute allowedRoles={['collegeAdmin']}>
                <AccountProfile />
              </ProtectedRoute>
            }
          />

          {/* Platform Admin */}
          <Route
            path='/platform-admin/dashboard'
            element={
              <ProtectedRoute allowedRoles={['platformAdmin']}>
                <PlatformAdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path='/platform-admin/applications'
            element={
              <ProtectedRoute allowedRoles={['platformAdmin']}>
                <CollegeApplications />
              </ProtectedRoute>
            }
          />
          <Route
            path='/platform-admin/applications/:id'
            element={
              <ProtectedRoute allowedRoles={['platformAdmin']}>
                <ApplicationDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path='/platform-admin/colleges'
            element={
              <ProtectedRoute allowedRoles={['platformAdmin']}>
                <Colleges />
              </ProtectedRoute>
            }
          />
          <Route
            path='/platform-admin/profile'
            element={
              <ProtectedRoute allowedRoles={['platformAdmin']}>
                <AccountProfile />
              </ProtectedRoute>
            }
          />

          {/* Existing legacy routes */}
          <Route path='/dashboard' element={<Dashboard />} />
          <Route path='/coordinator/register' element={<CoordinatorRegister />} />
          <Route path='/home' element={<Home />} />
          <Route path='/add' element={<EventRegister />} />
          <Route path='/coordinator/events/:id' element={<EventDetails />} />
        </Routes>
      </BrowserRouter>
      </div>
    </AuthProvider>
  );
}
