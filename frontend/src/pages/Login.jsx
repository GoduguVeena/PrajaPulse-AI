import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Shield, Mail, ArrowRight, UserCheck, Layers } from 'lucide-react';

export default function Login() {
  const { login } = useApp();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('citizen');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setError('Please provide an email address');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await login(email, role, name);
    } catch (err) {
      setError('Authentication failed. Please verify the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  // Pre-configured developer accounts for quick testing
  const selectQuickAccount = (quickRole) => {
    setRole(quickRole);
    if (quickRole === 'mp') {
      setEmail('shashi.tharoor@sansad.nic.in');
      setName('Dr. Shashi Tharoor');
    } else if (quickRole === 'official') {
      setEmail('collector.nandyal@ap.gov.in');
      setName('Anupama Anjali, IAS');
    } else {
      setEmail('ramesh.kumar@gmail.com');
      setName('Ramesh Kumar');
    }
  };

  return (
    <div className="min-h-screen bg-[#070b15] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950/40 via-[#070b15] to-[#04060b] flex flex-col justify-center py-12 sm:px-6 lg:px-8 px-4">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        {/* Animated Brand Logo */}
        <div className="inline-flex items-center justify-center bg-gradient-to-tr from-violet-600 to-indigo-600 p-3.5 rounded-2xl shadow-xl shadow-indigo-500/25 mb-5 transform transition-transform hover:scale-105">
          <Layers className="h-8 w-8 text-white" />
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          PrajaPulse <span className="text-indigo-400">AI</span>
        </h2>
        <p className="mt-2 text-sm text-slate-500 font-medium">
          Constituency Intelligence & Decision Support Platform
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="glass-panel py-8 px-6 sm:px-10 rounded-2xl shadow-2xl border border-slate-800">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Quick Demo Accs */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 text-center">
                Select Persona for Demo
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => selectQuickAccount('citizen')}
                  className={`py-2 px-1 rounded-xl text-xs font-semibold border transition-all ${
                    role === 'citizen'
                      ? 'bg-indigo-600/10 text-indigo-400 border-indigo-500'
                      : 'bg-slate-900/40 text-slate-400 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  Citizen
                </button>
                <button
                  type="button"
                  onClick={() => selectQuickAccount('official')}
                  className={`py-2 px-1 rounded-xl text-xs font-semibold border transition-all ${
                    role === 'official'
                      ? 'bg-emerald-600/10 text-emerald-400 border-emerald-500'
                      : 'bg-slate-900/40 text-slate-400 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  Collector
                </button>
                <button
                  type="button"
                  onClick={() => selectQuickAccount('mp')}
                  className={`py-2 px-1 rounded-xl text-xs font-semibold border transition-all ${
                    role === 'mp'
                      ? 'bg-violet-600/10 text-violet-400 border-violet-500'
                      : 'bg-slate-900/40 text-slate-400 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  MP View
                </button>
              </div>
            </div>

            {/* Simulated Email */}
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-500" />
                </div>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@constituency.gov.in"
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 text-sm transition-all"
                  required
                />
              </div>
            </div>

            {/* Display selected Name for demo profile */}
            {name && (
              <div className="bg-slate-950/50 rounded-xl p-3 border border-slate-900 flex items-center space-x-2.5">
                <UserCheck className="h-4 w-4 text-indigo-400" />
                <div className="text-xs">
                  <span className="text-slate-400">Logging in as: </span>
                  <span className="text-slate-200 font-bold block">{name}</span>
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs font-semibold">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl border border-transparent text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-all shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30"
            >
              <span>{loading ? 'Initializing Interface...' : 'Enter Console'}</span>
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          {/* Subtext info */}
          <div className="mt-6 text-center text-xs text-slate-600 leading-normal">
            Secure multi-role sandbox environment with role-based firewall gates.
            Firestore database sync active.
          </div>
        </div>
      </div>
    </div>
  );
}
