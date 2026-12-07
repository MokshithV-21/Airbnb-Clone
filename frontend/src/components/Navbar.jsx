
import { Link, useNavigate } from 'react-router-dom';
import { Compass, UserCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b">
      <div className="max-w-7xl mx-auto px-5 h-20 flex items-center justify-between">

        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 text-brand font-extrabold text-2xl"
        >
          <Compass />
          wanderlust
        </Link>

        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-semibold">

          <Link to="/" className="hover:text-brand">
            Explore stays
          </Link>

          {/* My Trips - Only for Guests */}
          {user?.role === 'guest' && (
            <Link to="/bookings" className="hover:text-brand">
              My trips
            </Link>
          )}

          {/* Host Dashboard - Only for Hosts */}
          {user?.role === 'host' && (
            <Link to="/host" className="hover:text-brand">
              Host dashboard
            </Link>
          )}

        </nav>

        {/* User Actions */}
        <div className="flex items-center gap-3">

          {user ? (
            <>
              <span className="hidden sm:block text-sm">
                Hi, {user.name}
              </span>

              <button
                onClick={() => {
                  logout();
                  nav('/');
                }}
                className="border rounded-full px-4 py-2 text-sm hover:shadow"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-semibold">
                Log in
              </Link>

              <Link
                to="/signup"
                className="bg-brand text-white rounded-full px-4 py-2 text-sm font-semibold"
              >
                Sign up
              </Link>
            </>
          )}

          <button
            onClick={() => nav(user?.role === 'host' ? '/host' : '/signup')}
            title="Become a host"
            className="rounded-full border p-2 hover:shadow"
          >
            <UserCircle size={20} />
          </button>

        </div>
      </div>
    </header>
  );
}
