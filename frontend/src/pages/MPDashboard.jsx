import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { apiService } from '../services/api';
import MockMap from '../components/MockMap';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Layers, ShieldAlert, Sparkles, Sliders, DollarSign, Users, Award, Hammer, CheckCircle, TrendingUp, ChevronRight, FileSpreadsheet, MapPin } from 'lucide-react';

export default function MPDashboard() {
  const {
    user,
    complaints,
    clusters,
    projects,
    mandalRankings,
    departmentWorkload,
    refreshData,
    activeBudget,
    setActiveBudget,
    optimizationResult
  } = useApp();

  // Active view states
  const [activeTab, setActiveTab] = useState('optimizer'); // 'optimizer' | 'analytics' | 'management'
  const [selectedCluster, setSelectedCluster] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectTab, setProjectTab] = useState('details'); // 'details' | 'ai'

  // Propose project states
  const [proposing, setProposing] = useState(false);
  const [projectTitle, setProjectTitle] = useState('');
  const [projectCost, setProjectCost] = useState('');
  const [projectPop, setProjectPop] = useState('');
  const [projectDesc, setProjectDesc] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);

  // Trigger project proposal with Gemini Explanation
  const handleProposeProject = async (e) => {
    e.preventDefault();
    if (!selectedCluster || !projectTitle || !projectCost || !projectPop) return;

    setAiGenerating(true);
    try {
      await apiService.proposeProject({
        title: projectTitle,
        description: projectDesc,
        category: selectedCluster.category,
        department: selectedCluster.department,
        costEstimate: parseInt(projectCost),
        populationBenefited: parseInt(projectPop),
        clusterId: selectedCluster.id
      });
      
      // Reset form
      setProjectTitle('');
      setProjectCost('');
      setProjectPop('');
      setProjectDesc('');
      setProposing(false);
      setSelectedCluster(null);
      refreshData();
    } catch (err) {
      console.error("Failed to propose project:", err.message);
    } finally {
      setAiGenerating(false);
    }
  };

  // Change project status (Approve or Complete)
  const handleUpdateProjectStatus = async (projectId, status) => {
    try {
      await apiService.updateProjectStatus(projectId, status);
      refreshData();
      if (selectedProject?.id === projectId) {
        setSelectedProject(prev => ({ ...prev, status }));
      }
    } catch (err) {
      console.error("Error updating project status:", err.message);
    }
  };

  // Convert numbers to INR format (Lakhs / Crores)
  const formatCurrency = (value) => {
    if (value >= 10000000) {
      return `₹${(value / 10000000).toFixed(2)} Cr`;
    }
    return `₹${(value / 100000).toFixed(1)} Lakhs`;
  };

  // Prepare chart data for department workloads
  const chartData = departmentWorkload.map(d => ({
    name: d.department.split(' ')[0] || d.department,
    Total: d.total,
    Pending: d.pending,
    Resolved: d.resolved
  }));

  const COLORS = ['#6366f1', '#10b981', '#fb923c', '#06b6d4', '#f43f5e'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Dashboard Sub-nav Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-100 flex items-center space-x-2">
            <span>Constituency Control Center</span>
            <span className="text-xs bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold">Nandyal</span>
          </h1>
          <p className="text-slate-400 text-xs mt-1">Geospatial hotspots, AI optimization, and explainable priority planning</p>
        </div>

        {/* View Switcher */}
        <div className="flex space-x-1.5 mt-4 sm:mt-0 bg-slate-900/60 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('optimizer')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'optimizer' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Budget Optimizer
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'analytics' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Priority Analytics
          </button>
          <button
            onClick={() => setActiveTab('management')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'management' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Issues & Clusters
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT COLUMN: Map & Interactive Controls */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-panel border-slate-800 rounded-2xl p-5 shadow-xl">
            <h2 className="text-sm font-bold text-slate-300 mb-3 flex items-center justify-between">
              <span>Geospatial Hotspots & Clusters</span>
              <span className="text-[10px] text-indigo-400 font-semibold uppercase tracking-widest animate-pulse flex items-center space-x-1">
                <MapPin className="h-3 w-3" />
                <span>Nandyal District</span>
              </span>
            </h2>
            <MockMap
              clusters={clusters}
              onSelectCluster={(cluster) => {
                setSelectedCluster(cluster);
                // Open propose panel automatically if they clicked analyze
                setProposing(true);
              }}
            />
          </div>

          {/* ACTIVE VIEW TAB CONTENT */}
          {activeTab === 'optimizer' && (
            <div className="glass-panel border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-3 sm:space-y-0">
                <div className="flex items-center space-x-2">
                  <div className="bg-indigo-500/10 p-2 rounded-xl text-indigo-400 border border-indigo-500/20">
                    <Sliders className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-100 text-base">MPLADS Budget Allocation</h3>
                    <p className="text-[10px] text-slate-400">Drag to allocate funds. AI auto-recommends highest impact combo.</p>
                  </div>
                </div>
                {/* Budget Slider Input */}
                <div className="text-right w-full sm:w-auto">
                  <div className="text-lg font-black text-emerald-400">{formatCurrency(activeBudget)}</div>
                  <input
                    type="range"
                    min="10000000" // 1 Crore
                    max="50000000" // 5 Crore
                    step="5000000"  // 50 Lakhs
                    value={activeBudget}
                    onChange={(e) => setActiveBudget(parseInt(e.target.value))}
                    className="w-40 accent-emerald-500 bg-slate-800 rounded-lg cursor-pointer h-1.5"
                  />
                </div>
              </div>

              {/* Optimization Result Grid Summary */}
              {optimizationResult && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-900">
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 font-semibold uppercase block">Projects Recommended</span>
                    <span className="text-xl font-bold text-slate-200">{optimizationResult.selectedProjects.length}</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 font-semibold uppercase block">Funds Allocated</span>
                    <span className="text-xl font-bold text-emerald-400">{formatCurrency(optimizationResult.totalCost)}</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 font-semibold uppercase block">Remaining Funds</span>
                    <span className="text-xl font-bold text-slate-400">{formatCurrency(optimizationResult.remainingBudget)}</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 font-semibold uppercase block">Estimated Beneficiaries</span>
                    <span className="text-xl font-bold text-indigo-400">{(optimizationResult.totalPopulationBenefited).toLocaleString()}</span>
                  </div>
                </div>
              )}

              {/* Recommended Projects List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">AI Recommended Project Portfolio</h4>
                {optimizationResult?.selectedProjects.length === 0 ? (
                  <div className="text-center py-8 text-slate-600 text-xs">
                    Increase the budget to include proposed projects.
                  </div>
                ) : (
                  optimizationResult?.selectedProjects.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => { setSelectedProject(p); setProjectTab('details'); }}
                      className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                        selectedProject?.id === p.id
                          ? 'bg-indigo-950/20 border-indigo-500'
                          : 'bg-slate-900/30 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center space-x-1.5">
                          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded-full uppercase tracking-wider font-extrabold">AI Selected</span>
                          <span className="text-xs font-bold text-slate-200">{p.title}</span>
                        </div>
                        <div className="flex space-x-3 text-[10px] text-slate-500">
                          <span>Cost: <strong className="text-slate-400">{formatCurrency(p.costEstimate)}</strong></span>
                          <span>Population: <strong className="text-slate-400">{p.populationBenefited.toLocaleString()}</strong></span>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-slate-600" />
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="glass-panel border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
              <h3 className="font-bold text-slate-100 text-sm">Department Workload Distribution</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} />
                    <YAxis stroke="#94a3b8" fontSize={9} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }} />
                    <Bar dataKey="Resolved" stackId="a" fill="#10b981" />
                    <Bar dataKey="Pending" stackId="a" fill="#6366f1" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Mandal Rankings Grid */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Mandal Priority Rankings</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {mandalRankings.map((m, index) => (
                    <div key={m.mandal} className="p-3 bg-slate-900/40 border border-slate-800 rounded-xl flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-slate-200">
                          <span className="text-indigo-400 font-black mr-1.5">{index + 1}.</span>
                          {m.mandal}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          Top Category: <span className="text-slate-400">{m.topCategory}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-bold text-slate-300">{m.complaintCount} reports</div>
                        <div className="text-[10px] text-rose-400 font-bold">Priority: {m.averagePriority}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'management' && (
            <div className="glass-panel border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="font-bold text-slate-100 text-sm">Active Issue Clusters</h3>
              <div className="space-y-3">
                {clusters.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => { setSelectedCluster(c); setProposing(true); }}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      selectedCluster?.id === c.id
                        ? 'bg-indigo-950/20 border-indigo-500'
                        : 'bg-slate-900/30 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="text-xs font-bold text-slate-200">{c.title}</h4>
                      <span className="text-[10px] font-bold text-rose-400">{c.priorityScore}/100</span>
                    </div>
                    <p className="text-[10px] text-slate-400 line-clamp-2 mb-2">{c.description}</p>
                    <div className="flex justify-between items-center text-[9px] text-slate-500">
                      <span>Mandal: <strong className="text-slate-400">{c.location.mandal}</strong></span>
                      <span>Complaints: <strong className="text-indigo-400">{c.complaintIds.length}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Project Details & Explainable AI reports */}
        <div className="lg:col-span-5 space-y-6">
          {/* PROPOSE DEVELOPMENT PROJECT DIALOG */}
          {proposing && selectedCluster && (
            <div className="glass-panel border-indigo-500/30 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider block mb-1">
                    Cluster Priority: {selectedCluster.priorityScore}/100
                  </span>
                  <h3 className="font-bold text-slate-100 text-base">Propose Constituency Project</h3>
                </div>
                <button onClick={() => { setProposing(false); setSelectedCluster(null); }} className="text-slate-500 hover:text-slate-300 font-bold">×</button>
              </div>

              <form onSubmit={handleProposeProject} className="space-y-3.5">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 mb-1">Project Work Title</label>
                  <input
                    type="text"
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    placeholder="e.g. Concrete Lining of Gospadu Irrigation Canal"
                    className="block w-full px-3 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1">Cost Estimate (INR)</label>
                    <input
                      type="number"
                      value={projectCost}
                      onChange={(e) => setProjectCost(e.target.value)}
                      placeholder="e.g. 15000000"
                      className="block w-full px-3 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1">Benefited Population</label>
                    <input
                      type="number"
                      value={projectPop}
                      onChange={(e) => setProjectPop(e.target.value)}
                      placeholder="e.g. 35000"
                      className="block w-full px-3 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 mb-1">Physical Description</label>
                  <textarea
                    rows="2"
                    value={projectDesc}
                    onChange={(e) => setProjectDesc(e.target.value)}
                    placeholder="Provide details on construction material, distance, or site parameters."
                    className="block w-full px-3 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-slate-200 text-xs resize-none"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={aiGenerating}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-xl transition-all text-xs flex items-center justify-center space-x-1.5 disabled:opacity-50"
                >
                  <Sparkles className="h-4 w-4 text-emerald-300" />
                  <span>{aiGenerating ? 'Writing Explainable AI Justification...' : 'Analyze & Add to Project Pool'}</span>
                </button>
              </form>
            </div>
          )}

          {/* PROJECT EXPLAINABLE AI DETAIL CONTAINER */}
          {selectedProject && (
            <div className="glass-panel border-indigo-500/20 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] text-slate-500 font-semibold block">{selectedProject.category}</span>
                  <h3 className="font-bold text-slate-100 text-base">{selectedProject.title}</h3>
                </div>
                <button onClick={() => setSelectedProject(null)} className="text-slate-500 hover:text-slate-300 font-bold">×</button>
              </div>

              {/* Status workflow */}
              <div className="flex justify-between items-center text-[10px] text-slate-400 bg-slate-950/40 p-2.5 rounded-xl border border-slate-900">
                <div>Status: <strong className="text-indigo-400 uppercase">{selectedProject.status}</strong></div>
                {/* Actionable buttons */}
                {selectedProject.status === 'proposed' && (
                  <button
                    onClick={() => handleUpdateProjectStatus(selectedProject.id, 'approved')}
                    className="bg-emerald-600/10 text-emerald-400 hover:bg-emerald-600 hover:text-white px-2.5 py-1 rounded font-bold border border-emerald-500/20 transition-all"
                  >
                    Approve Project
                  </button>
                )}
                {selectedProject.status === 'approved' && (
                  <button
                    onClick={() => handleUpdateProjectStatus(selectedProject.id, 'executing')}
                    className="bg-indigo-600/10 text-indigo-400 hover:bg-indigo-600 hover:text-white px-2.5 py-1 rounded font-bold border border-indigo-500/20 transition-all animate-pulse"
                  >
                    Start Construction
                  </button>
                )}
                {selectedProject.status === 'executing' && (
                  <button
                    onClick={() => handleUpdateProjectStatus(selectedProject.id, 'completed')}
                    className="bg-emerald-600/10 text-emerald-400 hover:bg-emerald-600 hover:text-white px-2.5 py-1 rounded font-bold border border-emerald-500/20 transition-all"
                  >
                    Complete & Verify
                  </button>
                )}
              </div>

              {/* Tabs for details vs explainable AI report */}
              <div className="flex space-x-2 border-b border-slate-800 pb-2">
                <button
                  onClick={() => setProjectTab('details')}
                  className={`text-xs font-semibold pb-1.5 border-b-2 px-1 transition-all ${
                    projectTab === 'details' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Core Info
                </button>
                <button
                  onClick={() => setProjectTab('ai')}
                  className={`text-xs font-semibold pb-1.5 border-b-2 px-1 transition-all flex items-center space-x-1 ${
                    projectTab === 'ai' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-500 hover:text-slate-300'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Explainable AI Report</span>
                </button>
              </div>

              {projectTab === 'details' && (
                <div className="space-y-4">
                  <p className="text-xs text-slate-400 leading-relaxed">{selectedProject.description}</p>
                  <div className="grid grid-cols-2 gap-3 text-xs bg-slate-950/30 p-3 rounded-xl border border-slate-900/60">
                    <div className="flex items-center space-x-2">
                      <DollarSign className="h-4 w-4 text-emerald-400" />
                      <div>
                        <span className="text-[10px] text-slate-500 block">Est. Cost</span>
                        <strong className="text-slate-200">{formatCurrency(selectedProject.costEstimate)}</strong>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Users className="h-4 w-4 text-indigo-400" />
                      <div>
                        <span className="text-[10px] text-slate-500 block">Beneficiaries</span>
                        <strong className="text-slate-200">{selectedProject.populationBenefited.toLocaleString()} citizens</strong>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 col-span-2 border-t border-slate-900 pt-2">
                      <Award className="h-4 w-4 text-rose-400" />
                      <div>
                        <span className="text-[10px] text-slate-500 block">Priority Weight</span>
                        <strong className="text-slate-200">{selectedProject.priorityScore}/100 (High Priority)</strong>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {projectTab === 'ai' && selectedProject.aiExplanation && (
                <div className="space-y-3.5 text-xs text-slate-300">
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Decision Rationale</span>
                    <p className="leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-900">
                      {selectedProject.aiExplanation.whySelected}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Data Evidence & Signals</span>
                    <p className="leading-relaxed bg-slate-950/30 p-2.5 rounded-lg">
                      {selectedProject.aiExplanation.supportingEvidence}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Public Impact Prediction</span>
                    <p className="leading-relaxed bg-slate-950/30 p-2.5 rounded-lg">
                      {selectedProject.aiExplanation.impactEstimation}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Risks & Mitigations</span>
                    <p className="leading-relaxed bg-slate-950/30 p-2.5 rounded-lg text-rose-400/90">
                      {selectedProject.aiExplanation.riskAnalysis}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
