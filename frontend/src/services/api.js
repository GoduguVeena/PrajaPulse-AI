const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getHeaders = () => {
  const userId = localStorage.getItem('civicmind_userId') || 'citizen_1';
  const userRole = localStorage.getItem('civicmind_role') || 'citizen';
  return {
    'Content-Type': 'application/json',
    'x-user-id': userId,
    'x-user-role': userRole
  };
};

export const apiService = {
  // Authentication
  register: async (userData) => {
    const res = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    if (!res.ok) throw new Error('Registration failed');
    return res.json();
  },

  getCurrentUser: async () => {
    const res = await fetch(`${BASE_URL}/auth/me`, {
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch user profile');
    return res.json();
  },

  // Complaints
  getComplaints: async () => {
    const res = await fetch(`${BASE_URL}/complaints`, {
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch complaints');
    return res.json();
  },

  submitComplaint: async (complaintData) => {
    const res = await fetch(`${BASE_URL}/complaints`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(complaintData)
    });
    if (!res.ok) throw new Error('Failed to submit complaint');
    return res.json();
  },

  updateComplaintStatus: async (id, status) => {
    const res = await fetch(`${BASE_URL}/complaints/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status })
    });
    if (!res.ok) throw new Error('Failed to update complaint status');
    return res.json();
  },

  // Clusters
  getClusters: async () => {
    const res = await fetch(`${BASE_URL}/clusters`, {
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch clusters');
    return res.json();
  },

  // Projects
  getProjects: async () => {
    const res = await fetch(`${BASE_URL}/projects`, {
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch projects');
    return res.json();
  },

  proposeProject: async (projectData) => {
    const res = await fetch(`${BASE_URL}/projects`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(projectData)
    });
    if (!res.ok) throw new Error('Failed to propose project');
    return res.json();
  },

  updateProjectStatus: async (id, status) => {
    const res = await fetch(`${BASE_URL}/projects/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status })
    });
    if (!res.ok) throw new Error('Failed to update project status');
    return res.json();
  },

  // Budget Optimizer
  optimizeBudget: async (maxBudget) => {
    const res = await fetch(`${BASE_URL}/budget/optimize`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ maxBudget })
    });
    if (!res.ok) throw new Error('Failed to run budget optimizer');
    return res.json();
  },

  // Analytics
  getMandalRankings: async () => {
    const res = await fetch(`${BASE_URL}/analytics/mandal-rankings`, {
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch mandal rankings');
    return res.json();
  },

  getDepartmentWorkload: async () => {
    const res = await fetch(`${BASE_URL}/analytics/department-workload`, {
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to fetch department workload');
    return res.json();
  }
};
