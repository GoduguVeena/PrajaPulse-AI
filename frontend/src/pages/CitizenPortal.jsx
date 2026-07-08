import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { apiService } from '../services/api';
import Timeline from '../components/Timeline';
import { AlertCircle, CheckCircle2, Mic, Image, MapPin, Send, HelpCircle, FileText, ChevronRight, Upload, Languages } from 'lucide-react';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'te', label: 'తెలుగు (Telugu)' },
  { code: 'hi', label: 'हिन्दी (Hindi)' },
  { code: 'ta', label: 'தமிழ் (Tamil)' },
  { code: 'kn', label: 'ಕನ್ನಡ (Kannada)' },
  { code: 'mr', label: 'मराठी (Marathi)' }
];

export default function CitizenPortal() {
  const { complaints, refreshData } = useApp();
  
  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [lang, setLang] = useState('en');
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaPreview, setMediaPreview] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [locationName, setLocationName] = useState('Main Bazar, Nandyal');
  const [latitude, setLatitude] = useState(15.4802);
  const [longitude, setLongitude] = useState(78.4872);

  // Submission pipeline states
  const [submitting, setSubmitting] = useState(false);
  const [pipelineStep, setPipelineStep] = useState(0); // 0: Idle, 1: Translating, 2: Parsing Category, 3: Deduplication/Clustering, 4: Recalculating Priorities, 5: Done
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  // Simulate Speech recognition
  const handleVoiceInput = () => {
    setIsRecording(true);
    setTimeout(() => {
      setIsRecording(false);
      if (lang === 'te') {
        setTitle('కాలువ పూడిక తీత కావాలి');
        setDescription('మా ఊరి కాలువలో చెత్త పేరుకుపోయింది. నీరు పొలాల్లోకి వెళ్లడం లేదు. దయచేసి బాగు చేయించండి.');
      } else if (lang === 'hi') {
        setTitle('प्राथमिक विद्यालय की छत की मरम्मत');
        setDescription('विद्यालय की छत से पानी टपक रहा है। बच्चों को बारिश में बहुत परेशानी होती है।');
      } else {
        setTitle('Blocked street drainage on Nandyal highway');
        setDescription('Heavy rainwater is blocking the road near the Gospadu crossing point. Water is logging up to 2 feet and causes accidents.');
      }
    }, 2000);
  };

  // Convert uploaded image to Base64
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMediaFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setMediaPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description) {
      setError('Please provide a title and detailed description.');
      return;
    }

    setError('');
    setSubmitting(true);
    setSuccess(false);

    // Dynamic Mock Pipeline steps for visual wow factor
    try {
      setPipelineStep(1); // Translation
      await new Promise(r => setTimeout(r, 800));

      setPipelineStep(2); // Parsing attributes
      await new Promise(r => setTimeout(r, 800));

      setPipelineStep(3); // Deduplication / Clustering
      await new Promise(r => setTimeout(r, 800));

      setPipelineStep(4); // Priority scoring
      await new Promise(r => setTimeout(r, 800));

      // Build submit object
      let mediaBase64 = '';
      let mediaMime = '';
      if (mediaPreview) {
        const parts = mediaPreview.split(',');
        mediaMime = parts[0].match(/:(.*?);/)[1];
        mediaBase64 = parts[1];
      }

      await apiService.submitComplaint({
        title,
        description,
        language: lang,
        location: {
          latitude,
          longitude,
          address: locationName,
          village: locationName.split(',')[0],
          mandal: 'Nandyal',
          district: 'Nandyal'
        },
        mediaBase64,
        mediaMime
      });

      setPipelineStep(5);
      await new Promise(r => setTimeout(r, 500));
      setSuccess(true);
      
      // Reset form
      setTitle('');
      setDescription('');
      setMediaFile(null);
      setMediaPreview('');
      refreshData();
    } catch (err) {
      setError('Failed to process complaint: ' + err.message);
    } finally {
      setSubmitting(false);
      setPipelineStep(0);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-violet-900/40 via-indigo-900/35 to-slate-900/40 border border-indigo-500/20 rounded-3xl p-6 md:p-8 mb-8 shadow-xl">
        <h1 className="text-2xl md:text-3xl font-extrabold text-white mb-2">
          Submit Your Constituency Priorities
        </h1>
        <p className="text-slate-300 text-sm max-w-2xl leading-relaxed">
          Report road issues, water leakages, school upgrades, or agricultural needs. 
          PrajaPulse AI translates, groups duplicates, and recommends verified projects directly to your local representative.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Submission Form */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-panel border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
            <h2 className="text-lg font-bold text-slate-100 mb-4 flex items-center space-x-2">
              <FileText className="h-5 w-5 text-indigo-400" />
              <span>Create New Complaint Report</span>
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Language Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 flex items-center space-x-1">
                  <Languages className="h-3.5 w-3.5 text-slate-500" />
                  <span>Choose Input Language</span>
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {LANGUAGES.map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => setLang(l.code)}
                      className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all ${
                        lang === l.code
                          ? 'bg-indigo-600/15 text-indigo-400 border-indigo-500'
                          : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title input */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Brief Title of the Issue
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={lang === 'te' ? 'ఉదాహరణ: మెయిన్ రోడ్డు మురుగు కాల్వ పూడిక తీత' : 'e.g. Broken water pipeline leak in Gospadu'}
                  className="block w-full px-4 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm transition-all"
                  required
                />
              </div>

              {/* Description input with Speech triggers */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-semibold text-slate-400">
                    Detailed Complaint Description
                  </label>
                  <button
                    type="button"
                    onClick={handleVoiceInput}
                    disabled={isRecording}
                    className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-tight uppercase border transition-all ${
                      isRecording
                        ? 'bg-rose-500/20 text-rose-400 border-rose-500 animate-pulse'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    <Mic className="h-3 w-3" />
                    <span>{isRecording ? 'Listening...' : 'Use Speech'}</span>
                  </button>
                </div>
                <textarea
                  rows="4"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={lang === 'te' ? 'సమస్య గురించి వివరంగా రాయండి. ఎక్కడ జరిగింది? ఎంత కాలంగా ఉంది?' : 'Describe the concern here. Please include street landmarks, severity detail, and its public impact.'}
                  className="block w-full px-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm transition-all resize-none"
                  required
                ></textarea>
              </div>

              {/* Location selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1 flex items-center space-x-1">
                    <MapPin className="h-3.5 w-3.5 text-indigo-400" />
                    <span>Location Address/Landmark</span>
                  </label>
                  <input
                    type="text"
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                    className="block w-full px-4 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  />
                </div>
                {/* Coordinates picker Simulation */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-1">Latitude</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={latitude}
                      onChange={(e) => setLatitude(parseFloat(e.target.value))}
                      className="block w-full px-3 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-slate-300 text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-1">Longitude</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={longitude}
                      onChange={(e) => setLongitude(parseFloat(e.target.value))}
                      className="block w-full px-3 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-slate-300 text-xs focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Image Drag and Drop */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1 flex items-center space-x-1">
                  <Image className="h-3.5 w-3.5 text-indigo-400" />
                  <span>Upload Image Evidence (Optional)</span>
                </label>
                <div className="border-2 border-dashed border-slate-800 hover:border-indigo-500/50 rounded-xl p-4 transition-all bg-slate-950/30 flex flex-col items-center justify-center text-center cursor-pointer relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  {mediaPreview ? (
                    <div className="relative">
                      <img src={mediaPreview} alt="Preview" className="max-h-24 rounded-lg object-cover" />
                      <button
                        type="button"
                        onClick={() => { setMediaFile(null); setMediaPreview(''); }}
                        className="absolute -top-2 -right-2 bg-rose-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <>
                      <Upload className="h-6 w-6 text-slate-500 mb-1.5" />
                      <span className="text-xs font-semibold text-slate-400">Click to upload photo</span>
                      <span className="text-[10px] text-slate-600 mt-0.5">JPEG, PNG up to 5MB. Checked by Gemini Vision</span>
                    </>
                  )}
                </div>
              </div>

              {error && <div className="text-xs font-semibold text-rose-400 bg-rose-500/10 p-3 rounded-lg border border-rose-500/15">{error}</div>}
              {success && <div className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 p-3 rounded-lg border border-emerald-500/15">Complaint processed and AI-clustered successfully!</div>}

              {/* Submit trigger */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-indigo-600/10 flex items-center justify-center space-x-2 text-sm disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? 'Running AI Engine Pipeline...' : 'Analyze & Submit Prioritized Issue'}</span>
              </button>
            </form>

            {/* AI PIPELINE VISUALIZATION STEPS */}
            {submitting && (
              <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
                <div className="w-12 h-12 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mb-4"></div>
                <h3 className="font-bold text-slate-200 text-sm mb-4">Processing Citizen Complaint</h3>
                <div className="space-y-2.5 max-w-xs w-full text-left text-xs">
                  <div className="flex items-center justify-between">
                    <span className={pipelineStep >= 1 ? 'text-indigo-400 font-bold' : 'text-slate-600'}>1. Language translation agent</span>
                    {pipelineStep > 1 && <span className="text-emerald-400">✓</span>}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={pipelineStep >= 2 ? 'text-indigo-400 font-bold' : 'text-slate-600'}>2. Complaint categorizing agent</span>
                    {pipelineStep > 2 && <span className="text-emerald-400">✓</span>}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={pipelineStep >= 3 ? 'text-indigo-400 font-bold' : 'text-slate-600'}>3. Semantic duplicate deduplication</span>
                    {pipelineStep > 3 && <span className="text-emerald-400">✓</span>}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={pipelineStep >= 4 ? 'text-indigo-400 font-bold' : 'text-slate-600'}>4. Recalculating priority score</span>
                    {pipelineStep > 4 && <span className="text-emerald-400">✓</span>}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Track Submitted Issues */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel border-slate-800 rounded-2xl p-6 shadow-xl max-h-[640px] overflow-y-auto">
            <h2 className="text-lg font-bold text-slate-100 mb-4 flex items-center space-x-2">
              <FileText className="h-5 w-5 text-indigo-400" />
              <span>Track Your Complaints</span>
            </h2>

            <div className="space-y-3">
              {complaints.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-xs">
                  No issues submitted from this profile yet.
                </div>
              ) : (
                complaints.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => setSelectedComplaint(c)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      selectedComplaint?.id === c.id
                        ? 'bg-indigo-950/20 border-indigo-500'
                        : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1.5">
                      <h4 className="font-bold text-slate-200 text-xs truncate max-w-[180px]">{c.title}</h4>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold tracking-tight uppercase ${
                        c.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        c.status === 'approved' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                        'bg-slate-800 text-slate-400'
                      }`}>
                        {c.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 line-clamp-1 mb-2">{c.description}</p>
                    <div className="flex justify-between items-center text-[9px] text-slate-500">
                      <span>Mandal: <strong className="text-slate-400">{c.location.mandal}</strong></span>
                      <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* ACTIVE COMPLAINT MODAL DETAILS */}
          {selectedComplaint && (
            <div className="glass-panel border-indigo-500/30 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider block mb-1">
                    {selectedComplaint.aiAnalysis.category}
                  </span>
                  <h3 className="font-bold text-slate-100 text-base">{selectedComplaint.title}</h3>
                </div>
                <button
                  onClick={() => setSelectedComplaint(null)}
                  className="text-slate-500 hover:text-slate-300 font-bold"
                >
                  ×
                </button>
              </div>

              {/* English Translation section */}
              {selectedComplaint.language !== 'en' && (
                <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-900">
                  <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1 flex items-center space-x-1">
                    <span>AI TRANSLATION (From {selectedComplaint.translation.detectedLanguage})</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed italic">
                    "{selectedComplaint.translation.englishText}"
                  </p>
                </div>
              )}

              {/* Structured AI Analysis */}
              <div className="grid grid-cols-2 gap-2 text-[10px] bg-slate-950/40 p-3 rounded-xl border border-slate-900/60">
                <div>Priority Score: <span className="text-rose-400 font-bold block">{selectedComplaint.priorityScore}/100</span></div>
                <div>Responsible Department: <span className="text-slate-300 font-semibold block">{selectedComplaint.aiAnalysis.department}</span></div>
                <div>Urgency Severity: <span className="text-slate-300 block">{selectedComplaint.aiAnalysis.urgency}</span></div>
                <div>Village Location: <span className="text-slate-300 block">{selectedComplaint.location.village}</span></div>
              </div>

              {/* Timeline Track step */}
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Development Status Timeline</span>
                <Timeline currentStatus={selectedComplaint.status} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
