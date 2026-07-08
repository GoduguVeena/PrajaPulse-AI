const express = require('express');
const router = express.Router();
const dbService = require('../services/dbService');
const aiService = require('../services/aiService');

// Middleware to simulate user authentication and roles via headers for ease of testing/dev
const checkAuth = async (req, res, next) => {
  const uid = req.headers['x-user-id'] || 'citizen_1';
  const role = req.headers['x-user-role'] || 'citizen';
  
  req.user = { uid, role };
  next();
};

const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: `Access Denied: Requires one of roles: ${allowedRoles.join(', ')}` });
    }
    next();
  };
};

// --- AUTHENTICATION ENDPOINTS ---

// Register User
router.post('/auth/register', async (req, res) => {
  try {
    const { uid, name, email, role, phone, constituency } = req.body;
    if (!uid || !role) {
      return res.status(400).json({ error: 'Missing uid or role' });
    }
    const newUser = await dbService.createUser({
      uid,
      name: name || 'Anonymous Citizen',
      email: email || '',
      role,
      phone: phone || '',
      constituency: constituency || 'Nandyal',
      createdAt: new Date().toISOString()
    });
    res.status(201).json(newUser);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login User (Documented in API Specs)
router.post('/auth/login', async (req, res) => {
  try {
    const { email, role, name } = req.body;
    if (!email || !role) {
      return res.status(400).json({ error: 'Missing email or role' });
    }
    const uid = email.split('@')[0] + '_' + role;
    const user = await dbService.getUser(uid);
    if (user) {
      return res.json(user);
    }
    // Auto register for convenient hackathon demo
    const cleanName = name || (role === 'mp' ? 'Dr. Shashi Tharoor' : role === 'official' ? 'Anupama Anjali, IAS' : 'Ramesh Kumar');
    const newUser = await dbService.createUser({
      uid,
      name: cleanName,
      email,
      role,
      phone: '',
      constituency: 'Nandyal',
      createdAt: new Date().toISOString()
    });
    
    // Add audit log
    await dbService.createAuditLog({
      id: 'audit_' + Math.random().toString(36).substr(2, 9),
      userId: uid,
      action: 'LOGIN',
      timestamp: new Date().toISOString()
    });

    res.status(201).json(newUser);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Current User Profile
router.get('/auth/me', checkAuth, async (req, res) => {
  try {
    const user = await dbService.getUser(req.user.uid);
    if (!user) {
      return res.status(404).json({ error: 'User profile not found' });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- COMPLAINT MANAGEMENT ENDPOINTS ---

// Get all complaints
router.get('/complaints', checkAuth, async (req, res) => {
  try {
    const complaints = await dbService.getComplaints();
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get complaint details
router.get('/complaints/:id', checkAuth, async (req, res) => {
  try {
    const complaint = await dbService.getComplaint(req.params.id);
    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found' });
    }
    res.json(complaint);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Submit a new complaint (with full AI pipeline)
router.post('/complaints', checkAuth, async (req, res) => {
  try {
    const { title, description, language, location, mediaBase64, mediaMime } = req.body;

    if (!title || !description || !location) {
      return res.status(400).json({ error: 'Title, description, and location coordinates are required.' });
    }

    const citizenId = req.user.uid;
    const userProfile = await dbService.getUser(citizenId);
    const citizenName = userProfile ? userProfile.name : 'Citizen';

    // Step 1: Multilingual Translation Agent
    let translation = { englishText: description, detectedLanguage: 'English' };
    if (language && language !== 'en') {
      try {
        translation = await aiService.translateAndDetect(description);
      } catch (err) {
        console.error("Translation agent error:", err.message);
      }
    }

    // Step 2: Image Understanding Agent (if media is attached)
    let mediaAnalysis = null;
    if (mediaBase64 && mediaMime) {
      try {
        mediaAnalysis = await aiService.analyzeImage(mediaBase64, mediaMime);
      } catch (err) {
        console.error("Image analysis agent error:", err.message);
      }
    }

    // Step 3: AI Complaint Parsing Agent (Categorization & Urgency)
    let aiAnalysis = {
      category: 'Road & Drainage Infrastructure',
      urgency: 'Medium',
      department: 'Municipal Corporation',
      keywords: [],
      sentiment: 'Negative',
      confidence: 80
    };
    try {
      aiAnalysis = await aiService.parseComplaint(translation.englishText);
      if (mediaAnalysis && (mediaAnalysis.urgency === 'High' || mediaAnalysis.severity === 'Critical')) {
        aiAnalysis.urgency = 'High';
      }
    } catch (err) {
      console.error("Complaint parsing agent error:", err.message);
    }

    // Get current clusters for duplicate matching
    const clusters = await dbService.getClusters();

    // Setup complaint structure
    const complaintId = 'c_' + Math.random().toString(36).substr(2, 9);
    const tempComplaint = {
      id: complaintId,
      citizenId,
      citizenName,
      title,
      description,
      language: language || 'en',
      translation,
      mediaUrl: mediaBase64 ? 'mock_media_url' : '',
      mediaAnalysis,
      location: {
        latitude: parseFloat(location.latitude) || 15.4802,
        longitude: parseFloat(location.longitude) || 78.4872,
        address: location.address || '',
        village: location.village || 'Nandyal Village',
        mandal: location.mandal || 'Nandyal',
        district: 'Nandyal'
      },
      aiAnalysis,
      status: 'submitted',
      clusterId: null,
      priorityScore: 50,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Step 4: Semantic Clustering / Duplicate Detection Agent
    let clusterResult = { shouldCluster: false, clusterId: null };
    try {
      clusterResult = await aiService.clusterComplaints(tempComplaint, clusters);
    } catch (err) {
      console.error("Clustering agent error:", err.message);
    }

    let finalClusterId = clusterResult.clusterId;

    if (clusterResult.shouldCluster && finalClusterId) {
      tempComplaint.clusterId = finalClusterId;
      tempComplaint.status = 'clustered';
      
      const cluster = await dbService.getCluster(finalClusterId);
      if (cluster) {
        const updatedComplaintsList = [...cluster.complaintIds, complaintId];
        const severityWeight = tempComplaint.aiAnalysis.urgency === 'High' ? 3 : (tempComplaint.aiAnalysis.urgency === 'Medium' ? 2 : 1);
        const finalPriority = aiService.calculatePriority(updatedComplaintsList.length, severityWeight, 2, 1);
        
        tempComplaint.priorityScore = finalPriority;
        
        await dbService.updateCluster(finalClusterId, {
          complaintIds: updatedComplaintsList,
          priorityScore: finalPriority
        });

        // Trigger Notification
        await dbService.createNotification({
          id: 'notif_' + Math.random().toString(36).substr(2, 9),
          citizenId,
          title: "Complaint Clustered",
          message: `Your report has been merged into active issue cluster: ${cluster.title}.`,
          read: false,
          createdAt: new Date().toISOString()
        });
      }
    } else {
      finalClusterId = 'cluster_' + Math.random().toString(36).substr(2, 9);
      tempComplaint.clusterId = finalClusterId;
      tempComplaint.status = 'clustered';

      const severityWeight = tempComplaint.aiAnalysis.urgency === 'High' ? 3 : (tempComplaint.aiAnalysis.urgency === 'Medium' ? 2 : 1);
      const finalPriority = aiService.calculatePriority(1, severityWeight, 2, 0);
      tempComplaint.priorityScore = finalPriority;

      await dbService.createCluster({
        id: finalClusterId,
        title: tempComplaint.title,
        category: tempComplaint.aiAnalysis.category,
        department: tempComplaint.aiAnalysis.department,
        description: tempComplaint.translation.englishText,
        complaintIds: [complaintId],
        location: { ...tempComplaint.location },
        priorityScore: finalPriority,
        status: 'open',
        createdAt: new Date().toISOString()
      });
    }

    // Save final complaint
    const savedComplaint = await dbService.createComplaint(tempComplaint);
    res.status(201).json(savedComplaint);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update complaint status (MP or Official only)
router.patch('/complaints/:id', checkAuth, requireRole(['mp', 'official']), async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ error: 'Missing status update' });
    }
    const updated = await dbService.updateComplaint(req.params.id, { status });
    if (!updated) {
      return res.status(404).json({ error: 'Complaint not found' });
    }
    
    // Add audit log
    await dbService.createAuditLog({
      id: 'audit_' + Math.random().toString(36).substr(2, 9),
      userId: req.user.uid,
      action: 'UPDATE_COMPLAINT_STATUS',
      target: req.params.id,
      timestamp: new Date().toISOString()
    });

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- CLUSTER ENDPOINTS ---

// Get all clusters
router.get('/clusters', checkAuth, async (req, res) => {
  try {
    const clusters = await dbService.getClusters();
    res.json(clusters);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- PROJECT ENDPOINTS ---

// Get all projects
router.get('/projects', checkAuth, async (req, res) => {
  try {
    const projects = await dbService.getProjects();
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Propose a project from an Issue Cluster (with Explainable AI justification)
router.post('/projects', checkAuth, requireRole(['mp', 'official']), async (req, res) => {
  try {
    const { title, description, category, department, costEstimate, populationBenefited, clusterId } = req.body;

    if (!title || !costEstimate || !populationBenefited || !clusterId) {
      return res.status(400).json({ error: 'Missing required project details.' });
    }

    const cluster = await dbService.getCluster(clusterId);
    if (!cluster) {
      return res.status(404).json({ error: 'Associated issue cluster not found.' });
    }

    const projectId = 'p_' + Math.random().toString(36).substr(2, 9);
    const newProject = {
      id: projectId,
      title,
      description: description || cluster.description,
      category: category || cluster.category,
      department: department || cluster.department,
      costEstimate: parseInt(costEstimate),
      populationBenefited: parseInt(populationBenefited),
      clusterId,
      priorityScore: cluster.priorityScore,
      status: 'proposed',
      fundingSource: 'MPLADS',
      aiExplanation: null,
      createdAt: new Date().toISOString()
    };

    // Step 5: Explainable AI Narrative Generation
    try {
      newProject.aiExplanation = await aiService.generateProjectExplanation(newProject);
    } catch (err) {
      console.error("Explainable AI report generator failed:", err.message);
    }

    // Save project
    const savedProject = await dbService.createProject(newProject);

    // Update Cluster Status to proposed
    await dbService.updateCluster(clusterId, { status: 'proposed' });

    // Add audit log
    await dbService.createAuditLog({
      id: 'audit_' + Math.random().toString(36).substr(2, 9),
      userId: req.user.uid,
      action: 'PROPOSE_PROJECT',
      target: projectId,
      timestamp: new Date().toISOString()
    });

    res.status(201).json(savedProject);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update project status (e.g. approve/complete)
router.patch('/projects/:id', checkAuth, requireRole(['mp', 'official']), async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ error: 'Missing status update' });
    }
    const updated = await dbService.updateProject(req.params.id, { status });
    if (!updated) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // If project is approved, update linked cluster and linked complaints
    if (updated.clusterId && (status === 'approved' || status === 'executing')) {
      await dbService.updateCluster(updated.clusterId, { status: 'approved' });
      // Update all complaints status in this cluster
      const cluster = await dbService.getCluster(updated.clusterId);
      if (cluster) {
        for (const cid of cluster.complaintIds) {
          await dbService.updateComplaint(cid, { status: status === 'approved' ? 'approved' : 'work_started' });
        }
      }
    } else if (updated.clusterId && status === 'completed') {
      await dbService.updateCluster(updated.clusterId, { status: 'resolved' });
      const cluster = await dbService.getCluster(updated.clusterId);
      if (cluster) {
        for (const cid of cluster.complaintIds) {
          await dbService.updateComplaint(cid, { status: 'completed' });
        }
      }
    }

    // Add audit log
    await dbService.createAuditLog({
      id: 'audit_' + Math.random().toString(36).substr(2, 9),
      userId: req.user.uid,
      action: `PROJECT_${status.toUpperCase()}`,
      target: req.params.id,
      timestamp: new Date().toISOString()
    });

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- DASHBOARD ENDPOINT (Documented Page 4) ---

router.get('/dashboard', checkAuth, async (req, res) => {
  try {
    const complaints = await dbService.getComplaints();
    const projects = await dbService.getProjects();
    const clusters = await dbService.getClusters();

    const totalComplaints = complaints.length;
    const resolvedComplaints = complaints.filter(c => c.status === 'completed' || c.status === 'resolved').length;
    const pendingComplaints = totalComplaints - resolvedComplaints;

    const totalCost = projects.reduce((sum, p) => sum + p.costEstimate, 0);
    const approvedProjects = projects.filter(p => p.status === 'approved' || p.status === 'executing' || p.status === 'completed').length;

    res.json({
      totalComplaints,
      pendingComplaints,
      resolvedComplaints,
      totalBudget: 50000000,
      allocatedBudget: totalCost,
      totalProjects: projects.length,
      approvedProjects,
      totalClusters: clusters.length
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- RECOMMENDATIONS ENDPOINT (Documented Page 4) ---

router.post('/recommendations', checkAuth, requireRole(['mp', 'official']), async (req, res) => {
  try {
    const clusters = await dbService.getClusters();
    const projects = await dbService.getProjects();

    const existingClusterIds = new Set(projects.map(p => p.clusterId));
    const unproposedClusters = clusters.filter(c => !existingClusterIds.has(c.id));

    const recommendations = [];
    for (const cluster of unproposedClusters) {
      const costEstimate = cluster.category === 'Road & Drainage Infrastructure' ? 12000000 
                          : cluster.category === 'Water & Sanitation' ? 8000000
                          : cluster.category === 'Education Infrastructure' ? 5000000
                          : 6000000;
      
      const populationBenefited = cluster.location.mandal === 'Nandyal Town' ? 45000 : 12000;

      const recommendation = {
        id: 'rec_' + Math.random().toString(36).substr(2, 9),
        clusterId: cluster.id,
        title: `Development of ${cluster.title}`,
        category: cluster.category,
        department: cluster.department,
        costEstimate,
        populationBenefited,
        priorityScore: cluster.priorityScore,
        aiRationale: `Highly recommended due to elevated urgency status and high citizen complaint density (${cluster.complaintIds.length} reports) in ${cluster.location.mandal} mandal.`
      };
      
      await dbService.createRecommendation(recommendation);
      recommendations.push(recommendation);
    }

    res.json(recommendations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- PRIORITY CALCULATION ENDPOINT (Documented Page 4) ---

router.post('/priority', checkAuth, async (req, res) => {
  try {
    const { complaintCount, urgency, populationDensity } = req.body;
    const severityWeight = urgency === 'High' ? 3 : (urgency === 'Medium' ? 2 : 1);
    const densityWeight = populationDensity === 'High' ? 3 : (populationDensity === 'Medium' ? 2 : 1);
    
    const priorityScore = aiService.calculatePriority(
      parseInt(complaintCount || 1),
      severityWeight,
      densityWeight,
      1
    );
    res.json({ priorityScore });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- BUDGET OPTIMIZER ENDPOINTS (Documented Page 4) ---

router.post('/budget/optimize', checkAuth, requireRole(['mp']), async (req, res) => {
  try {
    const { maxBudget } = req.body;
    if (!maxBudget) {
      return res.status(400).json({ error: 'Please supply a maxBudget amount.' });
    }

    const projects = await dbService.getProjects();
    const optimizableProjects = projects.filter(p => p.status === 'proposed' || p.status === 'approved');

    const result = await aiService.optimizeBudget(optimizableProjects, parseInt(maxBudget));
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Alias POST /api/budget -> /api/budget/optimize as defined in document specifications page 4
router.post('/budget', checkAuth, requireRole(['mp']), async (req, res) => {
  try {
    const { maxBudget } = req.body;
    if (!maxBudget) {
      return res.status(400).json({ error: 'Please supply a maxBudget amount.' });
    }

    const projects = await dbService.getProjects();
    const optimizableProjects = projects.filter(p => p.status === 'proposed' || p.status === 'approved');

    const result = await aiService.optimizeBudget(optimizableProjects, parseInt(maxBudget));
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- ANALYTICS ENDPOINTS (Documented Page 4) ---

// Detailed analytics summary
router.get('/analytics', checkAuth, async (req, res) => {
  try {
    const complaints = await dbService.getComplaints();
    const projects = await dbService.getProjects();
    
    const mandalStats = {};
    complaints.forEach(c => {
      const m = c.location.mandal || 'Unknown';
      if (!mandalStats[m]) {
        mandalStats[m] = { mandal: m, count: 0, prioritySum: 0 };
      }
      mandalStats[m].count += 1;
      mandalStats[m].prioritySum += c.priorityScore || 50;
    });

    const mandalRankings = Object.values(mandalStats).map(s => ({
      mandal: s.mandal,
      complaintCount: s.count,
      averagePriority: Math.round(s.prioritySum / s.count)
    })).sort((a, b) => b.complaintCount - a.complaintCount);

    const categorySummary = {};
    complaints.forEach(c => {
      const cat = c.aiAnalysis.category;
      categorySummary[cat] = (categorySummary[cat] || 0) + 1;
    });

    res.json({
      mandalRankings,
      categories: categorySummary,
      totalComplaints: complaints.length,
      totalProjects: projects.length
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Legacy sub-analytics endpoint compatibility
router.get('/analytics/mandal-rankings', checkAuth, async (req, res) => {
  try {
    const complaints = await dbService.getComplaints();
    
    const mandalStats = {};
    complaints.forEach(c => {
      const m = c.location.mandal || 'Unknown';
      if (!mandalStats[m]) {
        mandalStats[m] = {
          mandal: m,
          complaintCount: 0,
          totalPriorityScore: 0,
          categories: {},
          resolvedCount: 0
        };
      }
      
      mandalStats[m].complaintCount += 1;
      mandalStats[m].totalPriorityScore += c.priorityScore || 50;
      
      const cat = c.aiAnalysis.category;
      mandalStats[m].categories[cat] = (mandalStats[m].categories[cat] || 0) + 1;
      
      if (c.status === 'completed') {
        mandalStats[m].resolvedCount += 1;
      }
    });

    const results = Object.values(mandalStats).map(stat => ({
      mandal: stat.mandal,
      complaintCount: stat.complaintCount,
      averagePriority: Math.round(stat.totalPriorityScore / stat.complaintCount),
      resolvedCount: stat.resolvedCount,
      topCategory: Object.keys(stat.categories).reduce((a, b) => stat.categories[a] > stat.categories[b] ? a : b, 'None')
    })).sort((a, b) => b.complaintCount - a.complaintCount);

    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/analytics/department-workload', checkAuth, async (req, res) => {
  try {
    const complaints = await dbService.getComplaints();
    
    const workloads = {};
    complaints.forEach(c => {
      const dept = c.aiAnalysis.department || 'General Administration';
      if (!workloads[dept]) {
        workloads[dept] = {
          department: dept,
          total: 0,
          pending: 0,
          resolved: 0,
          highUrgencyCount: 0
        };
      }
      workloads[dept].total += 1;
      if (c.status === 'completed') {
        workloads[dept].resolved += 1;
      } else {
        workloads[dept].pending += 1;
      }
      if (c.aiAnalysis.urgency === 'High') {
        workloads[dept].highUrgencyCount += 1;
      }
    });

    res.json(Object.values(workloads).sort((a, b) => b.total - a.total));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- REPORTS ENDPOINTS (Documented Page 4) ---

router.get('/reports', checkAuth, async (req, res) => {
  try {
    const complaints = await dbService.getComplaints();
    const projects = await dbService.getProjects();
    const clusters = await dbService.getClusters();

    const reportContent = `
# Constituency Intelligence Status Report
## Constituency: Nandyal, Andhra Pradesh
Generated on: ${new Date().toLocaleDateString()}

### Executive Summary
This report summarizes developmental needs and priority works compiled by PrajaPulse AI. A total of **${complaints.length}** complaints have been registered by citizens, which have been clustered into **${clusters.length}** unique issue clusters.

### Primary Hotspots (Mandals)
${clusters.map((c, i) => `${i+1}. **${c.location.mandal}**: ${c.title} (Priority Score: ${c.priorityScore}/100)`).join('\n')}

### Project Recommendations & Approvals
Currently, **${projects.length}** developmental projects have been proposed under the MPLADS scheme.
Approved Projects:
${projects.filter(p => p.status === 'approved').map(p => `- ${p.title} (Cost: ₹${(p.costEstimate/10000000).toFixed(2)} Crores)`).join('\n')}

---
*PrajaPulse AI Governance Officer Report*
`;
    
    // Save report
    const newReport = {
      id: 'rep_' + Math.random().toString(36).substr(2, 9),
      title: `Executive Status Report - ${new Date().toLocaleDateString()}`,
      generatedBy: req.user.uid,
      summary: reportContent,
      createdAt: new Date().toISOString()
    };
    
    await dbService.createReport(newReport);
    
    res.json({ report: reportContent });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
