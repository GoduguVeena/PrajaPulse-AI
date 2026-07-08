import React from 'react';
import { CheckCircle2, Circle, Clock, Hammer, Check } from 'lucide-react';

const STEPS = [
  { key: 'submitted', label: 'Submitted', desc: 'Received by CivicMind AI' },
  { key: 'clustered', label: 'AI Clustered', desc: 'Deduplicated & Merged' },
  { key: 'proposed', label: 'Proposed', desc: 'Added to Project Pool' },
  { key: 'approved', label: 'Approved', desc: 'MPLADS Budget Allocated' },
  { key: 'work_started', label: 'Executing', desc: 'Physical Works Started' },
  { key: 'completed', label: 'Completed', desc: 'Development Verified' }
];

export default function Timeline({ currentStatus }) {
  // Convert standard DB state into our step index
  const getActiveIndex = (status) => {
    switch (status) {
      case 'submitted': return 0;
      case 'clustered': return 1;
      case 'proposed': return 2;
      case 'approved': return 3;
      case 'work_started': case 'executing': return 4;
      case 'completed': case 'resolved': return 5;
      default: return 0;
    }
  };

  const activeIndex = getActiveIndex(currentStatus);

  return (
    <div className="w-full py-4">
      {/* Mobile Vertical Timeline */}
      <div className="flex flex-col space-y-4 md:hidden">
        {STEPS.map((step, index) => {
          const isDone = index < activeIndex;
          const isCurrent = index === activeIndex;
          const isFuture = index > activeIndex;

          return (
            <div key={step.key} className="flex items-start space-x-3">
              <div className="flex flex-col items-center">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center border text-[10px] font-bold ${
                  isDone ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' :
                  isCurrent ? 'bg-indigo-600 border-indigo-400 text-white animate-pulse' :
                  'bg-slate-900 border-slate-700 text-slate-500'
                }`}>
                  {isDone ? <Check className="h-3 w-3" /> : index + 1}
                </div>
                {index < STEPS.length - 1 && (
                  <div className={`w-0.5 h-8 my-1 ${isDone ? 'bg-emerald-500' : 'bg-slate-800'}`}></div>
                )}
              </div>
              <div className="pt-0.5">
                <div className={`font-semibold text-sm ${isCurrent ? 'text-indigo-400' : isFuture ? 'text-slate-500' : 'text-slate-200'}`}>
                  {step.label}
                </div>
                <div className="text-[10px] text-slate-500">{step.desc}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Horizontal Timeline */}
      <div className="hidden md:block w-full">
        <div className="flex items-center justify-between relative">
          {/* Connection Line */}
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-800 -translate-y-1/2 z-0"></div>
          <div
            className="absolute top-1/2 left-0 h-0.5 bg-gradient-to-r from-emerald-500 to-indigo-500 -translate-y-1/2 z-0 transition-all duration-500"
            style={{ width: `${(activeIndex / (STEPS.length - 1)) * 100}%` }}
          ></div>

          {/* Stepper Nodes */}
          {STEPS.map((step, index) => {
            const isDone = index < activeIndex;
            const isCurrent = index === activeIndex;
            const isFuture = index > activeIndex;

            return (
              <div key={step.key} className="flex flex-col items-center z-10 relative px-2">
                {/* Node circle */}
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                    isDone ? 'bg-slate-950 border-emerald-500 text-emerald-400 shadow-md shadow-emerald-500/10' :
                    isCurrent ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg shadow-indigo-500/30 scale-110 animate-pulse' :
                    'bg-slate-950 border-slate-700 text-slate-500'
                  }`}
                  title={step.desc}
                >
                  {isDone ? (
                    <Check className="h-4.5 w-4.5 stroke-[2.5]" />
                  ) : isCurrent ? (
                    <Clock className="h-4 w-4 animate-spin-slow" />
                  ) : (
                    <span className="text-xs font-bold">{index + 1}</span>
                  )}
                </div>
                {/* Labels */}
                <div className="text-center mt-2.5 max-w-[100px]">
                  <div className={`text-[10px] font-bold tracking-tight ${
                    isCurrent ? 'text-indigo-400' : isFuture ? 'text-slate-500' : 'text-slate-200'
                  }`}>
                    {step.label}
                  </div>
                  <div className="text-[8px] text-slate-500 mt-0.5 leading-tight line-clamp-1">{step.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
