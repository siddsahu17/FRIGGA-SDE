// Root component: decides which page to show for each address.
import { Route, Routes } from 'react-router';
import ErrorMessage from './components/ErrorMessage.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Spinner from './components/Spinner.jsx';
import { useAuth } from './context/AuthContext.jsx';
import ApplicationsPage from './pages/ApplicationsPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';

/** Renders the navigation bar and the current page. */
export default function App() {
  const { isLoading, restoreError } = useAuth();

  // Wait for the saved session, or a refresh would briefly show the login page.
  if (isLoading) return <Spinner />;

  if (restoreError) {
    return (
      <main className="page">
        <ErrorMessage message={restoreError.message} onRetry={() => window.location.reload()} />
      </main>
    );
  }

  return (
    <>
      <Navbar />
      <main className="page">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/applications" element={<ApplicationsPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  );
}
