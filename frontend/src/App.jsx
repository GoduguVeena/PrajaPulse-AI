import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import CitizenPortal from './pages/CitizenPortal';
import MPDashboard from './pages/MPDashboard';

function DashboardRouter() {
  const { user, loading } = useApp();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070b15] flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mb-4"></div>
          <p className="text-slate-400 text-xs font-semibold">Synchronizing Dashboard Consoles...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-[#070b15] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900/30 via-[#070b15] to-[#04060a] pb-12">
      <Navbar />
      {user.role === 'citizen' ? <CitizenPortal /> : <MPDashboard />}
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <DashboardRouter />
    </AppProvider>
  );
}

export default App;
