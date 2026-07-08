# CivicMind AI (PrajaPulse-AI)
### AI-Powered Constituency Intelligence & Decision Support Platform

CivicMind AI is a full-stack, state-of-the-art decision-support platform that transforms scattered citizen feedback into actionable constituency development recommendations. Built for Members of Parliament (MPs) and local district administrators, it centralizes community feedback, uses Generative AI to parse issues and group duplicates, ranks priorities, and optimizes developmental budget allocation.

---

## 🚀 Key Features

1. **Multilingual Access Gate**: Citizens submit complaints in English, Telugu, Hindi, Tamil, Kannada, or Marathi. AI translates and preserves original text.
2. **AI Complaint Parser**: Automatically parses categories, departments, severity levels, and sentiments using Gemini.
3. **Geospatial Hotspots Map**: Visualizes issue clusters, density maps, and infrastructure gaps interactively.
4. **Knapsack Budget Optimizer**: Resolves the optimal combination of proposed projects matching a constituency's budget limit (e.g. ₹5 Crore).
5. **Explainable AI Justifications**: Automatically generates data-driven reasons, safety evidence, and risk analysis for proposed developmental works.

---

## 🛠️ Technology Stack

- **Frontend**: React (Vite), Tailwind CSS, Material UI, Recharts, Lucide Icons
- **Backend**: Node.js, Express.js, Morgan logger
- **AI Engine**: Google Gemini API (`gemini-1.5-flash`), Google Gen AI SDK
- **Database / Analytics**: Firebase Authentication, Firestore, Google BigQuery

---

## 📦 Directory Structure

```
PrajaPulse-AI/
├── frontend/                 # React UI + Tailwind (Vite build)
│   ├── src/
│   │   ├── components/       # Stepper Timelines, Interactive Maps
│   │   ├── context/          # Global App State & Session Context
│   │   ├── pages/            # Login, Citizen Portal, MP Control Panel
│   │   └── services/         # API Gate clients
├── backend/                  # Node.js API Gateway
│   ├── src/
│   │   ├── config/           # Environment and client initializers
│   │   ├── data/             # Seeding records and local DB backup
│   │   ├── routes/           # REST endpoints
│   │   └── services/         # DB gateways & Gemini AI Agent orchestrators
└── README.md                 # System Manual
```

---

## ⚙️ Quick Start

CivicMind AI is designed to support a **zero-configuration local sandbox mode** with file-based JSON persistence and local AI engines. This ensures immediate offline testability for developers and reviewers.

### 1. Prerequisites
Make sure you have [Node.js (v18+)](https://nodejs.org/) installed.

### 2. Set Up the Backend
1. Open a terminal and navigate to the `backend` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. (Optional) Edit the `backend/.env` file:
   - Provide a `GEMINI_API_KEY` to enable live Gemini translation and parsing.
   - Provide Firebase variables to synchronize with a cloud Firestore.
   *If left empty, the application uses local JSON database and smart mock AI algorithms.*
4. Start the server:
   ```bash
   npm run dev
   ```
   The backend will boot up at `http://localhost:5000`.

### 3. Set Up the Frontend
1. Open a new terminal and navigate to the `frontend` folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   Open the browser at the URL shown in the output (usually `http://localhost:5173`).

---

## 🧑‍💻 How to Test the Demo Personas

On the Login screen, click on any of the quick-login preset cards:
- **Citizen (Ramesh Kumar)**: Submit complaints in Telugu or Hindi. Attach an image. Watch the live AI pipeline parse the complaint. View your complaints and track their progress timeline.
- **District Collector (Anupama Anjali, IAS)**: Hover over mandals to see reports density. Propose a project for an unresolved cluster. Inspect department workloads.
- **Member of Parliament (Dr. Shashi Tharoor)**: Adjust the constituency budget slider. Inspect the AI-optimized portfolio of projects. View the **Explainable AI justification reports** (rationale, risks, evidence) for each project. Click "Approve Project" or "Complete Work" to automatically update the progress timelines for all linked citizen complaints!
