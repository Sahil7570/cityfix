import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  MapPin,
  Bell,
  LogOut,
  User,
  Plus,
  ShieldCheck,
  Briefcase,
  Menu,
  X,
  Building2,
  FileText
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

  const roleLabels = {
    citizen: 'Citizen',
    committee: 'Municipal Officer',
    worker: 'Field Technician'
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg bg-slate-900 flex items-center justify-center text-white shadow-xs group-hover:bg-slate-800 transition">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1">
                <span className="font-bold text-lg text-slate-900 tracking-tight">City<span className="text-sky-600">Fix</span></span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium -mt-1 hidden sm:block">Civic Issue & Maintenance</p>
            </div>
          </Link>

          {/* Desktop Nav Navigation */}
          <nav className="hidden md:flex items-center gap-1 font-medium text-xs text-slate-600">
            <Link
              to="/"
              className={`px-3 py-2 rounded-md transition ${
                isActive('/') ? 'bg-slate-100 text-slate-900 font-semibold' : 'hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Home
            </Link>
            <Link
              to="/map"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-md transition ${
                isActive('/map') ? 'bg-slate-100 text-slate-900 font-semibold' : 'hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 text-slate-500" />
              <span>Live City Map</span>
            </Link>

            {user?.role === 'citizen' && (
              <>
                <Link
                  to="/citizen-dashboard"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-md transition ${
                    isActive('/citizen-dashboard') ? 'bg-slate-100 text-slate-900 font-semibold' : 'hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 text-slate-500" />
                  <span>My Reports</span>
                </Link>
                <Link
                  to="/report"
                  className="ml-2 flex items-center gap-1.5 px-3.5 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-medium text-xs transition shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Report an Issue</span>
                </Link>
              </>
            )}

            {user?.role === 'committee' && (
              <Link
                to="/committee-dashboard"
                className={`flex items-center gap-1.5 px-3 py-2 rounded-md transition ${
                  isActive('/committee-dashboard') ? 'bg-slate-100 text-slate-900 font-semibold' : 'hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-sky-600" />
                <span>Municipal Console</span>
              </Link>
            )}

            {user?.role === 'worker' && (
              <Link
                to="/worker-dashboard"
                className={`flex items-center gap-1.5 px-3 py-2 rounded-md transition ${
                  isActive('/worker-dashboard') ? 'bg-slate-100 text-slate-900 font-semibold' : 'hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5 text-indigo-600" />
                <span>Task Queue</span>
              </Link>
            )}
          </nav>

          {/* User Status / Auth Actions */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <Link
                  to="/notifications"
                  className="relative p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
                  title="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-sky-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </Link>

                <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
                  <div className="text-right">
                    <p className="text-xs font-semibold text-slate-900 leading-tight">{user.name}</p>
                    <span className="text-[10px] font-medium text-slate-500">
                      {roleLabels[user.role] || user.role}
                    </span>
                  </div>

                  <button
                    onClick={handleLogout}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition"
                    title="Sign Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 text-xs font-medium bg-slate-900 hover:bg-slate-800 text-white rounded-lg shadow-xs transition"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu trigger */}
          <div className="flex md:hidden items-center gap-1.5">
            {user && (
              <Link to="/notifications" className="relative p-2 text-slate-600">
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-sky-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Link>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-700 hover:text-slate-900 rounded-lg"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-2 shadow-lg">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 px-3 rounded-md text-slate-800 font-medium text-sm hover:bg-slate-50"
          >
            Home
          </Link>
          <Link
            to="/map"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 px-3 rounded-md text-slate-800 font-medium text-sm hover:bg-slate-50"
          >
            Live City Map
          </Link>

          {user?.role === 'citizen' && (
            <>
              <Link
                to="/citizen-dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 rounded-md text-slate-800 font-medium text-sm hover:bg-slate-50"
              >
                My Reports
              </Link>
              <Link
                to="/report"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2.5 px-3 text-center bg-sky-600 text-white rounded-lg font-medium text-xs mt-1"
              >
                + Report an Issue
              </Link>
            </>
          )}

          {user?.role === 'committee' && (
            <Link
              to="/committee-dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 px-3 rounded-md text-slate-800 font-medium text-sm hover:bg-slate-50"
            >
              Municipal Console
            </Link>
          )}

          {user?.role === 'worker' && (
            <Link
              to="/worker-dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 px-3 rounded-md text-slate-800 font-medium text-sm hover:bg-slate-50"
            >
              Task Queue
            </Link>
          )}

          {user ? (
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between px-3">
              <div>
                <p className="text-xs font-semibold text-slate-900">{user.name}</p>
                <p className="text-[11px] text-slate-500">{roleLabels[user.role] || user.role}</p>
              </div>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="py-1.5 px-3 text-red-600 hover:bg-red-50 rounded-md font-medium text-xs"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 border border-slate-300 rounded-lg text-slate-800 font-medium text-xs"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 bg-slate-900 text-white rounded-lg font-medium text-xs"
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
