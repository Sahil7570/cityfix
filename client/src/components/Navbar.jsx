import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  MapPin,
  Bell,
  LogOut,
  User,
  PlusCircle,
  ShieldCheck,
  Briefcase,
  Menu,
  X,
  Building2,
  Sparkles
} from 'lucide-react';

export default function Navbar() {
  const { user, logout, unreadCount } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/80 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 font-black text-2xl text-slate-900 tracking-tight group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-emerald-600 flex items-center justify-center text-slate-950 shadow-md shadow-emerald-500/25 group-hover:scale-105 transition-transform duration-200">
              <Building2 className="w-5 h-5 text-slate-950 stroke-[2.5]" />
            </div>
            <span className="font-extrabold text-slate-900">City<span className="text-emerald-600">Fix</span></span>
          </Link>

          {/* Desktop Nav Navigation */}
          <nav className="hidden md:flex items-center gap-7 font-bold text-xs tracking-wide uppercase">
            <Link
              to="/"
              className={`transition-all duration-200 hover:text-emerald-600 ${
                isActive('/') ? 'text-emerald-600 font-extrabold border-b-2 border-emerald-500 pb-0.5' : 'text-slate-600'
              }`}
            >
              Home
            </Link>
            <Link
              to="/map"
              className={`flex items-center gap-1.5 transition-all duration-200 hover:text-emerald-600 ${
                isActive('/map') ? 'text-emerald-600 font-extrabold border-b-2 border-emerald-500 pb-0.5' : 'text-slate-600'
              }`}
            >
              <MapPin className="w-4 h-4 text-emerald-500" />
              Live City Map
            </Link>

            {user?.role === 'citizen' && (
              <>
                <Link
                  to="/citizen-dashboard"
                  className={`transition-all duration-200 hover:text-emerald-600 ${
                    isActive('/citizen-dashboard') ? 'text-emerald-600 font-extrabold border-b-2 border-emerald-500 pb-0.5' : 'text-slate-600'
                  }`}
                >
                  My Complaints
                </Link>
                <Link
                  to="/report"
                  className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-extrabold transition-all duration-200 shadow-md shadow-emerald-600/20 hover:shadow-emerald-600/30 hover:-translate-y-0.5"
                >
                  <PlusCircle className="w-4 h-4 stroke-[2.5]" />
                  <span>Report Issue</span>
                </Link>
              </>
            )}

            {user?.role === 'committee' && (
              <Link
                to="/committee-dashboard"
                className={`flex items-center gap-1.5 transition-all duration-200 hover:text-emerald-600 ${
                  isActive('/committee-dashboard') ? 'text-emerald-600 font-extrabold border-b-2 border-emerald-500 pb-0.5' : 'text-slate-600'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Municipal Dashboard
              </Link>
            )}

            {user?.role === 'worker' && (
              <Link
                to="/worker-dashboard"
                className={`flex items-center gap-1.5 transition-all duration-200 hover:text-blue-600 ${
                  isActive('/worker-dashboard') ? 'text-blue-600 font-extrabold border-b-2 border-blue-500 pb-0.5' : 'text-slate-600'
                }`}
              >
                <Briefcase className="w-4 h-4 text-blue-600" />
                Worker Portal
              </Link>
            )}
          </nav>

          {/* User Status / Auth Actions */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <>
                <Link
                  to="/notifications"
                  className="relative p-2 rounded-xl text-slate-600 hover:text-emerald-600 hover:bg-slate-100/80 transition"
                  title="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </Link>

                <div className="flex items-center gap-3 pl-3 border-l border-slate-200/80">
                  <div className="text-right">
                    <p className="text-xs font-extrabold text-slate-900 line-clamp-1">{user.name}</p>
                    <span className="inline-block px-2 py-0.5 text-[9px] font-black tracking-widest uppercase rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/60">
                      {user.role}
                    </span>
                  </div>

                  <button
                    onClick={handleLogout}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                    title="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="px-4 py-2 text-xs font-extrabold text-slate-700 hover:text-emerald-600 uppercase tracking-wider transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2.5 text-xs font-black bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl uppercase tracking-wider shadow-md shadow-emerald-600/20 hover:shadow-emerald-600/30 transition hover:-translate-y-0.5"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu trigger */}
          <div className="flex md:hidden items-center gap-2">
            {user && (
              <Link to="/notifications" className="relative p-2 text-slate-600">
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Link>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-700 hover:text-slate-900 rounded-xl"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 bg-white/95 backdrop-blur-xl px-4 pt-3 pb-5 space-y-3 shadow-xl">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-slate-800 font-extrabold text-sm hover:text-emerald-600"
          >
            Home
          </Link>
          <Link
            to="/map"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-slate-800 font-extrabold text-sm hover:text-emerald-600"
          >
            Live City Map
          </Link>

          {user?.role === 'citizen' && (
            <>
              <Link
                to="/citizen-dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-slate-800 font-extrabold text-sm hover:text-emerald-600"
              >
                My Complaints
              </Link>
              <Link
                to="/report"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2.5 text-center bg-emerald-600 text-white rounded-xl font-black text-xs uppercase"
              >
                + Report Issue
              </Link>
            </>
          )}

          {user?.role === 'committee' && (
            <Link
              to="/committee-dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-emerald-600 font-extrabold text-sm"
            >
              Municipal Dashboard
            </Link>
          )}

          {user?.role === 'worker' && (
            <Link
              to="/worker-dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-blue-600 font-extrabold text-sm"
            >
              Worker Portal
            </Link>
          )}

          {user ? (
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                handleLogout();
              }}
              className="w-full text-left py-2 text-rose-600 font-extrabold text-xs uppercase"
            >
              Sign Out ({user.name})
            </button>
          ) : (
            <div className="pt-2 flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 border border-slate-300 rounded-xl text-slate-800 font-extrabold text-xs uppercase"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 bg-emerald-600 text-white rounded-xl font-black text-xs uppercase shadow-md"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
