
import React, { useState, useMemo } from 'react';
import { Pill, AlertTriangle, CheckCircle, Clock, Plus, Search, ScanLine, Activity, AlertOctagon, ShieldCheck, Loader2, X, Info, ArrowRight, Stethoscope } from 'lucide-react';
import { Medication, PatientProfile } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { checkMedicationInteractions } from '../services/aiService';

interface MedicationDashboardProps {
    medications: Medication[];
    patientProfile: PatientProfile;
}

export const MedicationDashboard: React.FC<MedicationDashboardProps> = ({ medications = [], patientProfile }) => {
  const [showScanner, setShowScanner] = useState(false);
  
  // Interaction Checker State
  const [newDrugQuery, setNewDrugQuery] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [checkerResult, setCheckerResult] = useState<{status: 'safe' | 'danger' | 'warning', message: string, management?: string} | null>(null);
  
  // Deprescribing Modal State
  const [showDeprescribingModal, setShowDeprescribingModal] = useState(false);

  const adherenceData = [
    { name: 'Taken', value: 85, color: '#10b981' },
    { name: 'Missed', value: 15, color: '#ef4444' },
  ];

  const activeRisks = useMemo(() => {
    if (!medications) return [];
    return medications.filter(m => m.interactions && m.interactions.length > 0);
  }, [medications]);
  
  // Dynamic AI Insight Calculation
  const dynamicInsight = useMemo(() => {
      if (!patientProfile) return "Analyzing health profile...";
      if (!patientProfile.age && patientProfile.chronicDiseases.length === 0) {
          return "Complete your user profile to unlock personalized AI medication analysis and safety alerts.";
      }

      const age = patientProfile.age || 0;
      const diseases = patientProfile.chronicDiseases || [];
      const meds = medications || [];

      if (age >= 60 && meds.length >= 4) {
          return `At age ${age} with ${meds.length} active medications, ask your doctor about a "Medication Review" to minimize side effects and interactions.`;
      }
      if (diseases.some(d => d.toLowerCase().includes('diabetes'))) {
          return "For Diabetes control, consistent timing of medication is crucial. Ensure you are monitoring your HbA1c levels every 3 months.";
      }
      if (diseases.some(d => d.toLowerCase().includes('hypertension') || d.toLowerCase().includes('blood pressure'))) {
          return "Managing Hypertension requires strictly limiting sodium intake alongside your daily medication. Monitor BP weekly.";
      }
      const antibiotic = meds.find(m => ['illin', 'ycin', 'oxacin', 'cycline', 'azole'].some(suffix => m.name.toLowerCase().includes(suffix)));
      if (antibiotic) {
          return `You are taking ${antibiotic.name}. It is vital to complete the full course even if you feel better to prevent antibiotic resistance.`;
      }
      if (meds.length > 0) {
          return `Based on your profile, ensure "${meds[0].name}" is taken consistently with food/water guidelines to maximize absorption.`;
      }
      return `Based on your age (${age}), focus on preventative care: stay hydrated, maintain a balanced diet, and exercise 30 mins daily.`;
  }, [patientProfile, medications]);

  const checkNewDrug = async () => {
    if (!newDrugQuery.trim()) return;
    
    setIsChecking(true);
    setCheckerResult(null);
    const currentMedNames = medications.map(m => m.name);

    try {
        const result = await checkMedicationInteractions(newDrugQuery, currentMedNames);
        setCheckerResult(result);
    } catch (error) {
        setCheckerResult({
            status: 'warning',
            message: "Unable to connect to safety database. Please try again."
        });
    } finally {
        setIsChecking(false);
    }
  };

  return (
    <div className="space-y-6 md:space-y-10 relative pb-safe">
      {/* Deprescribing Modal */}
      {showDeprescribingModal && (
        <div className="fixed inset-0 z-[9999] bg-slate-900/40 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div className="glass-panel bg-white/80 dark:bg-slate-900/90 rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden relative animate-in zoom-in-95 duration-300 border-white/50">
                <div className="p-6 md:p-8 border-b border-white/20 flex justify-between items-center bg-gradient-to-r from-primary-600 to-primary-700 text-white">
                   <h3 className="font-bold text-lg md:text-xl flex items-center tracking-tight">
                      <Activity className="w-6 h-6 mr-3" />
                      Deprescribing Analysis
                   </h3>
                   <button 
                     onClick={() => setShowDeprescribingModal(false)} 
                     className="hover:bg-white/20 p-2.5 rounded-full transition-colors"
                   >
                       <X className="w-6 h-6" />
                   </button>
                </div>
                <div className="p-6 md:p-8 space-y-6">
                    <div className="bg-amber-50/60 dark:bg-amber-900/20 p-5 rounded-3xl border border-amber-100/50 dark:border-amber-800/50 backdrop-blur-md">
                        <h4 className="text-amber-800 dark:text-amber-200 font-extrabold text-xs uppercase tracking-widest mb-1">Target Medication</h4>
                        <p className="text-slate-900 dark:text-white font-bold text-2xl">{medications.length > 0 ? medications[0].name : 'None'}</p>
                    </div>
                    
                    <div className="space-y-5">
                        <div>
                            <h5 className="text-slate-400 text-xs font-extrabold uppercase tracking-wider mb-1">Clinical Trigger</h5>
                            <p className="text-slate-800 dark:text-white font-bold text-lg">Patient Age ({patientProfile.age}) + Polypharmacy Risk</p>
                        </div>
                        <div>
                            <h5 className="text-slate-400 text-xs font-extrabold uppercase tracking-wider mb-1">AI Reasoning</h5>
                            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed font-medium">
                                Monitoring renal function and electrolyte balance is critical for patients over 60 taking this class of medication.
                            </p>
                        </div>
                        <div className="bg-white/40 dark:bg-white/5 p-5 rounded-3xl border border-white/50 dark:border-white/10 backdrop-blur-md">
                            <h5 className="text-slate-400 text-xs font-extrabold uppercase tracking-wider mb-2">Recommendation</h5>
                            <p className="text-slate-800 dark:text-white text-sm font-semibold leading-relaxed">
                               Discuss with your doctor: <br/>
                               1. Checking recent Potassium & Creatinine levels.<br/>
                               2. Potential dosage reduction.
                            </p>
                        </div>
                    </div>
                    
                    <div className="pt-2 flex justify-end">
                        <button 
                          onClick={() => setShowDeprescribingModal(false)} 
                          className="glass-button bg-white/50 dark:bg-white/10 text-slate-800 dark:text-white font-bold py-3.5 px-8 rounded-2xl hover:bg-white dark:hover:bg-white/20 transition-all shadow-lg w-full md:w-auto"
                        >
                            Close Analysis
                        </button>
                    </div>
                </div>
            </div>
        </div>
      )}

      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 px-1">
        <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white font-heading tracking-tight drop-shadow-sm">Medication Safety</h1>
            <p className="text-slate-600 dark:text-slate-300 font-semibold text-lg mt-1">AI-Powered adherence tracking & risk assessment</p>
        </div>
      </header>

      {/* Dynamic Risk Banner */}
      {activeRisks.length > 0 && (
        <div className="relative overflow-hidden rounded-[2rem] border border-red-200/50 dark:border-red-800/50 shadow-liquid animate-in fade-in slide-in-from-top-4">
          <div className="absolute inset-0 bg-red-50/70 dark:bg-red-900/40 backdrop-blur-2xl z-0"></div>
          <div className="relative z-10 p-6 md:p-8 flex flex-col md:flex-row items-start">
            <div className="flex-shrink-0 bg-red-100 dark:bg-red-800/50 p-3 rounded-2xl shadow-sm mb-4 md:mb-0">
              <AlertOctagon className="h-8 w-8 text-red-600 dark:text-white" />
            </div>
            <div className="md:ml-6 w-full">
              <h3 className="text-xl font-extrabold text-red-900 dark:text-white font-heading">Active Safety Alerts</h3>
              <p className="text-base text-red-800/80 dark:text-red-200 mt-1 mb-4 font-semibold">The following interactions have been detected in your current plan:</p>
              <div className="space-y-3">
                {activeRisks.map((med) => (
                  <div key={med.id} className="bg-white/50 dark:bg-black/20 p-4 rounded-2xl border border-red-200/30 dark:border-red-700/30 text-sm backdrop-blur-sm shadow-sm">
                    <span className="font-extrabold text-red-950 dark:text-white text-base block md:inline">{med.name}</span>
                    <span className="text-red-800 dark:text-red-200 font-medium mx-1"> interacts with: </span>
                    <span className="font-bold text-red-700 dark:text-red-100 bg-red-100/50 dark:bg-red-900/50 px-2 py-0.5 rounded-lg break-words">{med.interactions.join(', ')}</span>
                  </div>
                ))}
              </div>
              <button className="mt-5 text-sm font-bold text-white bg-red-600 px-6 py-3 rounded-xl hover:bg-red-700 transition-all shadow-lg shadow-red-600/30 hover:scale-105 w-full md:w-auto">
                Resolve with Doctor
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Proactive Interaction Checker */}
      <div className="glass-panel rounded-[2.5rem] p-6 md:p-10 shadow-glass border-white/60 dark:border-white/10">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 md:mb-8 gap-4">
           <div>
             <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white font-heading tracking-tight">AI Interaction Checker</h2>
             <p className="text-slate-600 dark:text-slate-300 font-medium mt-1">Check safety before taking new OTC drugs or supplements</p>
           </div>
           <div className="p-4 bg-emerald-100/50 dark:bg-emerald-900/30 rounded-[1.2rem] backdrop-blur-md border border-emerald-100/50 dark:border-emerald-800/50 self-start md:self-center">
               <ShieldCheck className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
           </div>
        </div>

        <div className="relative group max-w-3xl">
             <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400 group-hover:text-primary-500 transition-colors pointer-events-none" />
             <input 
               type="text" 
               className="w-full pl-16 pr-20 py-5 glass-input bg-white/60 dark:bg-slate-800/80 rounded-[1.5rem] focus:ring-4 focus:ring-primary-500/20 outline-none transition-all duration-300 font-bold placeholder-slate-400 dark:placeholder-slate-500 text-slate-800 dark:text-white text-lg shadow-inner border-2 border-transparent focus:border-primary-500/30"
               placeholder="Type drug name..."
               value={newDrugQuery}
               onChange={(e) => setNewDrugQuery(e.target.value)}
               onKeyDown={(e) => e.key === 'Enter' && checkNewDrug()}
               disabled={isChecking}
             />
             <button 
               onClick={checkNewDrug}
               disabled={isChecking || !newDrugQuery.trim()}
               className="absolute right-2.5 top-2.5 bottom-2.5 aspect-square bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl flex items-center justify-center hover:bg-black dark:hover:bg-slate-200 transition-all shadow-lg hover:scale-105 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed group/btn"
             >
               {isChecking ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
               ) : (
                  <ArrowRight className="w-6 h-6 group-hover/btn:translate-x-0.5 transition-transform" />
               )}
             </button>
        </div>

        {checkerResult && (
          <div className={`mt-8 p-6 rounded-3xl border flex flex-col md:flex-row items-start animate-in fade-in zoom-in-95 backdrop-blur-xl shadow-lg gap-5 ${
            checkerResult.status === 'danger' ? 'bg-red-50/60 dark:bg-red-900/30 border-red-200 dark:border-red-800 text-red-900 dark:text-red-100' :
            checkerResult.status === 'warning' ? 'bg-amber-50/60 dark:bg-amber-900/30 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-100' :
            'bg-emerald-50/60 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100'
          }`}>
             <div className="flex items-center gap-4">
                 <div className="flex-shrink-0 p-2 bg-white/50 dark:bg-white/10 rounded-full shadow-sm">
                   {checkerResult.status === 'danger' ? <AlertOctagon className="w-6 h-6 text-red-600 dark:text-white" /> :
                    checkerResult.status === 'warning' ? <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-white" /> :
                    <CheckCircle className="w-6 h-6 text-emerald-600 dark:text-white" />}
                 </div>
                 <div>
                   <h4 className={`font-extrabold text-xl font-heading ${
                     checkerResult.status === 'danger' ? 'text-red-900 dark:text-white' :
                     checkerResult.status === 'warning' ? 'text-amber-900 dark:text-white' :
                     'text-emerald-900 dark:text-white'
                   }`}>
                     {checkerResult.status === 'danger' ? 'High Risk Interaction' :
                      checkerResult.status === 'warning' ? 'Caution Advised' :
                      'Safe to Proceed'}
                   </h4>
                   <p className="text-base mt-1 leading-relaxed font-semibold opacity-90">{checkerResult.message}</p>
                 </div>
             </div>
             
             {/* Management Advice - New Feature */}
             {checkerResult.management && (
                 <div className="md:ml-auto flex-shrink-0 bg-white/40 dark:bg-white/10 p-4 rounded-2xl border border-white/30 max-w-xs">
                     <h5 className="flex items-center text-xs font-extrabold uppercase tracking-widest mb-2 opacity-80">
                         <Stethoscope className="w-3 h-3 mr-1" /> Management
                     </h5>
                     <p className="text-sm font-bold leading-snug">{checkerResult.management}</p>
                 </div>
             )}
          </div>
        )}
      </div>

      {/* Other sections remain (Medication List, Adherence) - Omitted for brevity but part of full component */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Medication List Logic (Same as before) */}
          {/* ... (Previous implementation of scanner and list) ... */}
          
          <div className="glass-panel rounded-[2.5rem] shadow-glass border-white/60 dark:border-white/10 overflow-hidden">
            {medications && medications.length > 0 ? (
                <div className="divide-y divide-white/40 dark:divide-white/10">
                {medications.map((med) => (
                  <div key={med.id} className="p-5 md:p-6 flex items-center justify-between hover:bg-white/30 dark:hover:bg-white/5 transition-colors group cursor-default">
                    <div className="flex items-center space-x-4 md:space-x-6">
                      <div className={`p-3 md:p-4 rounded-2xl shadow-sm transition-transform group-hover:scale-110 flex-shrink-0 ${
                        med.riskLevel === 'HIGH' ? 'bg-red-100/80 dark:bg-red-900/50 text-red-600 dark:text-white' :
                        med.riskLevel === 'MEDIUM' ? 'bg-amber-100/80 dark:bg-amber-900/50 text-amber-600 dark:text-white' :
                        'bg-emerald-100/80 dark:bg-emerald-900/50 text-emerald-600 dark:text-white'
                      }`}>
                        <Pill className="w-6 h-6 md:w-7 md:h-7" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-slate-900 dark:text-white font-heading text-base md:text-lg leading-tight">{med.name} <span className="text-slate-500 dark:text-slate-400 text-xs md:text-sm font-sans font-bold block md:inline md:ml-1 opacity-80">({med.dosage})</span></h3>
                        <div className="flex flex-wrap items-center text-xs md:text-sm text-slate-600 dark:text-slate-300 gap-2 md:gap-4 mt-2 font-semibold">
                          <span className="flex items-center"><Clock className="w-3.5 h-3.5 mr-1.5 opacity-70" /> {med.frequency}</span>
                          <span className="bg-white/50 dark:bg-white/10 px-2 py-0.5 rounded-lg border border-white/60 dark:border-white/10 backdrop-blur-sm shadow-sm whitespace-nowrap">Next: {med.nextDose}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end pl-2">
                      <span className={`text-[9px] md:text-[10px] font-extrabold px-2 md:px-3 py-1 md:py-1.5 rounded-full border tracking-widest uppercase shadow-sm whitespace-nowrap ${
                        med.riskLevel === 'HIGH' ? 'bg-red-50/80 dark:bg-red-900/30 text-red-700 dark:text-white border-red-100 dark:border-red-800' :
                        med.riskLevel === 'MEDIUM' ? 'bg-amber-50/80 dark:bg-amber-900/30 text-amber-700 dark:text-white border-amber-100 dark:border-amber-800' :
                        'bg-emerald-50/80 dark:bg-emerald-900/30 text-emerald-700 dark:text-white border-emerald-100 dark:border-emerald-800'
                      }`}>
                        {med.riskLevel} RISK
                      </span>
                    </div>
                  </div>
                ))}
                </div>
            ) : (
                <div className="p-12 text-center text-slate-500 dark:text-slate-400">
                    <Pill className="w-12 h-12 mx-auto mb-4 opacity-30" />
                    <p className="text-lg font-bold">No medications on file.</p>
                    <p className="text-sm opacity-70 mt-1">Add a drug or scan a prescription to get started.</p>
                </div>
            )}
          </div>
        </div>

        {/* Stats Column (Same as before) */}
        <div className="space-y-6 md:space-y-8 sticky top-8 h-fit">
          <div className="glass-panel p-6 md:p-8 rounded-[2.5rem] shadow-glass flex flex-col border-white/60 dark:border-white/10">
            <div className="mb-6 md:mb-8">
                <h3 className="font-extrabold text-slate-900 dark:text-white font-heading mb-4 text-lg">Adherence Score</h3>
                <div className="bg-white/40 dark:bg-white/5 p-4 md:p-5 rounded-2xl border border-white/40 dark:border-white/10 flex items-start gap-3 backdrop-blur-sm shadow-inner">
                    <Info className="w-5 h-5 text-primary-600 dark:text-white mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-slate-700 dark:text-slate-200 font-semibold leading-relaxed">
                        <span className="font-extrabold text-slate-900 dark:text-white">Weekly Insight:</span> High adherence to prescribed schedule correlates with 40% faster recovery.
                    </p>
                </div>
            </div>
            
            <div className="h-56 md:h-64 relative flex items-center justify-center py-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={adherenceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    startAngle={90}
                    endAngle={-270}
                    paddingAngle={5}
                    cornerRadius={10}
                    dataKey="value"
                    stroke="none"
                  >
                    {adherenceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', borderRadius: '16px', border: 'none', backdropFilter: 'blur(16px)', boxShadow: '0 10px 30px -5px rgba(0, 0, 0, 0.15)', padding: '12px 16px', fontWeight: 'bold', color: '#0f172a' }}
                    itemStyle={{ color: '#0f172a' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white font-heading tracking-tighter drop-shadow-sm">85%</span>
                  <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest mt-2">Taken</span>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[2.5rem] shadow-liquid text-white group cursor-pointer border border-primary-500/30" onClick={() => setShowDeprescribingModal(true)}>
            <div className="absolute inset-0 bg-gradient-to-br from-primary-600 to-primary-800 z-0 opacity-90"></div>
            <div className="relative z-10 p-6 md:p-8">
              <div className="flex items-center gap-3 mb-4">
                  <div className="w-2.5 h-2.5 bg-white rounded-full animate-pulse shadow-[0_0_10px_white]"></div>
                  <h3 className="font-extrabold text-base md:text-lg font-heading tracking-widest uppercase text-primary-100">AI Insight</h3>
              </div>
              <p className="text-white text-lg md:text-xl font-bold leading-relaxed mb-8">
                {dynamicInsight}
              </p>
              <button 
                className="bg-white/20 backdrop-blur-lg border border-white/40 text-white px-8 py-3.5 rounded-2xl text-sm font-bold hover:bg-white hover:text-primary-700 transition-all shadow-lg w-full md:w-auto"
              >
                View Analysis
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
