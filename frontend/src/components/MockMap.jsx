import React, { useState } from 'react';
import { MapPin, Info, AlertTriangle, Layers, Eye } from 'lucide-react';

// Mandal shapes represented as SVG paths inside a bounding box
// Designed to look like a realistic constituency layout
const MANDALS = [
  {
    id: 'm_nandyal',
    name: 'Nandyal Town',
    path: 'M 100,100 L 220,80 L 260,180 L 150,220 Z',
    center: { x: 170, y: 140 },
    population: 210000,
    area: '42 sq km',
    colorClass: 'fill-indigo-600/30 stroke-indigo-500/70 hover:fill-indigo-500/50'
  },
  {
    id: 'm_gospadu',
    name: 'Gospadu',
    path: 'M 150,220 L 260,180 L 320,280 L 200,320 L 130,280 Z',
    center: { x: 210, y: 260 },
    population: 68000,
    area: '118 sq km',
    colorClass: 'fill-violet-600/20 stroke-violet-500/50 hover:fill-violet-500/40'
  },
  {
    id: 'm_mahanandi',
    name: 'Mahanandi',
    path: 'M 220,80 L 350,60 L 380,180 L 260,180 Z',
    center: { x: 300, y: 120 },
    population: 52000,
    area: '160 sq km',
    colorClass: 'fill-blue-600/25 stroke-blue-500/50 hover:fill-blue-500/40'
  },
  {
    id: 'm_panyam',
    name: 'Panyam',
    path: 'M 40,60 L 100,100 L 150,220 L 130,280 L 30,180 Z',
    center: { x: 90, y: 160 },
    population: 145000,
    area: '240 sq km',
    colorClass: 'fill-indigo-600/25 stroke-indigo-500/50 hover:fill-indigo-500/40'
  }
];

export default function MockMap({ clusters = [], onSelectCluster = null }) {
  const [selectedMandal, setSelectedMandal] = useState(null);
  const [activeCluster, setActiveCluster] = useState(null);
  const [mapMode, setMapMode] = useState('markers'); // 'markers' | 'heatmap'

  // Map database categories to color codes
  const getCategoryColor = (category) => {
    switch (category) {
      case 'Road & Drainage Infrastructure': return '#f43f5e'; // Rose
      case 'Water & Sanitation': return '#06b6d4'; // Cyan
      case 'Education Infrastructure': return '#fb923c'; // Orange
      case 'Agriculture & Irrigation': return '#10b981'; // Emerald
      default: return '#8b5cf6'; // Violet
    }
  };

  const handleMandalClick = (mandal) => {
    setSelectedMandal(mandal);
    setActiveCluster(null);
  };

  const handleClusterClick = (cluster, e) => {
    e.stopPropagation();
    setActiveCluster(cluster);
    setSelectedMandal(null);
    if (onSelectCluster) {
      onSelectCluster(cluster);
    }
  };

  const closePopup = () => {
    setSelectedMandal(null);
    setActiveCluster(null);
  };

  // Convert cluster coords dynamically to map position
  const getClusterPixelCoords = (lat, lng) => {
    // Lat range: 15.4 to 15.55
    // Lng range: 78.3 to 78.65
    // Map bounds: width=400, height=360
    const latMin = 15.40;
    const latMax = 15.55;
    const lngMin = 78.30;
    const lngMax = 78.65;

    const x = ((lng - lngMin) / (lngMax - lngMin)) * 340 + 30;
    const y = 360 - (((lat - latMin) / (latMax - latMin)) * 300 + 30);
    return { x: Math.min(Math.max(x, 20), 380), y: Math.min(Math.max(y, 20), 340) };
  };

  return (
    <div className="relative w-full h-[400px] bg-slate-950/80 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
      {/* Map Control Overlay */}
      <div className="absolute top-4 left-4 z-10 flex space-x-2 bg-slate-900/90 border border-slate-800 p-1.5 rounded-lg backdrop-blur-md">
        <button
          onClick={() => setMapMode('markers')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
            mapMode === 'markers' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <MapPin className="h-3.5 w-3.5" />
          <span>Markers</span>
        </button>
        <button
          onClick={() => setMapMode('heatmap')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
            mapMode === 'heatmap' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Heatmap</span>
        </button>
      </div>

      {/* Map Legend */}
      <div className="absolute bottom-4 left-4 z-10 bg-slate-900/90 border border-slate-800 p-3 rounded-xl backdrop-blur-md text-[10px] text-slate-400 space-y-1.5 hidden md:block">
        <div className="font-bold text-slate-300 uppercase tracking-wider mb-1">Issue Category</div>
        <div className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{backgroundColor: '#f43f5e'}}></span><span>Roads & Drainage</span></div>
        <div className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{backgroundColor: '#06b6d4'}}></span><span>Water & Sanitation</span></div>
        <div className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{backgroundColor: '#fb923c'}}></span><span>Education</span></div>
        <div className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{backgroundColor: '#10b981'}}></span><span>Agriculture & Canal</span></div>
      </div>

      {/* SVG Canvas Map */}
      <svg
        viewBox="0 0 400 360"
        className="w-full h-full cursor-grab active:cursor-grabbing transition-transform"
        onClick={closePopup}
      >
        {/* Render Mandals */}
        <g id="mandals">
          {MANDALS.map((mandal) => (
            <path
              key={mandal.id}
              d={mandal.path}
              className={`cursor-pointer transition-all duration-300 ${mandal.colorClass} stroke-2`}
              onClick={(e) => {
                e.stopPropagation();
                handleMandalClick(mandal);
              }}
            />
          ))}
        </g>

        {/* Heatmap Overlay (simulated overlay) */}
        {mapMode === 'heatmap' && (
          <g id="heatmap" style={{ opacity: 0.6 }}>
            {clusters.map((cluster) => {
              const pos = getClusterPixelCoords(cluster.location.latitude, cluster.location.longitude);
              return (
                <circle
                  key={`heat-${cluster.id}`}
                  cx={pos.x}
                  cy={pos.y}
                  r="30"
                  fill="url(#heatGradient)"
                  className="animate-pulse"
                />
              );
            })}
          </g>
        )}

        {/* Mandal Labels */}
        <g id="labels" className="pointer-events-none select-none">
          {MANDALS.map((mandal) => (
            <text
              key={`label-${mandal.id}`}
              x={mandal.center.x}
              y={mandal.center.y}
              className="text-[9px] fill-slate-300 font-bold text-center"
              textAnchor="middle"
            >
              {mandal.name}
            </text>
          ))}
        </g>

        {/* Render Cluster Pins (only in markers mode) */}
        {mapMode === 'markers' && (
          <g id="pins">
            {clusters.map((cluster) => {
              const pos = getClusterPixelCoords(cluster.location.latitude, cluster.location.longitude);
              const color = getCategoryColor(cluster.category);
              const isActive = activeCluster?.id === cluster.id;
              
              return (
                <g
                  key={`pin-${cluster.id}`}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  className="cursor-pointer"
                  onClick={(e) => handleClusterClick(cluster, e)}
                >
                  {/* Outer Pulsing Ring */}
                  <circle
                    cx="0"
                    cy="0"
                    r={isActive ? "10" : "6"}
                    fill={color}
                    opacity="0.3"
                    className="animate-ping"
                  />
                  {/* Pin Node */}
                  <circle
                    cx="0"
                    cy="0"
                    r={isActive ? "7" : "4.5"}
                    fill={color}
                    stroke="#ffffff"
                    strokeWidth="1.5"
                    className="transition-all hover:scale-125"
                  />
                </g>
              );
            })}
          </g>
        )}

        {/* Definitions for Gradients */}
        <defs>
          <radialGradient id="heatGradient">
            <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#fb7185" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#fda4af" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>

      {/* POPUP INFORMATION MODAL OVERLAY */}
      {selectedMandal && (
        <div className="absolute bottom-4 right-4 z-20 w-64 bg-slate-900/95 border border-slate-800 p-4 rounded-xl shadow-2xl backdrop-blur-md text-xs">
          <div className="flex justify-between items-start mb-2">
            <h4 className="font-bold text-slate-100 text-sm">{selectedMandal.name} Mandal</h4>
            <button onClick={closePopup} className="text-slate-500 hover:text-slate-300">×</button>
          </div>
          <div className="space-y-1.5 text-slate-400">
            <div className="flex justify-between"><span>Population:</span><span className="text-slate-200 font-semibold">{selectedMandal.population.toLocaleString()}</span></div>
            <div className="flex justify-between"><span>Geographic Area:</span><span className="text-slate-200">{selectedMandal.area}</span></div>
            <div className="flex justify-between"><span>Active Clusters:</span><span className="text-slate-200 font-semibold">{clusters.filter(c => c.location.mandal === selectedMandal.name).length}</span></div>
          </div>
        </div>
      )}

      {activeCluster && (
        <div className="absolute bottom-4 right-4 z-20 w-72 bg-slate-900/95 border border-slate-800 p-4 rounded-xl shadow-2xl backdrop-blur-md text-xs">
          <div className="flex justify-between items-start mb-2">
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{backgroundColor: getCategoryColor(activeCluster.category)}}></span>
              <h4 className="font-bold text-slate-100 text-sm truncate max-w-[180px]">{activeCluster.title}</h4>
            </div>
            <button onClick={closePopup} className="text-slate-500 hover:text-slate-300 font-bold">×</button>
          </div>
          <p className="text-slate-400 mb-3 line-clamp-2">{activeCluster.description}</p>
          <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400 mb-3 bg-slate-950/50 p-2 rounded-lg">
            <div>Priority Score: <span className="text-rose-400 font-bold block">{activeCluster.priorityScore}/100</span></div>
            <div>Mandal: <span className="text-slate-200 font-semibold block">{activeCluster.location.mandal}</span></div>
            <div>Reports Count: <span className="text-indigo-400 font-semibold block">{activeCluster.complaintIds.length} complaints</span></div>
            <div>Status: <span className="text-slate-200 uppercase block">{activeCluster.status}</span></div>
          </div>
          {onSelectCluster && (
            <button
              onClick={() => onSelectCluster(activeCluster)}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-1.5 rounded transition-colors text-center block"
            >
              Analyze Cluster
            </button>
          )}
        </div>
      )}
    </div>
  );
}
