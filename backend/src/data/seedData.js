const seedUsers = [
  {
    "uid": "citizen_1",
    "name": "Ramesh Kumar",
    "email": "ramesh@gmail.com",
    "role": "citizen",
    "phone": "+91 98765 43210",
    "constituency": "Nandyal"
  },
  {
    "uid": "mp_1",
    "name": "Dr. Shashi Tharoor",
    "email": "mp@civicmind.gov.in",
    "role": "mp",
    "phone": "+91 99999 99999",
    "constituency": "Nandyal"
  },
  {
    "uid": "official_1",
    "name": "Anupama Anjali, IAS",
    "email": "collector.ndl@ap.gov.in",
    "role": "official",
    "phone": "+91 88888 88888",
    "constituency": "Nandyal"
  }
];

const seedComplaints = [
  {
    "id": "c_1",
    "citizenId": "citizen_1",
    "citizenName": "Ramesh Kumar",
    "title": "Severe flooding on Nandyal main bazar road",
    "description": "Nandyal main bazar road is completely flooded due to blocked drainage canal. The water is entering shops and houses. This happens every monsoon.",
    "language": "en",
    "translation": {
      "englishText": "Nandyal main bazar road is completely flooded due to blocked drainage canal. The water is entering shops and houses. This happens every monsoon.",
      "detectedLanguage": "English"
    },
    "mediaUrl": "",
    "mediaAnalysis": null,
    "location": {
      "latitude": 15.4802,
      "longitude": 78.4872,
      "address": "Main Bazar Rd, Nandyal, Andhra Pradesh 518501",
      "village": "Nandyal Town",
      "mandal": "Nandyal",
      "district": "Nandyal"
    },
    "aiAnalysis": {
      "category": "Road & Drainage Infrastructure",
      "urgency": "High",
      "department": "Municipal Corporation",
      "keywords": ["flooding", "drainage", "monsoon", "bazar"],
      "sentiment": "Negative",
      "confidence": 98
    },
    "status": "clustered",
    "clusterId": "cluster_drainage_nandyal",
    "priorityScore": 87,
    "createdAt": new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    "updatedAt": new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    "id": "c_2",
    "citizenId": "citizen_2",
    "citizenName": "K. Venkat Rao",
    "title": "కాలువ పూడిక తీత పనులు కావాలి (Canal desiltation needed)",
    "description": "మా ఊరి చెరువుకు వెళ్లే ప్రధాన సాగునీటి కాలువలో చెత్తాచెదారం పేరుకుపోయింది. నీరు పొలాల్లోకి వెళ్లకుండా వృథాగా పోతోంది. దయచేసి పూడిక తీయించండి.",
    "language": "te",
    "translation": {
      "englishText": "The main irrigation canal going to our village pond is clogged with debris. Water is going to waste without reaching fields. Please arrange desiltation.",
      "detectedLanguage": "Telugu"
    },
    "mediaUrl": "",
    "mediaAnalysis": null,
    "location": {
      "latitude": 15.4223,
      "longitude": 78.5831,
      "address": "Irrigation Canal, Gospadu, Andhra Pradesh 518511",
      "village": "Gospadu",
      "mandal": "Gospadu",
      "district": "Nandyal"
    },
    "aiAnalysis": {
      "category": "Agriculture & Irrigation",
      "urgency": "High",
      "department": "Irrigation Department",
      "keywords": ["canal", "irrigation", "clogged", "farming"],
      "sentiment": "Negative",
      "confidence": 95
    },
    "status": "clustered",
    "clusterId": "cluster_irrigation_gospadu",
    "priorityScore": 79,
    "createdAt": new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    "updatedAt": new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    "id": "c_3",
    "citizenId": "citizen_3",
    "citizenName": "Suresh Patel",
    "title": "प्राथमिक विद्यालय की छत की मरम्मत (Primary school roof repair)",
    "description": "महानंदी प्राथमिक विद्यालय की छत से पानी टपक रहा है। बारिश के मौसम में बच्चों को बैठने में बहुत परेशानी होती है। सीमेंट उखड़ रहा है।",
    "language": "hi",
    "translation": {
      "englishText": "Water is leaking from the roof of Mahanandi Primary School. Children face a lot of difficulty sitting during the rainy season. Cement is peeling off.",
      "detectedLanguage": "Hindi"
    },
    "mediaUrl": "",
    "mediaAnalysis": null,
    "location": {
      "latitude": 15.4715,
      "longitude": 78.6251,
      "address": "Govt Primary School, Mahanandi, Andhra Pradesh 518502",
      "village": "Mahanandi",
      "mandal": "Mahanandi",
      "district": "Nandyal"
    },
    "aiAnalysis": {
      "category": "Education Infrastructure",
      "urgency": "High",
      "department": "School Education",
      "keywords": ["school", "roof leak", "children", "infrastructure"],
      "sentiment": "Negative",
      "confidence": 97
    },
    "status": "clustered",
    "clusterId": "cluster_school_mahanandi",
    "priorityScore": 84,
    "createdAt": new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    "updatedAt": new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    "id": "c_4",
    "citizenId": "citizen_4",
    "citizenName": "Latha Reddy",
    "title": "Drinking water scarcity in Panyam colony",
    "description": "We are getting drinking water only once in 4 days. The public tap pipeline has leaks. Requesting repair and daily water supply.",
    "language": "en",
    "translation": {
      "englishText": "We are getting drinking water only once in 4 days. The public tap pipeline has leaks. Requesting repair and daily water supply.",
      "detectedLanguage": "English"
    },
    "mediaUrl": "",
    "mediaAnalysis": null,
    "location": {
      "latitude": 15.5218,
      "longitude": 78.3512,
      "address": "Indira Nagar, Panyam, Andhra Pradesh 518112",
      "village": "Panyam",
      "mandal": "Panyam",
      "district": "Nandyal"
    },
    "aiAnalysis": {
      "category": "Water & Sanitation",
      "urgency": "High",
      "department": "Rural Water Supply",
      "keywords": ["drinking water", "scarcity", "pipeline leak", "supply"],
      "sentiment": "Negative",
      "confidence": 96
    },
    "status": "clustered",
    "clusterId": "cluster_water_panyam",
    "priorityScore": 82,
    "createdAt": new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    "updatedAt": new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    "id": "c_5",
    "citizenId": "citizen_5",
    "citizenName": "Babu Naidu",
    "title": "గుంతల రోడ్డు వల్ల ప్రమాదాలు (Accidents due to potholed roads)",
    "description": "నంద్యాల నుండి గోస్పాడు వెళ్లే ప్రధాన రహదారిపై పెద్ద పెద్ద గుంతలు పడ్డాయి. బైక్ ప్రయాణీకులు కిందపడి దెబ్బలు తింటున్నారు. రాత్రి పూట ప్రయాణం చాలా భయంకరంగా ఉంది.",
    "language": "te",
    "translation": {
      "englishText": "Large potholes have formed on the main road from Nandyal to Gospadu. Motorcyclists are falling and getting injured. Riding at night is very scary.",
      "detectedLanguage": "Telugu"
    },
    "mediaUrl": "",
    "mediaAnalysis": null,
    "location": {
      "latitude": 15.4412,
      "longitude": 78.5320,
      "address": "State Highway, near Gospadu Cross, Andhra Pradesh",
      "village": "Mitnala",
      "mandal": "Gospadu",
      "district": "Nandyal"
    },
    "aiAnalysis": {
      "category": "Road & Drainage Infrastructure",
      "urgency": "High",
      "department": "Roads & Buildings",
      "keywords": ["potholes", "road", "accidents", "highway"],
      "sentiment": "Negative",
      "confidence": 99
    },
    "status": "clustered",
    "clusterId": "cluster_road_gospadu_nandyal",
    "priorityScore": 91,
    "createdAt": new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    "updatedAt": new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
  }
];

const seedClusters = [
  {
    "id": "cluster_drainage_nandyal",
    "title": "Main Bazar Drainage Canal Blockage & Flooding",
    "category": "Road & Drainage Infrastructure",
    "department": "Municipal Corporation",
    "description": "Multiple reports of heavy waterlogging and flooding on Nandyal Main Bazar road due to blocked and outdated drainage channels.",
    "complaintIds": ["c_1"],
    "location": {
      "latitude": 15.4802,
      "longitude": 78.4872,
      "village": "Nandyal Town",
      "mandal": "Nandyal",
      "district": "Nandyal"
    },
    "priorityScore": 87,
    "status": "open",
    "createdAt": new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    "id": "cluster_irrigation_gospadu",
    "title": "Gospadu Canal Siltation & Clogging",
    "category": "Agriculture & Irrigation",
    "department": "Irrigation Department",
    "description": "Farming irrigation canals in Gospadu mandal require major desiltation to restore flow to local agricultural lakes.",
    "complaintIds": ["c_2"],
    "location": {
      "latitude": 15.4223,
      "longitude": 78.5831,
      "village": "Gospadu",
      "mandal": "Gospadu",
      "district": "Nandyal"
    },
    "priorityScore": 79,
    "status": "open",
    "createdAt": new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    "id": "cluster_school_mahanandi",
    "title": "Mahanandi Primary School Roof Repair & Upgrades",
    "category": "Education Infrastructure",
    "department": "School Education",
    "description": "Mahanandi school classrooms suffering from leaks and crumbling plaster, creating safety hazards for children.",
    "complaintIds": ["c_3"],
    "location": {
      "latitude": 15.4715,
      "longitude": 78.6251,
      "village": "Mahanandi",
      "mandal": "Mahanandi",
      "district": "Nandyal"
    },
    "priorityScore": 84,
    "status": "proposed",
    "createdAt": new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    "id": "cluster_water_panyam",
    "title": "Panyam Colony Water Network Upgrades",
    "category": "Water & Sanitation",
    "department": "Rural Water Supply",
    "description": "Pipeline leaks and supply frequency issues in Indira Nagar, Panyam, causing drinking water shortages.",
    "complaintIds": ["c_4"],
    "location": {
      "latitude": 15.5218,
      "longitude": 78.3512,
      "village": "Panyam",
      "mandal": "Panyam",
      "district": "Nandyal"
    },
    "priorityScore": 82,
    "status": "open",
    "createdAt": new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    "id": "cluster_road_gospadu_nandyal",
    "title": "Nandyal-Gospadu Connecting Highway Potholes",
    "category": "Road & Drainage Infrastructure",
    "department": "Roads & Buildings",
    "description": "Large dangerous potholes along the state highway connecting Nandyal Town with Gospadu village causing accidents.",
    "complaintIds": ["c_5"],
    "location": {
      "latitude": 15.4412,
      "longitude": 78.5320,
      "village": "Mitnala",
      "mandal": "Gospadu",
      "district": "Nandyal"
    },
    "priorityScore": 91,
    "status": "proposed",
    "createdAt": new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
  }
];

const seedProjects = [
  {
    "id": "p_1",
    "title": "Reconstruction of Nandyal Main Bazar Stormwater Drain",
    "description": "Excavation, widening, and concrete lining of 1.2km main drain in Nandyal Town. Includes modern heavy-duty grids to catch solid garbage and prevent blockages.",
    "category": "Road & Drainage Infrastructure",
    "department": "Municipal Corporation",
    "costEstimate": 15000000,
    "populationBenefited": 35000,
    "clusterId": "cluster_drainage_nandyal",
    "priorityScore": 87,
    "status": "approved",
    "fundingSource": "MPLADS",
    "aiExplanation": {
      "whySelected": "This project resolves critical recurring monsoon flooding in Nandyal's highest density commercial hub, directly affecting 35,000 citizens and protecting local commerce.",
      "supportingEvidence": "Multiple citizen complaints, visual analysis of water levels during rain, and historical municipal flood maps confirm consistent blockages in this specific bottleneck.",
      "impactEstimation": "Expected to reduce water logging resolution time from 8 hours to 15 minutes, preventing business closure days and vector-borne disease vectors.",
      "riskAnalysis": "High risk of utility line disruption (water, power) during excavation. Mitigation: Ground radar survey before digging."
    },
    "createdAt": new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    "id": "p_2",
    "title": "Silt Excavation & Desiltation of Gospadu Irrigation Canal",
    "description": "Deep desiltation and strengthening of canal bunds for a 4.5km agricultural canal serving rural Gospadu farms. Restores original discharge capacity.",
    "category": "Agriculture & Irrigation",
    "department": "Irrigation Department",
    "costEstimate": 6500000,
    "populationBenefited": 8200,
    "clusterId": "cluster_irrigation_gospadu",
    "priorityScore": 79,
    "status": "proposed",
    "fundingSource": "MPLADS",
    "aiExplanation": {
      "whySelected": "Crucial for agricultural productivity. Silt accumulation currently restricts water flow to tail-end farms, causing potential crop failures for smallholders.",
      "supportingEvidence": "Feedback from farmer associations combined with Sentinel-2 soil moisture satellite data showing dry zones at the canal tail.",
      "impactEstimation": "Restores irrigation water supply to 1,200 acres of paddy/cotton fields, securing farming livelihoods for 8,200 villagers.",
      "riskAnalysis": "Seasonal timing constraint; must be completed before water release from main reservoir. Mitigation: Accelerated 24/7 earthwork contract."
    },
    "createdAt": new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    "id": "p_3",
    "title": "Mahanandi Primary School Building Rehabilitation & Leak proofing",
    "description": "Complete roof slab waterproofing, plastering, wiring overhaul, and painting of the primary school building block. Includes setting up a 10kW rooftop solar system.",
    "category": "Education Infrastructure",
    "department": "School Education",
    "costEstimate": 4500000,
    "populationBenefited": 350,
    "clusterId": "cluster_school_mahanandi",
    "priorityScore": 84,
    "status": "proposed",
    "fundingSource": "MPLADS",
    "aiExplanation": {
      "whySelected": "Child safety and continuous school operation during rains. The current condition makes classroom occupancy hazardous.",
      "supportingEvidence": "Inspection reports and photos indicating structural deterioration of plaster and moisture in electrical conduits.",
      "impactEstimation": "Guarantees a dry, safe learning environment for 350 rural pupils and serves as a reliable emergency shelter for the community.",
      "riskAnalysis": "Disruption to academic calendar. Mitigation: Work scheduled during upcoming mid-term vacations."
    },
    "createdAt": new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    "id": "p_4",
    "title": "Asphalt Resurfacing & Highway Repair Nandyal-Gospadu Route",
    "description": "Filling potholes, resurfacing 8km of deteriorated state highway, and installing retroreflective cat-eyes and warning signs on sharp blind curves.",
    "category": "Road & Drainage Infrastructure",
    "department": "Roads & Buildings",
    "costEstimate": 18000000,
    "populationBenefited": 55000,
    "clusterId": "cluster_road_gospadu_nandyal",
    "priorityScore": 91,
    "status": "approved",
    "fundingSource": "MPLADS",
    "aiExplanation": {
      "whySelected": "Critical safety corridor. This highway connects several rural villages to the district hospital in Nandyal Town. Multiple pothole-related accidents recorded.",
      "supportingEvidence": "Police accident database combined with community complaints and GPS acceleration tests pointing to severe roughness index.",
      "impactEstimation": "Reduces emergency transport times by 20 minutes, increases road safety, and lowers vehicle maintenance costs for transit vans.",
      "riskAnalysis": "Traffic management bottleneck. Mitigation: Single lane diversions and night-time work."
    },
    "createdAt": new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString()
  }
];

// Document Collections additions (Page 3 of Google Docs)
const seedRecommendations = [
  {
    "id": "rec_1",
    "clusterId": "cluster_water_panyam",
    "title": "Panyam Colony Water Network Upgrades Recommendation",
    "category": "Water & Sanitation",
    "department": "Rural Water Supply",
    "costEstimate": 7500000,
    "populationBenefited": 12000,
    "priorityScore": 82,
    "aiRationale": "Highly recommended due to drinking water shortages occurring every four days in Nandyal's Indira Nagar colony."
  }
];

const seedDepartments = [
  { "id": "dept_1", "name": "Municipal Corporation", "head": "Commissioner Nandyal" },
  { "id": "dept_2", "name": "Roads & Buildings", "head": "Executive Engineer" },
  { "id": "dept_3", "name": "Irrigation Department", "head": "Superintending Engineer" },
  { "id": "dept_4", "name": "School Education", "head": "District Educational Officer" },
  { "id": "dept_5", "name": "Rural Water Supply", "head": "Deputy Executive Engineer" }
];

const seedVillages = [
  { "id": "vil_1", "name": "Nandyal Town", "mandal": "Nandyal", "population": 210000 },
  { "id": "vil_2", "name": "Gospadu", "mandal": "Gospadu", "population": 68000 },
  { "id": "vil_3", "name": "Mahanandi", "mandal": "Mahanandi", "population": 52000 },
  { "id": "vil_4", "name": "Panyam", "mandal": "Panyam", "population": 145000 }
];

const seedBudgets = [
  { "id": "b_2026", "financialYear": "2026-27", "scheme": "MPLADS", "totalAllocated": 50000000, "totalSpent": 33000000 }
];

const seedNotifications = [
  {
    "id": "notif_1",
    "citizenId": "citizen_1",
    "title": "Complaint Clustered",
    "message": "Your complaint regarding Nandyal main bazar road has been merged into a major drainage restoration project proposal.",
    "read": false,
    "createdAt": new Date().toISOString()
  }
];

const seedAuditLogs = [
  {
    "id": "audit_1",
    "userId": "mp_1",
    "action": "APPROVE_PROJECT",
    "target": "p_1",
    "timestamp": new Date().toISOString()
  }
];

const seedReports = [
  {
    "id": "rep_1",
    "title": "Monsoon Infrastructure Readiness Report",
    "generatedBy": "official_1",
    "summary": "AI compilation of drainage blockages in Nandyal and Gospadu mandals.",
    "createdAt": new Date().toISOString()
  }
];

module.exports = {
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
};
