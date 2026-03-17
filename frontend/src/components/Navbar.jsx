import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HiOutlineMenu, HiOutlineX, HiOutlineUser, HiOutlineLogout, HiOutlineHeart, HiOutlineClipboardList, HiOutlineHome } from 'react-icons/hi';
import { MdDashboard, MdHotel } from 'react-icons/md';

const Navbar = () => {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
    setProfileOpen(false);
  };

  const getDashboardLink = () => {
    if (user?.role === 'admin') return '/admin';
    if (user?.role === 'host') return '/host';
    return '/bookings';
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 text-xl font-bold">
            <MdHotel className="text-2xl text-primary" />
            <span className="bg-gradient-to-r from-primary to-primary-light bg-clip-text text-transparent">StayEase</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-slate-300 hover:text-primary transition-colors flex items-center gap-1">
              <HiOutlineHome /> Home
            </Link>
            <Link to="/hotels" className="text-slate-300 hover:text-primary transition-colors flex items-center gap-1">
              <MdHotel /> Hotels
            </Link>

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg glass-light hover:border-primary/30 transition-all"
                >
                  <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-white text-sm font-semibold">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-slate-200 text-sm">{user.name}</span>
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-lg glass shadow-xl py-1 border border-slate-700 overflow-hidden">
                    <div className="px-4 py-2 border-b border-slate-700">
                      <p className="text-sm text-slate-200 font-medium">{user.name}</p>
                      <p className="text-xs text-slate-400">{user.email}</p>
                      <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full gradient-primary text-white uppercase tracking-wider">{user.role}</span>
                    </div>

                    <Link to="/profile" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700/50 transition-colors">
                      <HiOutlineUser /> Profile
                    </Link>
                    <Link to={getDashboardLink()} onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700/50 transition-colors">
                      <MdDashboard /> Dashboard
                    </Link>
                    {user.role === 'guest' && (
                      <>
                        <Link to="/bookings" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700/50 transition-colors">
                          <HiOutlineClipboardList /> My Bookings
                        </Link>
                        <Link to="/favorites" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700/50 transition-colors">
                          <HiOutlineHeart /> Favorites
                        </Link>
                      </>
                    )}
                    <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-slate-700/50 transition-colors">
                      <HiOutlineLogout /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-slate-300 hover:text-primary transition-colors text-sm">Sign In</Link>
                <Link to="/register" className="px-4 py-1.5 rounded-lg gradient-primary text-white text-sm font-medium hover:opacity-90 transition-opacity">Register</Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden text-slate-300 text-2xl">
            {mobileOpen ? <HiOutlineX /> : <HiOutlineMenu />}
          </button>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <div className="md:hidden pb-4 border-t border-slate-700 mt-2 pt-4 space-y-2">
            <Link to="/" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-700/50">Home</Link>
            <Link to="/hotels" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-700/50">Hotels</Link>
            {user ? (
              <>
                <Link to="/profile" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-700/50">Profile</Link>
                <Link to={getDashboardLink()} onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-700/50">Dashboard</Link>
                <button onClick={() => { handleLogout(); setMobileOpen(false); }} className="w-full text-left px-3 py-2 rounded-lg text-red-400 hover:bg-slate-700/50">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-700/50">Sign In</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg gradient-primary text-white text-center">Register</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
