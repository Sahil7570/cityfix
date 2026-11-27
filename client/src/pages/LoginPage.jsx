import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Building2, LogIn, Lock, Mail, AlertCircle, Loader2, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const routeUserByRole = (role) => {
    if (role === 'committee') {
      navigate('/committee-dashboard');
    } else if (role === 'worker') {
      navigate('/worker-dashboard');
    } else {
      navigate('/citizen-dashboard');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const userData = await login(email, password);
      routeUserByRole(userData.role);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Cannot reach the CityFix server. Please check your network or try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleInstantDemoLogin = async () => {
    setError('');
    setSubmitting(true);
    setEmail('admin@cityfix.org');
    setPassword('AdminPass2026!');

    try {
      const userData = await login('admin@cityfix.org', 'AdminPass2026!');
      routeUserByRole(userData.role);
    } catch (err) {
      // Fallback with env-specified password
      try {
        const userData = await login('admin@cityfix.org', 'SahilMeh@#7570450');
        routeUserByRole(userData.role);
      } catch (fallbackErr) {
        setError(
          err.response?.data?.message ||
          'Demo login failed. You can sign in with your registered credentials above.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6 bg-white p-8 sm:p-10 rounded-xl border border-slate-200 shadow-sm">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-lg bg-slate-900 text-white flex items-center justify-center mx-auto shadow-xs">
            <Building2 className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Sign in to CityFix</h1>
          <p className="text-slate-500 text-xs max-w-xs mx-auto">
            Access your civic reporting dashboard, municipal assignments, or worker queue
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-medium flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-transparent transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-transparent transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs uppercase tracking-wider rounded-lg transition shadow-xs flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Sign In</span>
              </>
            )}
          </button>
        </form>

        {/* 1-Click Instant Demo Login button */}
        <div className="pt-2 border-t border-slate-100 space-y-2">
          <button
            type="button"
            disabled={submitting}
            onClick={handleInstantDemoLogin}
            className="w-full py-2.5 px-3 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg transition shadow-xs flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4 text-sky-400" />
            <span>Instant Demo Access (Municipal Officer)</span>
          </button>
          <p className="text-[11px] text-center text-slate-400">
            For live testing and interviews, click for 1-click access or enter your credentials above.
          </p>
        </div>

        <p className="text-center text-xs text-slate-500 pt-1">
          Don't have an account?{' '}
          <Link to="/register" className="font-semibold text-sky-700 hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}
