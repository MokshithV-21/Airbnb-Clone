
import {
  BrowserRouter,
  Routes,
  Route
} from 'react-router-dom';

import Navbar from './components/Navbar';
import Home from './pages/Home';
import Auth from './pages/Auth';
import ListingDetails from './pages/ListingDetails';
import CreateListing from './pages/CreateListing';
import EditListing from './pages/EditListing';

import {
  HostDashboard,
  MyBookings
} from './pages/Dashboard';

import {
  AuthProvider,
  useAuth
} from './context/AuthContext';

function Guard({ children, host = false }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="p-16 text-center">Loading…</p>;
  }

  if (!user) {
    return <Auth mode="login" />;
  }

  if (
    host &&
    user.role !== 'host' &&
    user.role !== 'admin'
  ) {
    return (
      <p className="p-12 text-center">
        Host account required. Sign up as a host to continue.
      </p>
    );
  }

  return children;
}

function Layout() {
  return (
    <>
      <Navbar />

      <Routes>

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/login"
          element={<Auth mode="login" />}
        />

        <Route
          path="/signup"
          element={<Auth mode="signup" />}
        />

        <Route
          path="/listings/:id"
          element={<ListingDetails />}
        />

        <Route
          path="/listings/new"
          element={
            <Guard host>
              <CreateListing />
            </Guard>
          }
        />

        {/* Edit listing route */}

        <Route
          path="/listings/:id/edit"
          element={
            <Guard host>
              <EditListing />
            </Guard>
          }
        />

        <Route
          path="/host"
          element={
            <Guard host>
              <HostDashboard />
            </Guard>
          }
        />

        <Route
          path="/bookings"
          element={
            <Guard>
              <MyBookings />
            </Guard>
          }
        />

        <Route
          path="*"
          element={
            <main className="p-20 text-center">
              Page not found
            </main>
          }
        />

      </Routes>

      {/* Professional Footer */}

      <footer className="bg-dark text-white mt-12">
        <div className="max-w-7xl mx-auto px-5 py-10 text-center space-y-3">

          <h2 className="text-2xl font-bold text-brand">
            wanderlust
          </h2>

          <p className="text-gray-300 text-sm">
            Find your next destination. Create unforgettable memories.
          </p>

          <div className="pt-4 border-t border-gray-600 space-y-2">

            <p className="font-semibold">
              Designed & Developed by Mokshith
            </p>

            <p className="text-gray-300 text-sm">
              Contact: mokshith2109@gmail.com
            </p>

            <p className="text-gray-400 text-xs pt-2">
              © {new Date().getFullYear()} Wanderlust · All rights reserved.
            </p>

          </div>
        </div>
      </footer>

    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    </AuthProvider>
  );
}
