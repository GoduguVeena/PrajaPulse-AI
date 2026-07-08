const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');
const {
  seedUsers,
  seedComplaints,
  seedClusters,
  seedProjects,
  seedRecommendations,
  seedDepartments,
  seedVillages,
  seedBudgets,
  seedNotifications,
  seedAuditLogs,
  seedReports
} = require('../data/seedData');

const LOCAL_DB_PATH = path.join(__dirname, '../data/local_db.json');
let useFirestore = false;
let db = null;

// In-memory data store for fallback
let localStore = {
  users: [...seedUsers],
  complaints: [...seedComplaints],
  clusters: [...seedClusters],
  projects: [...seedProjects],
  recommendations: [...seedRecommendations],
  departments: [...seedDepartments],
  villages: [...seedVillages],
  budgets: [...seedBudgets],
  notifications: [...seedNotifications],
  auditLogs: [...seedAuditLogs],
  reports: [...seedReports]
};

// Try to initialize Firebase Admin if environment variables are provided
if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL
      })
    });
    db = admin.firestore();
    useFirestore = true;
    console.log("Firebase Firestore initialized successfully.");
  } catch (error) {
    console.error("Failed to initialize Firebase Admin, falling back to local JSON store:", error.message);
  }
} else {
  console.log("No Firebase environment variables found. Using local JSON store fallback.");
}

// Ensure the local data directory and file exist
function initLocalDbFile() {
  const dir = path.dirname(LOCAL_DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (fs.existsSync(LOCAL_DB_PATH)) {
    try {
      const fileData = fs.readFileSync(LOCAL_DB_PATH, 'utf8');
      localStore = { ...localStore, ...JSON.parse(fileData) };
      console.log("Loaded existing local database from", LOCAL_DB_PATH);
    } catch (e) {
      console.error("Error reading local database file. Resetting to seed data:", e.message);
      saveLocalDbFile();
    }
  } else {
    console.log("Creating new local database file with seed data.");
    saveLocalDbFile();
  }
}

function saveLocalDbFile() {
  try {
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(localStore, null, 2), 'utf8');
  } catch (e) {
    console.error("Error writing to local database file:", e.message);
  }
}

initLocalDbFile();

// Database helper functions
const dbService = {
  isFirestoreEnabled: () => useFirestore,

  // Users
  getUsers: async () => {
    if (useFirestore) {
      const snapshot = await db.collection('users').get();
      return snapshot.docs.map(doc => doc.data());
    }
    return localStore.users;
  },

  getUser: async (uid) => {
    if (useFirestore) {
      const doc = await db.collection('users').doc(uid).get();
      return doc.exists ? doc.data() : null;
    }
    return localStore.users.find(u => u.uid === uid) || null;
  },

  createUser: async (userData) => {
    if (useFirestore) {
      await db.collection('users').doc(userData.uid).set(userData);
      return userData;
    }
    const idx = localStore.users.findIndex(u => u.uid === userData.uid);
    if (idx !== -1) {
      localStore.users[idx] = userData;
    } else {
      localStore.users.push(userData);
    }
    saveLocalDbFile();
    return userData;
  },

  // Complaints
  getComplaints: async () => {
    if (useFirestore) {
      const snapshot = await db.collection('complaints').orderBy('createdAt', 'desc').get();
      return snapshot.docs.map(doc => doc.data());
    }
    return [...localStore.complaints].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  getComplaint: async (id) => {
    if (useFirestore) {
      const doc = await db.collection('complaints').doc(id).get();
      return doc.exists ? doc.data() : null;
    }
    return localStore.complaints.find(c => c.id === id) || null;
  },

  createComplaint: async (complaint) => {
    if (useFirestore) {
      await db.collection('complaints').doc(complaint.id).set(complaint);
      return complaint;
    }
    localStore.complaints.push(complaint);
    saveLocalDbFile();
    return complaint;
  },

  updateComplaint: async (id, updates) => {
    if (useFirestore) {
      await db.collection('complaints').doc(id).update(updates);
      const updatedDoc = await db.collection('complaints').doc(id).get();
      return updatedDoc.data();
    }
    const idx = localStore.complaints.findIndex(c => c.id === id);
    if (idx !== -1) {
      localStore.complaints[idx] = { ...localStore.complaints[idx], ...updates, updatedAt: new Date().toISOString() };
      saveLocalDbFile();
      return localStore.complaints[idx];
    }
    return null;
  },

  // Clusters (deduplicated issue groups)
  getClusters: async () => {
    if (useFirestore) {
      const snapshot = await db.collection('clusters').get();
      return snapshot.docs.map(doc => doc.data());
    }
    return localStore.clusters;
  },

  getCluster: async (id) => {
    if (useFirestore) {
      const doc = await db.collection('clusters').doc(id).get();
      return doc.exists ? doc.data() : null;
    }
    return localStore.clusters.find(cl => cl.id === id) || null;
  },

  createCluster: async (cluster) => {
    if (useFirestore) {
      await db.collection('clusters').doc(cluster.id).set(cluster);
      return cluster;
    }
    localStore.clusters.push(cluster);
    saveLocalDbFile();
    return cluster;
  },

  updateCluster: async (id, updates) => {
    if (useFirestore) {
      await db.collection('clusters').doc(id).update(updates);
      const updatedDoc = await db.collection('clusters').doc(id).get();
      return updatedDoc.data();
    }
    const idx = localStore.clusters.findIndex(cl => cl.id === id);
    if (idx !== -1) {
      localStore.clusters[idx] = { ...localStore.clusters[idx], ...updates };
      saveLocalDbFile();
      return localStore.clusters[idx];
    }
    return null;
  },

  // Projects (proposed or approved developmental works)
  getProjects: async () => {
    if (useFirestore) {
      const snapshot = await db.collection('projects').get();
      return snapshot.docs.map(doc => doc.data());
    }
    return localStore.projects;
  },

  getProject: async (id) => {
    if (useFirestore) {
      const doc = await db.collection('projects').doc(id).get();
      return doc.exists ? doc.data() : null;
    }
    return localStore.projects.find(p => p.id === id) || null;
  },

  createProject: async (project) => {
    if (useFirestore) {
      await db.collection('projects').doc(project.id).set(project);
      return project;
    }
    localStore.projects.push(project);
    saveLocalDbFile();
    return project;
  },

  updateProject: async (id, updates) => {
    if (useFirestore) {
      await db.collection('projects').doc(id).update(updates);
      const updatedDoc = await db.collection('projects').doc(id).get();
      return updatedDoc.data();
    }
    const idx = localStore.projects.findIndex(p => p.id === id);
    if (idx !== -1) {
      localStore.projects[idx] = { ...localStore.projects[idx], ...updates };
      saveLocalDbFile();
      return localStore.projects[idx];
    }
    return null;
  },

  // Recommendations
  getRecommendations: async () => {
    if (useFirestore) {
      const snapshot = await db.collection('recommendations').get();
      return snapshot.docs.map(doc => doc.data());
    }
    return localStore.recommendations;
  },

  createRecommendation: async (rec) => {
    if (useFirestore) {
      await db.collection('recommendations').doc(rec.id).set(rec);
      return rec;
    }
    localStore.recommendations.push(rec);
    saveLocalDbFile();
    return rec;
  },

  // Departments
  getDepartments: async () => {
    if (useFirestore) {
      const snapshot = await db.collection('departments').get();
      return snapshot.docs.map(doc => doc.data());
    }
    return localStore.departments;
  },

  // Villages
  getVillages: async () => {
    if (useFirestore) {
      const snapshot = await db.collection('villages').get();
      return snapshot.docs.map(doc => doc.data());
    }
    return localStore.villages;
  },

  // Budgets
  getBudgets: async () => {
    if (useFirestore) {
      const snapshot = await db.collection('budgets').get();
      return snapshot.docs.map(doc => doc.data());
    }
    return localStore.budgets;
  },

  // Notifications
  getNotifications: async (citizenId) => {
    if (useFirestore) {
      const snapshot = await db.collection('notifications').where('citizenId', '==', citizenId).get();
      return snapshot.docs.map(doc => doc.data());
    }
    return localStore.notifications.filter(n => n.citizenId === citizenId);
  },

  createNotification: async (notif) => {
    if (useFirestore) {
      await db.collection('notifications').doc(notif.id).set(notif);
      return notif;
    }
    localStore.notifications.push(notif);
    saveLocalDbFile();
    return notif;
  },

  // Audit Logs
  getAuditLogs: async () => {
    if (useFirestore) {
      const snapshot = await db.collection('auditLogs').get();
      return snapshot.docs.map(doc => doc.data());
    }
    return localStore.auditLogs;
  },

  createAuditLog: async (log) => {
    if (useFirestore) {
      await db.collection('auditLogs').doc(log.id).set(log);
      return log;
    }
    localStore.auditLogs.push(log);
    saveLocalDbFile();
    return log;
  },

  // Reports
  getReports: async () => {
    if (useFirestore) {
      const snapshot = await db.collection('reports').get();
      return snapshot.docs.map(doc => doc.data());
    }
    return localStore.reports;
  },

  createReport: async (rep) => {
    if (useFirestore) {
      await db.collection('reports').doc(rep.id).set(rep);
      return rep;
    }
    localStore.reports.push(rep);
    saveLocalDbFile();
    return rep;
  }
};

module.exports = dbService;
