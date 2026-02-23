
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import ExpertisePage from './pages/ExpertisePage';
import ManifestoPage from './pages/ManifestoPage';
import HomePage from './pages/HomePage';
import DiscoveryPage from './pages/DiscoveryPage';
import CourseDetailsPage from './pages/CourseDetailsPage';
import CourseDashboardPage from './pages/CourseDashboardPage';
import ClassroomPage from './pages/ClassroomPage';
import CoursesPage from './pages/CoursesPage';
import MyCoursesPage from './pages/MyCoursesPage';
import CourseManagePage from './pages/CourseManagePage';
import CommunityPage from './pages/CommunityPage';
import CreatePostPage from './pages/CreatePostPage';
import CourseInfoPage from './pages/CourseInfoPage';
import CourseCurriculumPage from './pages/CourseCurriculumPage';
import LessonEditorPage from './pages/LessonEditorPage';
import CourseLogisticsPage from './pages/CourseLogisticsPage';
import CourseReviewPage from './pages/CourseReviewPage';
import MessagesPage from './pages/MessagesPage';
import SwapsPage from './pages/SwapsPage';
import CalendarPage from './pages/CalendarPage';
import ProfilePage from './pages/ProfilePage';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import ErrorBoundary from './components/ErrorBoundary';

const AppContent: React.FC = () => {
  const { isAuthenticated, logout } = useAuth();

  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/login"
        element={
          isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />
        }
      />
      <Route
        path="/signup"
        element={<SignUpPage />}
      />

      {/* Onboarding Flow (Accessible generally for new users, but we might want to protect it partially. The requirement implies these are part of onboarding) */}
      {/* Assuming onboarding is done after signup but before full access, we might check auth but allow onboarding access. For now, we will treat them as protected but perhaps specialized or public. 
          Actually, the plan says Users -> Onboarding. So user must be logged in to onboard. 
          Currently current app logic: isAuthenticated checks if we should redirect to /.
      */}
      <Route
        path="/onboarding/expertise"
        element={
          <ExpertisePage /> // We will check inside if we need token, but usually we need token to post.
        }
      />
      <Route
        path="/onboarding/manifesto"
        element={
          <ErrorBoundary>
            <ManifestoPage />
          </ErrorBoundary>
        }
      />

      {/* Protected Routes Wrapper */}
      <Route
        path="/*"
        element={
          isAuthenticated ? (
            <Layout onLogout={logout}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/discovery" element={<DiscoveryPage />} />
                <Route path="/course/:id" element={<CourseDetailsPage />} />
                <Route path="/course-dashboard/:id" element={<CourseDashboardPage />} />
                <Route path="/classroom/:id" element={<ClassroomPage />} />
                <Route path="/courses" element={<CoursesPage />} />
                <Route path="/my-courses" element={<MyCoursesPage />} />
                <Route path="/course-manage/:courseId" element={<CourseManagePage />} />
                <Route path="/community" element={<CommunityPage />} />
                <Route path="/community/create-post" element={<CreatePostPage />} />
                <Route path="/create-course/info" element={<CourseInfoPage />} />
                <Route path="/create-course/curriculum" element={<CourseCurriculumPage />} />
                <Route path="/create-course/editor" element={<LessonEditorPage />} />
                <Route path="/create-course/logistics" element={<CourseLogisticsPage />} />
                <Route path="/create-course/review" element={<CourseReviewPage />} />
                <Route path="/messages" element={<MessagesPage />} />
                <Route path="/swaps" element={<SwapsPage />} />
                <Route path="/calendar" element={<CalendarPage />} />
                <Route path="/profile" element={<ProfilePage onLogout={logout} />} />
                <Route path="/profile/:userId" element={<ProfilePage onLogout={logout} />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <SocketProvider>
        <HashRouter>
          <AppContent />
        </HashRouter>
      </SocketProvider>
    </AuthProvider>
  );
};

export default App;
