import React, { createContext, useState, useEffect, useContext } from 'react';
import { apiService } from '../services/api';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [clusters, setClusters] = useState([]);
  const [projects, setProjects] = useState([]);
  const [mandalRankings, setMandalRankings] = useState([]);
  const [departmentWorkload, setDepartmentWorkload] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeBudget, setActiveBudget] = useState(50000000); // 5 Crores Default
  const [optimizationResult, setOptimizationResult] = useState(null);

  // Load user session on boot
  useEffect(() => {
    const storedUserId = localStorage.getItem('civicmind_userId');
    const storedRole = localStorage.getItem('civicmind_role');
    const storedName = localStorage.getItem('civicmind_name');

    if (storedUserId && storedRole) {
      setUser({
        uid: storedUserId,
        role: storedRole,
        name: storedName || 'User'
      });
    }
    setLoading(false);
  }, []);

  // Fetch all dashboard data (MP/Official view or citizen lists)
  const refreshData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [cList, clList, pList] = await Promise.all([
        apiService.getComplaints(),
        apiService.getClusters(),
        apiService.getProjects()
      ]);
      setComplaints(cList);
      setClusters(clList);
      setProjects(pList);

      if (user.role === 'mp' || user.role === 'official') {
        const [mRankings, deptWorkload] = await Promise.all([
          apiService.getMandalRankings(),
          apiService.getDepartmentWorkload()
        ]);
        setMandalRankings(mRankings);
        setDepartmentWorkload(deptWorkload);
      }
    } catch (err) {
      console.error("Error refreshing dashboard data:", err.message);
    } finally {
      setLoading(false);
    }
  };

  // Run budget optimizer whenever projects or activeBudget changes
  useEffect(() => {
    const runOptimization = async () => {
      if (user && user.role === 'mp' && projects.length > 0) {
        try {
          const result = await apiService.optimizeBudget(activeBudget);
          setOptimizationResult(result);
        } catch (err) {
          console.error("Budget optimizer run error:", err.message);
        }
      }
    };
    runOptimization();
  }, [activeBudget, projects, user]);

  useEffect(() => {
    if (user) {
      refreshData();
    } else {
      setComplaints([]);
      setClusters([]);
      setProjects([]);
      setOptimizationResult(null);
    }
  }, [user]);

  const login = async (email, role, name = '') => {
    setLoading(true);
    try {
      // Create a stable uid from email prefix or random string
      const uid = email.split('@')[0] + '_' + role;
      const cleanName = name || (role === 'mp' ? 'Dr. Shashi Tharoor' : role === 'official' ? 'Anupama Anjali, IAS' : 'Ramesh Kumar');
      
      // Register/Login in backend
      const registeredUser = await apiService.register({
        uid,
        name: cleanName,
        email,
        role,
        constituency: 'Nandyal'
      });

      localStorage.setItem('civicmind_userId', registeredUser.uid);
      localStorage.setItem('civicmind_role', registeredUser.role);
      localStorage.setItem('civicmind_name', registeredUser.name);

      setUser(registeredUser);
      return registeredUser;
    } catch (err) {
      console.error("Login failed:", err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('civicmind_userId');
    localStorage.removeItem('civicmind_role');
    localStorage.removeItem('civicmind_name');
    setUser(null);
  };

  return (
    <AppContext.Provider value={{
      user,
      login,
      logout,
      complaints,
      clusters,
      projects,
      mandalRankings,
      departmentWorkload,
      loading,
      refreshData,
      activeBudget,
      setActiveBudget,
      optimizationResult
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
