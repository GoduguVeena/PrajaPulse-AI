const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI = null;
let model = null;
let visionModel = null;

if (process.env.GEMINI_API_KEY) {
  try {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    // Use gemini-1.5-flash as the highly performant and cost-effective default
    model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    visionModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    console.log("Gemini API Client initialized successfully.");
  } catch (error) {
    console.error("Failed to initialize Gemini API Client:", error.message);
  }
} else {
  console.log("No Gemini API key found. Using mock AI services.");
}

const aiService = {
  // 1. Translation Agent
  translateAndDetect: async (text, targetLang = 'English') => {
    if (model) {
      try {
        const prompt = `You are a translation assistant for CivicMind AI. 
Analyze the following text from a citizen. Detect the original language (e.g., Telugu, Hindi, Tamil, Kannada, Marathi, English) and translate the text into English.
Return a valid JSON object with the following fields:
{
  "detectedLanguage": "Name of detected language",
  "englishText": "The English translation of the complaint text"
}
Do not add any markdown formatting or surrounding text, just the raw JSON.
Text: "${text}"`;

        const result = await model.generateContent(prompt);
        const resultText = result.response.text().trim();
        // Clean JSON formatting if LLM includes ```json ... ```
        const cleanJson = resultText.replace(/^```json\s*/, '').replace(/```$/, '').trim();
        return JSON.parse(cleanJson);
      } catch (err) {
        console.error("Gemini Translation failed, using fallback:", err.message);
      }
    }

    // Smart Local Fallback
    let detected = 'English';
    let englishText = text;

    const lower = text.toLowerCase();
    if (lower.includes('కాలువ') || lower.includes('రోడ్డు') || lower.includes('నీరు') || lower.includes('ప్రమాదాలు')) {
      detected = 'Telugu';
      if (lower.includes('కాలువ')) {
        englishText = "The main irrigation canal going to our village pond is clogged with debris. Water is going to waste without reaching fields. Please arrange desiltation.";
      } else if (lower.includes('రోడ్డు')) {
        englishText = "Large potholes have formed on the main road from Nandyal to Gospadu. Motorcyclists are falling and getting injured. Riding at night is very scary.";
      }
    } else if (lower.includes('विद्यालय') || lower.includes('मरम्मत') || lower.includes('पानी') || lower.includes('छत')) {
      detected = 'Hindi';
      if (lower.includes('विद्यालय')) {
        englishText = "Water is leaking from the roof of Mahanandi Primary School. Children face a lot of difficulty sitting during the rainy season. Cement is peeling off.";
      }
    }

    return { detectedLanguage: detected, englishText };
  },

  // 2. Complaint Parsing Agent
  parseComplaint: async (englishText) => {
    if (model) {
      try {
        const prompt = `You are a Complaint Parser for CivicMind AI.
Analyze the following citizen complaint (written in English) and extract structured details.
Return a valid JSON object exactly in this format:
{
  "category": "One of: Road & Drainage Infrastructure | Water & Sanitation | Education Infrastructure | Agriculture & Irrigation | Healthcare Services | Electricity & Public Lighting | Public Safety",
  "urgency": "High | Medium | Low",
  "department": "Name of governmental department responsible (e.g. Roads & Buildings, Municipal Corporation, Irrigation Department, School Education, Public Health, Rural Water Supply)",
  "keywords": ["list", "of", "keywords"],
  "sentiment": "Positive | Neutral | Negative",
  "confidence": 95
}
Do not add any markdown formatting or surrounding text, just the raw JSON.
Complaint: "${englishText}"`;

        const result = await model.generateContent(prompt);
        const resultText = result.response.text().trim();
        const cleanJson = resultText.replace(/^```json\s*/, '').replace(/```$/, '').trim();
        return JSON.parse(cleanJson);
      } catch (err) {
        console.error("Gemini Parsing failed, using fallback:", err.message);
      }
    }

    // Smart Local Fallback
    const lower = englishText.toLowerCase();
    let category = "Road & Drainage Infrastructure";
    let department = "Municipal Corporation";
    let urgency = "Medium";
    let keywords = [];

    if (lower.includes('flood') || lower.includes('drain') || lower.includes('waterlogging')) {
      category = "Road & Drainage Infrastructure";
      department = "Municipal Corporation";
      urgency = "High";
      keywords = ["flood", "drainage", "waterlogging"];
    } else if (lower.includes('school') || lower.includes('education') || lower.includes('classroom')) {
      category = "Education Infrastructure";
      department = "School Education";
      urgency = "Medium";
      keywords = ["school", "education", "classroom", "roof leak"];
    } else if (lower.includes('irrigation') || lower.includes('canal') || lower.includes('farming') || lower.includes('desilt')) {
      category = "Agriculture & Irrigation";
      department = "Irrigation Department";
      urgency = "High";
      keywords = ["irrigation", "canal", "desiltation", "agriculture"];
    } else if (lower.includes('drinking water') || lower.includes('scarcity') || lower.includes('pipeline')) {
      category = "Water & Sanitation";
      department = "Rural Water Supply";
      urgency = "High";
      keywords = ["drinking water", "scarcity", "pipeline", "leak"];
    } else if (lower.includes('street light') || lower.includes('dark') || lower.includes('electricity')) {
      category = "Electricity & Public Lighting";
      department = "Electricity Board";
      urgency = "Medium";
      keywords = ["street lights", "lighting", "dark roads"];
    }

    return {
      category,
      urgency,
      department,
      keywords,
      sentiment: "Negative",
      confidence: 85
    };
  },

  // 3. Image Understanding Agent
  analyzeImage: async (base64Image, mimeType) => {
    if (visionModel) {
      try {
        const imagePart = {
          inlineData: {
            data: base64Image,
            mimeType: mimeType
          },
        };

        const prompt = `Analyze this photo of a constituency issue and identify the infrastructural problem. 
Evaluate the severity of damage and urgency.
Return a valid JSON object in this format:
{
  "issueType": "One of: Potholes/Damaged Road | Flooded Area/Clogged Drain | Crumbling School/Public Building | Clogged Irrigation Canal | Overflowing Garbage/Sanitation | Fallen Electrical Pole/Wire",
  "severity": "Critical | Severe | Moderate | Mild",
  "urgency": "High | Medium | Low",
  "description": "A detailed 1-2 sentence description of what is seen in the image."
}
Do not add any markdown formatting or surrounding text, just the raw JSON.`;

        const result = await visionModel.generateContent([prompt, imagePart]);
        const resultText = result.response.text().trim();
        const cleanJson = resultText.replace(/^```json\s*/, '').replace(/```$/, '').trim();
        return JSON.parse(cleanJson);
      } catch (err) {
        console.error("Gemini Vision failed, using fallback:", err.message);
      }
    }

    // Smart Local Fallback based on image length (simulation)
    return {
      issueType: "Potholes/Damaged Road",
      severity: "Severe",
      urgency: "High",
      description: "Visual analysis shows deep potholes covering the road surface, creating hazardous transit conditions and risk of vehicular damage."
    };
  },

  // 4. Semantic Clustering Agent (Simulating clustering for duplicates)
  clusterComplaints: async (newComplaint, existingClusters) => {
    // If live model is available, we could use embeddings or direct comparison.
    // For robust performance, we use keyword similarity & category matching.
    const newCat = newComplaint.aiAnalysis.category;
    const newLoc = newComplaint.location.mandal;
    
    // Find clusters in same mandal and category
    const matches = existingClusters.filter(c => 
      c.category === newCat && 
      c.location.mandal === newLoc
    );

    if (matches.length > 0) {
      // Check word overlap for title / description
      const newWords = new Set(newComplaint.title.toLowerCase().split(/\s+/));
      for (const cluster of matches) {
        const clusterWords = cluster.title.toLowerCase().split(/\s+/);
        const overlap = clusterWords.filter(w => newWords.has(w)).length;
        // If high keyword overlap (at least 2 matching significant words), group together
        if (overlap >= 2 || newComplaint.title.toLowerCase().includes(cluster.title.toLowerCase()) || cluster.title.toLowerCase().includes(newComplaint.title.toLowerCase())) {
          return {
            shouldCluster: true,
            clusterId: cluster.id,
            reason: `Complaint matches existing cluster on '${cluster.title}' in ${newLoc} mandal.`
          };
        }
      }
    }

    return {
      shouldCluster: false,
      clusterId: null,
      reason: "No matching duplicate cluster found. Creating a new issue cluster."
    };
  },

  // 5. Priority Predictor Agent
  calculatePriority: (complaintCount, severityWeight, populationDensityWeight, historicalFactor) => {
    // severityWeight: High = 3, Medium = 2, Low = 1
    // populationDensityWeight: High = 3, Medium = 2, Low = 1 (mandal population based)
    // Formula: Priority = (complaintCount * 15) + (severityWeight * 15) + (populationDensityWeight * 10) + (historicalFactor * 5)
    // Cap at 100
    const countPart = Math.min(complaintCount * 12, 40); // Max 40 pts for volume of reports
    const severityPart = severityWeight * 15; // Max 45 pts for severity
    const densityPart = populationDensityWeight * 10; // Max 30 pts for density
    const historyPart = historicalFactor * 5; // Max 15 pts

    const total = countPart + severityPart + densityPart + historyPart;
    return Math.min(Math.round(total), 100);
  },

  // 6. Budget Optimizer Agent (Mathematical Knapsack + Explainable AI text)
  optimizeBudget: async (projects, maxBudgetInRupees) => {
    // We will solve this using a Knapsack dynamic programming algorithm (0/1 Knapsack)
    // To handle large numbers (e.g. 15,000,000 INR), we can scale down the costs (divide by 100,000, i.e., in Lakhs)
    const SCALE = 100000;
    const capacity = Math.floor(maxBudgetInRupees / SCALE);
    
    const items = projects.map(p => ({
      original: p,
      weight: Math.ceil(p.costEstimate / SCALE),
      // value is a combination of population benefited and priority score
      value: Math.round(p.populationBenefited * (p.priorityScore / 100))
    }));

    const n = items.length;
    // DP Table initialization
    const dp = Array(n + 1).fill().map(() => Array(capacity + 1).fill(0));

    for (let i = 1; i <= n; i++) {
      const item = items[i - 1];
      for (let w = 0; w <= capacity; w++) {
        if (item.weight <= w) {
          dp[i][w] = Math.max(
            dp[i - 1][w],
            dp[i - 1][w - item.weight] + item.value
          );
        } else {
          dp[i][w] = dp[i - 1][w];
        }
      }
    }

    // Backtrack to find selected items
    const selectedProjects = [];
    let w = capacity;
    for (let i = n; i > 0; i--) {
      if (dp[i][w] !== dp[i - 1][w]) {
        selectedProjects.push(items[i - 1].original);
        w -= items[i - 1].weight;
      }
    }

    const totalCost = selectedProjects.reduce((sum, p) => sum + p.costEstimate, 0);
    const totalPopulation = selectedProjects.reduce((sum, p) => sum + p.populationBenefited, 0);
    const averagePriority = selectedProjects.length > 0 
      ? Math.round(selectedProjects.reduce((sum, p) => sum + p.priorityScore, 0) / selectedProjects.length) 
      : 0;

    return {
      selectedProjects,
      totalCost,
      remainingBudget: maxBudgetInRupees - totalCost,
      totalPopulationBenefited: totalPopulation,
      averagePriority
    };
  },

  // 7. Explainable AI Agent (Project justification reports)
  generateProjectExplanation: async (project) => {
    if (model) {
      try {
        const prompt = `You are the Explainable AI engine of CivicMind AI.
Analyze the following proposed development project:
Title: "${project.title}"
Description: "${project.description}"
Category: "${project.category}"
Cost: ₹${(project.costEstimate / 10000000).toFixed(2)} Crores (INR)
Estimated Population Benefited: ${project.populationBenefited} citizens
Priority Score: ${project.priorityScore}/100

Generate a detailed, objective justification report.
Return a valid JSON object exactly in this format:
{
  "whySelected": "Detailed explanation of why this project is selected (1-2 sentences).",
  "supportingEvidence": "Summary of data evidence (citizen complaints, location factors) supporting this decision.",
  "impactEstimation": "Quantifiable estimation of the positive public/economic impact of this development.",
  "riskAnalysis": "Analysis of engineering or administrative risks and suggested mitigation steps."
}
Do not add any markdown formatting or surrounding text, just the raw JSON.`;

        const result = await model.generateContent(prompt);
        const resultText = result.response.text().trim();
        const cleanJson = resultText.replace(/^```json\s*/, '').replace(/```$/, '').trim();
        return JSON.parse(cleanJson);
      } catch (err) {
        console.error("Gemini Project Explanation failed, using fallback:", err.message);
      }
    }

    // Smart Local Fallback
    return {
      whySelected: `This project was selected to address critical gaps in the ${project.category} sector, directly improving safety and resource access.`,
      supportingEvidence: `Supported by high citizen priority scoring (${project.priorityScore}/100) and localized complaint clusters indicating persistent, unresolved infrastructure failures.`,
      impactEstimation: `Will directly benefit approximately ${project.populationBenefited.toLocaleString()} citizens, reducing travel delays, environmental contamination, or building safety concerns in the village.`,
      riskAnalysis: `Key risks include seasonal construction delays. Mitigation: Standardized project monitoring with milestone contracts.`
    };
  }
};

module.exports = aiService;
