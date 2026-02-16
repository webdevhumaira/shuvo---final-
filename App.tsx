
import React, { useState, useEffect, useMemo } from 'react';
import { Layout } from './components/Layout';
import { MedicationDashboard } from './components/MedicationDashboard';
import { ProfessionalNetwork } from './components/ProfessionalNetwork';
import { HealthCalculators } from './components/HealthCalculators';
import { EmergencyDirectory } from './components/EmergencyDirectory';
import { SymptomChat } from './components/SymptomChat';
import { MedicinalPlants } from './components/MedicinalPlants';
import { ScientificLibrary } from './components/ScientificLibrary';
import { MedicineDirectory } from './components/MedicineDirectory';
import { UserProfile } from './components/UserProfile';
import { WeatherHealth } from './components/WeatherHealth';
import { PrescriptionScanner } from './components/PrescriptionScanner';
import { BLANK_PATIENT_PROFILE, CURRENT_USER, BACKGROUND_IMAGES } from './constants';
import { PatientProfile, Medication } from './types';
import { 
  ArrowRight, Sparkles, Pill, Info, Megaphone, 
  AlertTriangle, TrendingUp, CheckCircle, Clock, Mail, Send, 
  BadgeAlert, X, Bell, Settings, ShieldCheck, 
  Moon, Sun, Zap, Eye, Activity, MapPin
} from 'lucide-react';

// --- TYPES & INTERFACES ---

interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'alert' | 'info' | 'success';
  read: boolean;
}

interface AppSettings {
  darkMode: boolean;
  highRefreshRate: boolean; // 144Hz
  enableTextures: boolean;
  highContrast: boolean;
}

// --- MOCK DATA ---
const INITIAL_NOTIFICATIONS: Notification[] = [
  { id: '1', title: 'Dengue Alert', message: 'High mosquito density in your sector. Take precautions.', time: '10m ago', type: 'alert', read: false },
  { id: '2', title: 'System Update', message: 'Antibiotic resistance database updated.', time: '1h ago', type: 'info', read: false },
  { id: '3', title: 'Goal Met', message: 'You reached your hydration goal yesterday!', time: '1d ago', type: 'success', read: true },
];

// --- HELPER FUNCTIONS ---
const parseProfileMedications = (medStrings: string[]): Medication[] => {
    if (!medStrings || !Array.isArray(medStrings) || medStrings.length === 0) return [];
    return medStrings.map((medStr, index) => {
        const parts = medStr.split(' ');
        const dosageIndex = parts.findIndex(p => /\d/.test(p)); 
        
        let name, dosage;
        
        if (dosageIndex > 0) {
            name = parts.slice(0, dosageIndex).join(' ');
            dosage = parts.slice(dosageIndex).join(' ');
        } else {
            name = medStr;
            dosage = 'As prescribed';
        }

        const hours = ((index + 8) % 24);
        return {
            id: `med-${index}`,
            name: name,
            dosage: dosage,
            frequency: 'Daily',
            nextDose: `${hours.toString().padStart(2, '0')}:00`,
            adherence: 90 + (index % 10),
            riskLevel: index % 3 === 0 ? 'LOW' : 'MEDIUM',
            interactions: []
        };
    });
};

const calculateAntibioticRisk = (profile: PatientProfile) => {
    const antibioticKeywords = ['illin', 'ycin', 'oxacin', 'cycline', 'azole'];
    const totalExposure = (profile.pastMedicalHistory?.filter(h => antibioticKeywords.some(k => h.toLowerCase().includes(k))).length || 0) + 
                          (profile.currentMedications?.filter(m => antibioticKeywords.some(k => m.toLowerCase().includes(k))).length || 0);

    if (totalExposure >= 2) return { level: 'HIGH', gradient: 'from-red-500 to-rose-600', label: 'High Resistance Risk', iconColor: 'text-red-100' };
    if (totalExposure === 1) return { level: 'MED', gradient: 'from-orange-500 to-amber-600', label: 'Moderate Risk', iconColor: 'text-orange-100' };
    return { level: 'LOW', gradient: 'from-emerald-500 to-teal-600', label: 'Optimal Sensitivity', iconColor: 'text-emerald-100' };
};

// --- NEW FLYER COMPONENTS ---

const AntibioticFlyer = ({ onClose }: { onClose: () => void }) => (
    <div className="fixed inset-0 z-[200] bg-slate-900/80 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in duration-200">
        <div className="glass-panel bg-white/95 dark:bg-slate-900/95 rounded-[3rem] w-full max-w-2xl h-[85vh] overflow-hidden border-white/50 dark:border-white/10 shadow-2xl animate-in zoom-in-95 relative flex flex-col">
             {/* Header */}
             <div className="p-8 bg-gradient-to-r from-teal-500 to-emerald-600 text-white flex justify-between items-start flex-shrink-0">
                 <div>
                     <div className="flex items-center gap-3 mb-2">
                         <div className="p-2 bg-white/20 rounded-xl backdrop-blur-md">
                             <ShieldCheck className="w-8 h-8" />
                         </div>
                         <span className="text-xs font-black uppercase tracking-widest bg-white/20 px-3 py-1 rounded-lg">Health Education</span>
                     </div>
                     <h2 className="text-3xl md:text-4xl font-black font-heading tracking-tight leading-none">Antibiotic Stewardship</h2>
                     <p className="text-emerald-100 font-bold mt-2 text-lg">Understanding Resistance & Sensitivity</p>
                 </div>
                 <button onClick={onClose} className="p-3 bg-black/20 hover:bg-black/30 rounded-full transition-colors text-white">
                     <X className="w-6 h-6" />
                 </button>
             </div>

             {/* Content */}
             <div className="flex-1 overflow-y-auto p-8 space-y-8">
                 {/* What is Resistance */}
                 <section>
                     <h3 className="text-xl font-black text-slate-900 dark:text-white mb-4 flex items-center">
                         <AlertTriangle className="w-6 h-6 text-amber-500 mr-3" /> The Silent Threat: Resistance
                     </h3>
                     <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-medium text-base">
                         Antimicrobial resistance (AMR) occurs when bacteria change over time and no longer respond to medicines making infections harder to treat. 
                         This happens primarily due to the <span className="text-red-600 dark:text-red-400 font-bold">misuse and overuse</span> of antibiotics.
                     </p>
                 </section>

                 {/* Optimal Sensitivity */}
                 <div className="bg-emerald-50 dark:bg-emerald-900/20 p-6 rounded-3xl border border-emerald-100 dark:border-emerald-800">
                     <h3 className="text-lg font-black text-emerald-800 dark:text-emerald-400 mb-3 flex items-center">
                         <Activity className="w-5 h-5 mr-2" /> Optimal Sensitivity
                     </h3>
                     <p className="text-emerald-900 dark:text-emerald-100 text-sm font-semibold leading-relaxed">
                         "Optimal Sensitivity" means your body has not been overexposed to broad-spectrum antibiotics. 
                         This is the ideal state where standard first-line treatments remain highly effective against infections.
                         Maintaining this requires taking antibiotics <strong>only</strong> when prescribed by a certified doctor.
                     </p>
                 </div>

                 {/* Guidelines */}
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="p-5 bg-white/50 dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/10">
                         <h4 className="font-bold text-slate-900 dark:text-white mb-2">🚫 Don't</h4>
                         <ul className="text-sm text-slate-600 dark:text-slate-300 space-y-2 font-medium">
                             <li>• Use old prescriptions for new illnesses.</li>
                             <li>• Pressure doctors for antibiotics for flu/cold.</li>
                             <li>• Stop dosage early if you feel better.</li>
                         </ul>
                     </div>
                     <div className="p-5 bg-white/50 dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/10">
                         <h4 className="font-bold text-slate-900 dark:text-white mb-2">✅ Do</h4>
                         <ul className="text-sm text-slate-600 dark:text-slate-300 space-y-2 font-medium">
                             <li>• Complete the full prescribed course.</li>
                             <li>• Wash hands to prevent infections.</li>
                             <li>• Keep vaccinations up to date.</li>
                         </ul>
                     </div>
                 </div>
             </div>
             
             {/* Footer Action */}
             <div className="p-6 border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 flex justify-center">
                 <button onClick={onClose} className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg hover:scale-105 transition-transform">
                     I Understand
                 </button>
             </div>
        </div>
    </div>
);

const CampaignFlyer = ({ onClose }: { onClose: () => void }) => (
    <div className="fixed inset-0 z-[200] bg-slate-900/80 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in duration-200">
        <div className="glass-panel bg-white/95 dark:bg-slate-900/95 rounded-[3rem] w-full max-w-md h-[80vh] overflow-hidden border-white/50 dark:border-white/10 shadow-2xl animate-in slide-in-from-bottom-10 relative flex flex-col">
             
             <div className="h-48 bg-gradient-to-br from-blue-500 to-indigo-600 relative flex-shrink-0">
                 <div className="absolute inset-0 opacity-30 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                 <button onClick={onClose} className="absolute top-6 right-6 p-2 bg-black/20 hover:bg-black/40 rounded-full text-white transition-all z-10">
                     <X className="w-5 h-5" />
                 </button>
                 <div className="absolute bottom-6 left-6 text-white">
                     <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border border-white/20">
                         Live Now
                     </span>
                     <h2 className="text-3xl font-black font-heading mt-2">Active Campaigns</h2>
                 </div>
             </div>

             <div className="flex-1 overflow-y-auto p-6 space-y-4">
                 <div className="bg-orange-50 dark:bg-orange-900/20 p-5 rounded-2xl border border-orange-100 dark:border-orange-800 relative overflow-hidden group cursor-pointer hover:shadow-md transition-all">
                     <div className="absolute -right-4 -top-4 w-20 h-20 bg-orange-500/10 rounded-full blur-xl group-hover:bg-orange-500/20 transition-all"></div>
                     <div className="flex justify-between items-start relative z-10">
                         <div>
                             <h3 className="font-bold text-orange-900 dark:text-orange-100 text-lg">Vitamin A+</h3>
                             <p className="text-orange-800/80 dark:text-orange-200/80 text-xs font-semibold mt-1">National Campaign</p>
                         </div>
                         <Megaphone className="w-6 h-6 text-orange-500" />
                     </div>
                     <div className="mt-4">
                         <p className="text-sm text-slate-700 dark:text-slate-300 leading-snug font-medium">
                             Distribution of high-potency Vitamin A capsules for children aged 6-59 months.
                         </p>
                         <div className="mt-3 flex items-center text-xs font-bold text-orange-700 dark:text-orange-300">
                             <Clock className="w-3 h-3 mr-1" /> Ends: 25th Nov
                         </div>
                     </div>
                 </div>

                 <div className="bg-blue-50 dark:bg-blue-900/20 p-5 rounded-2xl border border-blue-100 dark:border-blue-800 relative overflow-hidden group cursor-pointer hover:shadow-md transition-all">
                     <div className="flex justify-between items-start relative z-10">
                         <div>
                             <h3 className="font-bold text-blue-900 dark:text-blue-100 text-lg">Polio Vaccination</h3>
                             <p className="text-blue-800/80 dark:text-blue-200/80 text-xs font-semibold mt-1">Door-to-Door</p>
                         </div>
                         <ShieldCheck className="w-6 h-6 text-blue-500" />
                     </div>
                     <div className="mt-4">
                         <p className="text-sm text-slate-700 dark:text-slate-300 leading-snug font-medium">
                             Ensure every child under 5 receives the oral polio vaccine drops.
                         </p>
                         <button className="mt-3 text-xs font-black uppercase tracking-wide text-blue-600 dark:text-blue-300 hover:underline">
                             Find Nearest Center
                         </button>
                     </div>
                 </div>

                 <div className="bg-teal-50 dark:bg-teal-900/20 p-5 rounded-2xl border border-teal-100 dark:border-teal-800 relative overflow-hidden group cursor-pointer hover:shadow-md transition-all">
                     <div className="flex justify-between items-start relative z-10">
                         <div>
                             <h3 className="font-bold text-teal-900 dark:text-teal-100 text-lg">Free Eye Camp</h3>
                             <p className="text-teal-800/80 dark:text-teal-200/80 text-xs font-semibold mt-1">Community Service</p>
                         </div>
                         <Eye className="w-6 h-6 text-teal-500" />
                     </div>
                     <div className="mt-4">
                         <p className="text-sm text-slate-700 dark:text-slate-300 leading-snug font-medium">
                             Free cataract screening and surgery registration for senior citizens.
                         </p>
                         <div className="mt-3 flex items-center text-xs font-bold text-teal-700 dark:text-teal-300">
                             <MapPin className="w-3 h-3 mr-1" /> Dhaka Community Center
                         </div>
                     </div>
                 </div>
             </div>
        </div>
    </div>
);

// --- SETTINGS & NOTIFICATION PANELS ---
const NotificationPanel = ({ notifications, onClose, onClearAll, onRead }: any) => (
    <div className="fixed inset-y-0 right-0 w-full max-w-sm bg-white/60 dark:bg-black/60 backdrop-blur-3xl shadow-2xl z-[150] border-l border-white/20 dark:border-white/10 animate-in slide-in-from-right duration-200 flex flex-col pt-safe pb-safe">
        <div className="p-6 border-b border-slate-200/50 dark:border-white/10 flex justify-between items-center">
            <h2 className="text-xl font-black text-black dark:text-white font-heading flex items-center gap-2">
                <Bell className="w-5 h-5 text-primary-500" />
                Notifications
            </h2>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-black dark:hover:text-white rounded-full transition-all"><X className="w-6 h-6" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {notifications.length === 0 ? (
                <div className="text-center py-10 opacity-50">
                    <Bell className="w-12 h-12 mx-auto mb-2" />
                    <p className="font-bold dark:text-white">All caught up!</p>
                </div>
            ) : (
                notifications.map((n: any) => (
                    <div 
                        key={n.id} 
                        onClick={() => onRead(n.id)}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer relative group ${
                            n.type === 'alert' ? 'bg-red-50/80 dark:bg-red-900/20 border-red-100 dark:border-red-900/50' : 
                            n.type === 'success' ? 'bg-green-50/80 dark:bg-green-900/20 border-green-100 dark:border-green-900/50' :
                            'bg-white/40 dark:bg-white/5 border-white/60 dark:border-white/10'
                        }`}
                    >
                        {!n.read && <span className="absolute top-4 right-4 w-2 h-2 bg-primary-500 rounded-full animate-pulse"></span>}
                        <h4 className="text-sm font-black text-black dark:text-white mb-1">{n.title}</h4>
                        <p className="text-xs font-medium text-slate-600 dark:text-slate-300 leading-relaxed">{n.message}</p>
                        <span className="text-[10px] font-bold text-slate-400 mt-2 block">{n.time}</span>
                    </div>
                ))
            )}
        </div>
        <div className="p-4 border-t border-slate-200/50 dark:border-white/10 bg-white/30 dark:bg-black/20 backdrop-blur-md">
            <button onClick={onClearAll} className="w-full py-3 rounded-xl bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 text-xs font-black uppercase tracking-wider transition-all shadow-lg">
                Clear All
            </button>
        </div>
    </div>
);

const SettingsPanel = ({ onClose, settings, setSettings }: any) => (
    <div className="fixed inset-y-0 right-0 w-full max-w-sm bg-white/60 dark:bg-black/60 backdrop-blur-3xl shadow-2xl z-[150] border-l border-white/20 dark:border-white/10 animate-in slide-in-from-right duration-200 flex flex-col pt-safe pb-safe">
        <div className="p-6 border-b border-slate-200/50 dark:border-white/10 flex justify-between items-center">
            <h2 className="text-xl font-black text-black dark:text-white font-heading flex items-center gap-2">
                <Settings className="w-5 h-5 text-primary-500" />
                Settings
            </h2>
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-black dark:hover:text-white rounded-full transition-all"><X className="w-6 h-6" /></button>
        </div>
        
        <div className="p-6 space-y-8 flex-1 overflow-y-auto">
             {/* Appearance Section */}
             <div className="space-y-4">
                 <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest px-1">Visual Engine</h3>
                 
                 {/* Tab Bar Style Dark Mode Switch */}
                 <div className="bg-slate-100/50 dark:bg-white/5 p-1.5 rounded-2xl flex relative transition-colors shadow-inner backdrop-blur-md border border-white/20">
                    <button 
                        onClick={() => setSettings((s: any) => ({...s, darkMode: false}))}
                        className={`flex-1 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all duration-200 ${!settings.darkMode ? 'bg-white text-slate-900 shadow-md scale-[1.02]' : 'text-slate-500 dark:text-slate-400 hover:bg-white/10'}`}
                    >
                        <Sun className="w-4 h-4" /> Light
                    </button>
                    <button 
                        onClick={() => setSettings((s: any) => ({...s, darkMode: true}))}
                        className={`flex-1 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all duration-200 ${settings.darkMode ? 'bg-slate-800 text-white shadow-md scale-[1.02]' : 'text-slate-500 dark:text-slate-400 hover:bg-white/10'}`}
                    >
                        <Moon className="w-4 h-4" /> Dark
                    </button>
                 </div>

                 {/* Search Bar Dark Mode Toggles (Global Effect) */}
                 <div className="p-4 bg-white/40 dark:bg-white/5 rounded-2xl border border-white/60 dark:border-white/10 flex justify-between items-center backdrop-blur-sm">
                     <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-200 dark:bg-indigo-700/50 rounded-lg">
                            <Moon className="w-4 h-4 text-indigo-700 dark:text-indigo-300" />
                        </div>
                        <div>
                           <span className="font-bold text-black dark:text-white text-sm block">Search Input Dark Mode</span>
                           <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">Adapts search bars to theme</span>
                        </div>
                     </div>
                     <div className={`w-12 h-7 rounded-full transition-all duration-300 p-1 ${settings.darkMode ? 'bg-indigo-500' : 'bg-slate-300'}`}>
                         <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-all duration-300 ${settings.darkMode ? 'translate-x-5' : 'translate-x-0'}`}></div>
                     </div>
                 </div>

                 {/* High Refresh Rate Toggle */}
                 <div className="p-4 bg-white/40 dark:bg-white/5 rounded-2xl border border-white/60 dark:border-white/10 flex justify-between items-center backdrop-blur-sm">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-emerald-200 dark:bg-emerald-700/50 rounded-lg">
                            <Zap className="w-4 h-4 text-emerald-700 dark:text-emerald-300" />
                        </div>
                        <span className="font-bold text-black dark:text-white text-sm">165Hz+ Mode</span>
                    </div>
                    <button onClick={() => setSettings((s: any) => ({...s, highRefreshRate: !s.highRefreshRate}))} className={`w-12 h-7 rounded-full transition-all duration-300 p-1 ${settings.highRefreshRate ? 'bg-emerald-500' : 'bg-slate-300'}`}>
                        <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-all duration-300 ${settings.highRefreshRate ? 'translate-x-5' : 'translate-x-0'}`}></div>
                    </button>
                 </div>

                 {/* High Contrast Toggle */}
                 <div className="p-4 bg-white/40 dark:bg-white/5 rounded-2xl border border-white/60 dark:border-white/10 flex justify-between items-center backdrop-blur-sm">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-200 dark:bg-indigo-700/50 rounded-lg">
                            <Eye className="w-4 h-4 text-indigo-700 dark:text-indigo-300" />
                        </div>
                        <span className="font-bold text-black dark:text-white text-sm">High Contrast</span>
                    </div>
                    <button onClick={() => setSettings((s: any) => ({...s, highContrast: !s.highContrast}))} className={`w-12 h-7 rounded-full transition-all duration-300 p-1 ${settings.highContrast ? 'bg-indigo-500' : 'bg-slate-300'}`}>
                        <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-all duration-300 ${settings.highContrast ? 'translate-x-5' : 'translate-x-0'}`}></div>
                    </button>
                 </div>
             </div>
             
             <div className="pt-4 text-center">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">HealthGuard AI v4.2 (Open Access)</p>
             </div>
        </div>
    </div>
);

// --- REUSABLE CARDS ---
const WindowCard = ({ appTitle, title, gradient, icon: Icon, badges, onClick, actionLabel, children }: any) => (
  <div onClick={onClick} className={`group relative overflow-hidden rounded-[2.5rem] p-1 cursor-pointer transition-all hover:scale-[1.02] shadow-xl ${gradient ? `bg-gradient-to-br ${gradient}` : 'bg-white'}`}>
     <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
     <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl h-full w-full rounded-[2.4rem] p-6 flex flex-col relative z-10">
         <div className="flex justify-between items-start mb-4">
             <div className="flex items-center gap-3">
                 <div className={`p-3 rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-lg`}>
                     <Icon className="w-6 h-6" />
                 </div>
                 <div>
                     <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 dark:text-slate-400">{appTitle}</p>
                     <h3 className="text-xl font-black text-slate-900 dark:text-white leading-none mt-0.5">{title}</h3>
                 </div>
             </div>
             {badges && (
                 <div className="flex gap-1">
                     {badges.map((b: string) => (
                         <span key={b} className="px-2 py-1 bg-slate-100 dark:bg-white/10 text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300 rounded-lg border border-slate-200 dark:border-white/5">
                             {b}
                         </span>
                     ))}
                 </div>
             )}
         </div>
         <p className="text-slate-600 dark:text-slate-300 text-sm font-medium leading-relaxed mb-4 flex-1">
             {children}
         </p>
         {actionLabel && (
             <div className="mt-auto pt-4 border-t border-slate-100 dark:border-white/10 flex justify-between items-center">
                 <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Action</span>
                 <span className="text-xs font-black text-blue-600 dark:text-blue-400 uppercase tracking-wide flex items-center group-hover:translate-x-1 transition-transform">
                     {actionLabel} <ArrowRight className="w-3 h-3 ml-1" />
                 </span>
             </div>
         )}
     </div>
  </div>
);

const GlassStatCard = ({ gradient, icon: Icon, value, label, subLabel, onClick, isSmallText, iconColor }: any) => (
  <div onClick={onClick} className="glass-panel p-6 rounded-[2.5rem] border-white/60 dark:border-white/10 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 cursor-pointer bg-white/30 dark:bg-white/5 relative overflow-hidden group">
      <div className={`absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity bg-gradient-to-bl ${gradient} rounded-bl-[2.5rem]`}>
          <Icon className="w-16 h-16 text-black dark:text-white" />
      </div>
      <div className="relative z-10">
          <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-4 shadow-md`}>
              <Icon className={`w-6 h-6 ${iconColor || 'text-white'}`} />
          </div>
          <h3 className={`font-black text-slate-900 dark:text-white font-heading leading-none mb-1 ${isSmallText ? 'text-2xl' : 'text-4xl'}`}>
              {value}
          </h3>
          <p className="text-sm font-bold text-slate-600 dark:text-slate-300">{label}</p>
          <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-wide">{subLabel}</p>
      </div>
  </div>
);

// --- MAIN APP COMPONENT ---
export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showAntibioticFlyer, setShowAntibioticFlyer] = useState(false);
  const [showCampaignFlyer, setShowCampaignFlyer] = useState(false);
  
  // 1. Persistent User Session Initialization (Simplified for No Login)
  // Always default to CURRENT_USER from constants
  const [currentUser, setCurrentUser] = useState<any>(CURRENT_USER);

  // 2. Persistent Settings Initialization
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('healthguard_settings');
    if (saved) {
      return JSON.parse(saved);
    }
    return {
      darkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
      highRefreshRate: true, // Default ON
      enableTextures: true,
      highContrast: false
    };
  });

  // 3. Persistent Profile Initialization
  const [patientProfile, setPatientProfile] = useState<PatientProfile>(() => {
      if (currentUser?.email) {
          try {
              const storageKey = `healthguard_profile_${currentUser.email}`;
              const storedProfile = localStorage.getItem(storageKey);
              return storedProfile ? JSON.parse(storedProfile) : BLANK_PATIENT_PROFILE;
          } catch {
              return BLANK_PATIENT_PROFILE;
          }
      }
      return BLANK_PATIENT_PROFILE;
  });
  
  const [showProfile, setShowProfile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const [footerEmail, setFooterEmail] = useState('');

  // --- GLOBAL EMERGENCY STATE ---
  const [isEmergencyActive, setIsEmergencyActive] = useState(false);

  // Ensure profile loads if user changes (though user is static now)
  useEffect(() => {
    if (currentUser?.email) {
      const storageKey = `healthguard_profile_${currentUser.email}`;
      const storedProfile = localStorage.getItem(storageKey);
      
      if (storedProfile) {
        setPatientProfile(JSON.parse(storedProfile));
      } else {
        setPatientProfile(BLANK_PATIENT_PROFILE);
      }
    } else {
      setPatientProfile(BLANK_PATIENT_PROFILE);
    }
  }, [currentUser]);

  const handleProfileUpdate = (newProfile: PatientProfile) => {
    setPatientProfile(newProfile);
    if (currentUser?.email) {
       localStorage.setItem(`healthguard_profile_${currentUser.email}`, JSON.stringify(newProfile));
    }
  };

  const handleUserUpdate = (updates: any) => {
      if (!currentUser) return;
      const updatedUser = { ...currentUser, ...updates };
      setCurrentUser(updatedUser);
      // We still save to local storage for consistency in this session, 
      // even if login is removed, so name updates persist on refresh.
      if (updatedUser.email) {
         localStorage.setItem(`healthguard_current_session`, JSON.stringify(updatedUser));
      }
  };

  const handleEmailSubscription = () => {
      if (!footerEmail.trim()) return;
      const subject = encodeURIComponent("HealthGuard Alert Subscription");
      const body = encodeURIComponent(`I would like to subscribe to health alerts.\n\nUser Email: ${footerEmail}\nUser Name: ${currentUser?.name || 'Guest'}`);
      const mailtoLink = `mailto:alfesanishuvo31@gmail.com?subject=${subject}&body=${body}`;
      window.location.href = mailtoLink;
      setFooterEmail('');
  };

  const medications = useMemo(() => parseProfileMedications(patientProfile?.currentMedications || []), [patientProfile]);
  const antibioticRisk = useMemo(() => calculateAntibioticRisk(patientProfile), [patientProfile]);
  const unreadCount = notifications.filter(n => !n.read).length;
  
  const activeMed = useMemo(() => {
      if (medications.length === 0) return null;
      const sortedMeds = [...medications].sort((a, b) => a.nextDose.localeCompare(b.nextDose));
      return sortedMeds[0];
  }, [medications]);

  const aiInsightText = useMemo(() => {
      const isProfileBlank = !patientProfile.age && patientProfile.chronicDiseases.length === 0;
      if (isProfileBlank) return "Welcome! Please tap the User Profile icon above to enter your details. I'll then create a personalized health plan for you.";
      const age = patientProfile.age || 'unknown';
      const conditions = patientProfile.chronicDiseases.length > 0 ? `managing ${patientProfile.chronicDiseases.join(', ')}` : 'maintaining health';
      if (medications.length > 0) return `Based on your age (${age}) and condition (${conditions}), we've optimized your dashboard for "${medications[0].name}".`;
      if (patientProfile.chronicDiseases.length > 0) return `I see you are managing ${patientProfile.chronicDiseases[0]}. Please add any prescribed medications in your profile to track them here.`;
      return `As you are ${conditions} at age ${age}, focus on hydration (2.5L/day) and consistent sleep for optimal immunity.`;
  }, [patientProfile, medications]);

  useEffect(() => {
    const root = window.document.documentElement;
    if (settings.darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    const body = window.document.body;
    if (settings.highRefreshRate) body.classList.add('high-performance-mode');
    else body.classList.remove('high-performance-mode');
    if (settings.highContrast) body.classList.add('high-contrast');
    else body.classList.remove('high-contrast');
    localStorage.setItem('healthguard_settings', JSON.stringify(settings));
  }, [settings]);

  return (
    <div className={`min-h-screen relative ${settings.enableTextures ? 'texture-active' : ''}`}>
        {settings.enableTextures && <div className="texture-overlay fixed inset-0 pointer-events-none z-0"></div>}

        {/* FLYERS */}
        {showAntibioticFlyer && <AntibioticFlyer onClose={() => setShowAntibioticFlyer(false)} />}
        {showCampaignFlyer && <CampaignFlyer onClose={() => setShowCampaignFlyer(false)} />}

        {/* EMERGENCY OVERLAY BANNER */}
        {isEmergencyActive && (
            <div 
                onClick={() => setActiveTab('emergency')}
                className="fixed top-0 left-0 right-0 bg-red-600 text-white z-[100] p-3 flex items-center justify-center cursor-pointer animate-pulse shadow-xl pt-safe"
            >
                <AlertTriangle className="w-6 h-6 mr-3 animate-bounce" />
                <span className="font-black uppercase tracking-widest text-sm">Emergency Mode Activated - Tap to Manage</span>
            </div>
        )}

        {/* Global Overlays */}
        {showNotifications && <NotificationPanel notifications={notifications} onClose={() => setShowNotifications(false)} onClearAll={() => setNotifications([])} onRead={(id: string) => setNotifications(p => p.map(n => n.id === id ? {...n, read: true} : n))} />}
        {showSettings && <SettingsPanel onClose={() => setShowSettings(false)} settings={settings} setSettings={setSettings} />}
        
        <Layout 
            activeTab={activeTab} 
            setActiveTab={setActiveTab} 
            setShowProfile={setShowProfile}
            onShowNotifications={() => setShowNotifications(true)}
            onShowSettings={() => setShowSettings(true)}
            unreadCount={unreadCount}
            darkMode={settings.darkMode}
            userName={currentUser?.name}
            userAvatar={currentUser?.avatar}
        >
            {showProfile && (
                <UserProfile 
                    onClose={() => setShowProfile(false)} 
                    profile={patientProfile} 
                    onProfileUpdate={handleProfileUpdate} 
                    userName={currentUser?.name} 
                    userEmail={currentUser?.email}
                    userAvatar={currentUser?.avatar}
                    onUserUpdate={handleUserUpdate}
                />
            )}

            {activeTab === 'dashboard' && (
                <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500">
                    {/* Hero Section */}
                    <div className="glass-panel rounded-[2.5rem] bg-white/30 dark:bg-black/30 min-h-[360px] md:min-h-[420px] flex flex-col justify-center items-center text-center p-6 md:p-12 shadow-2xl border border-white/40 dark:border-white/10 backdrop-blur-xl relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-100/20 via-indigo-50/20 to-purple-100/20 dark:from-indigo-900/30 dark:via-slate-900/30 dark:to-black/30 z-0"></div>
                        <div className="absolute -top-32 -right-32 w-96 h-96 bg-blue-400 dark:bg-blue-600 rounded-full blur-[120px] opacity-20 dark:opacity-30 animate-float"></div>
                        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-purple-400 dark:bg-violet-600 rounded-full blur-[120px] opacity-20 dark:opacity-30 animate-float" style={{animationDelay: '2s'}}></div>

                        <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center mt-2 md:mt-4">
                            <div className="inline-block px-4 md:px-5 py-2 rounded-full border border-white/40 dark:border-white/20 bg-white/20 dark:bg-white/5 backdrop-blur-md text-slate-800 dark:text-blue-200 text-[9px] md:text-[10px] font-black tracking-[0.3em] uppercase mb-4 md:mb-6 shadow-lg">
                                Unified Health Ecosystem • Live
                            </div>
                            <h1 className="text-4xl md:text-5xl lg:text-7xl font-black text-black dark:text-white font-heading tracking-tight mb-4 md:mb-6 leading-tight drop-shadow-xl">
                                Public Health <br/> <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">Intelligence Hub</span>
                            </h1>
                            <p className="text-slate-800 dark:text-blue-100/90 text-base md:text-lg lg:text-xl font-bold leading-relaxed mb-8 md:mb-10 max-w-2xl drop-shadow-md px-2">
                                Advanced diagnostics & real-time monitoring tailored for your specific profile.
                            </p>
                            <div className="w-full max-w-xl relative group z-20 cursor-pointer" onClick={() => setActiveTab('ai-search')}>
                                <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
                                <div className="relative flex items-center bg-white/60 dark:bg-black/50 backdrop-blur-2xl rounded-2xl border border-white/40 dark:border-white/10 p-4 transition-all group-hover:bg-white/80 dark:group-hover:bg-black/70">
                                    <div className="pr-2"><Sparkles className="w-5 h-5 md:w-6 md:h-6 text-blue-500 dark:text-blue-400 animate-pulse" /></div>
                                    <span className="flex-1 ml-2 text-left text-slate-900 dark:text-white font-bold text-base md:text-lg">Ask HealthGuard AI...</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    {/* Card Grid */}
                    <div className="grid grid-cols-2 gap-4 md:gap-6">
                        <WindowCard 
                            appTitle="Alert"
                            title="Dengue"
                            gradient="from-emerald-400 via-teal-500 to-cyan-600"
                            icon={Info}
                            badges={["Urgent"]}
                            onClick={() => setActiveTab('library')}
                            actionLabel="Safety Guide"
                        >
                            High mosquito breeding detected. Clear stagnant water.
                        </WindowCard>

                        <WindowCard 
                            appTitle="Campaign"
                            title="Vitamin A+"
                            gradient="from-pink-500 via-rose-500 to-red-600"
                            icon={Megaphone}
                            badges={["Nationwide"]}
                            onClick={() => setShowCampaignFlyer(true)}
                        >
                            Annual campaign for children (6-59 months).
                        </WindowCard>

                        <GlassStatCard 
                            gradient="from-red-500 to-orange-600"
                            icon={AlertTriangle}
                            value={patientProfile.chronicDiseases.length.toString().padStart(2, '0')}
                            label="Health Alerts"
                            subLabel="Chronic Monitor"
                            onClick={() => setActiveTab('calculators')}
                        />

                        <GlassStatCard 
                            gradient={antibioticRisk.gradient}
                            icon={BadgeAlert}
                            value={antibioticRisk.level}
                            label="Antibiotics"
                            subLabel={antibioticRisk.label}
                            isSmallText={true}
                            iconColor={antibioticRisk.iconColor}
                            onClick={() => setShowAntibioticFlyer(true)}
                        />
                        
                        <GlassStatCard 
                            gradient="from-cyan-400 to-blue-500"
                            icon={CheckCircle}
                            value="98%"
                            label="Success Rate"
                            subLabel="AI Accuracy"
                            onClick={() => setActiveTab('dashboard')}
                        />

                        <GlassStatCard 
                            gradient="from-blue-500 to-indigo-600"
                            icon={TrendingUp}
                            value="04"
                            label="Active Campaigns"
                            subLabel="+2 this week"
                            onClick={() => setShowCampaignFlyer(true)}
                        />
                    </div>
                    
                    {/* Active Meds & Footer logic remains */}
                    <div onClick={() => setActiveTab('medication')} className="bg-gradient-to-r from-indigo-500 to-violet-600 rounded-[2.5rem] p-1 relative overflow-hidden shadow-xl group cursor-pointer transform transition-all hover:scale-[1.01] border border-white/20">
                      <div className="bg-white/10 dark:bg-black/10 backdrop-blur-xl rounded-[2.3rem] p-6 sm:p-8 relative overflow-hidden">
                        <div className="flex flex-col sm:flex-row justify-between items-center gap-6">
                            <div className="flex items-center gap-5">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-white rounded-full animate-ping opacity-20"></div>
                                    <div className="bg-white/20 border border-white/20 text-white p-3 md:p-4 rounded-full shadow-lg relative z-10 backdrop-blur-md">
                                    <Clock className="w-6 h-6 md:w-8 md:h-8 text-white" />
                                    </div>
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                    <span className="bg-emerald-400 text-white px-3 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest animate-pulse shadow-sm">Due Now</span>
                                    </div>
                                    <h3 className="text-2xl sm:text-3xl font-black text-white mb-1">{activeMed ? activeMed.name : 'No Meds'}</h3>
                                    <p className="text-white font-bold text-lg flex items-center"><Pill className="w-4 h-4 mr-2 text-white" /> {activeMed ? activeMed.dosage : 'Stay Healthy'}</p>
                                </div>
                            </div>
                            <button className="bg-white/20 text-white border border-white/30 px-8 py-3.5 md:py-4 rounded-2xl font-black uppercase tracking-wider hover:bg-white/30 transition-all shadow-lg shadow-indigo-900/20 transform hover:scale-105 w-full sm:w-auto">
                                Mark Taken
                            </button>
                        </div>
                      </div>
                    </div>

                    {/* Dynamic AI Insight Card */}
                     <div className="relative overflow-hidden rounded-[2.5rem] shadow-liquid text-white group cursor-pointer border border-primary-500/30" onClick={() => setActiveTab('ai-search')}>
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-600 to-blue-800 z-0 opacity-90"></div>
                        <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-4 translate-y-4 group-hover:scale-110 transition-transform duration-500">
                        <Activity className="w-40 h-40 md:w-48 md:h-48" />
                        </div>
                        <div className="relative z-10 p-6 md:p-8">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-2.5 h-2.5 bg-white rounded-full animate-pulse shadow-[0_0_10px_white]"></div>
                            <h3 className="font-extrabold text-base md:text-lg font-heading tracking-widest uppercase text-purple-100">AI Insight</h3>
                        </div>
                        <p className="text-white text-lg md:text-xl font-bold leading-relaxed mb-6 md:mb-8">{aiInsightText}</p>
                        <button 
                          className="bg-white/20 backdrop-blur-lg border border-white/40 text-white px-8 py-3.5 rounded-2xl text-sm font-bold hover:bg-white hover:text-purple-700 transition-all shadow-lg w-full md:w-auto"
                          onClick={(e) => {
                             if (patientProfile.age === null) {
                                 e.stopPropagation();
                                 setShowProfile(true);
                             }
                          }}
                        >
                            {patientProfile.age === null ? "Complete Profile" : "View Analysis"}
                        </button>
                        </div>
                    </div>
                    
                    {/* Footer */}
                    <div className="pb-12">
                        <div className="glass-panel bg-white/30 dark:bg-black/30 rounded-[2.5rem] p-6 md:p-8 text-slate-900 dark:text-white shadow-2xl relative overflow-hidden group border border-white/30 dark:border-white/10 max-w-4xl mx-auto backdrop-blur-xl">
                            <div className="relative z-10 text-center">
                                <div className="w-14 h-14 md:w-16 md:h-16 bg-blue-50/50 dark:bg-white/10 rounded-2xl flex items-center justify-center mb-4 md:mb-6 border border-blue-100/50 dark:border-white/10 mx-auto backdrop-blur-md">
                                    <Mail className="w-7 h-7 md:w-8 md:h-8 text-blue-500 dark:text-blue-400" />
                                </div>
                                <h3 className="text-2xl md:text-3xl font-black font-heading mb-3">Stay Protected</h3>
                                <p className="text-slate-600 dark:text-slate-300 mb-6 md:mb-8 font-bold max-w-lg mx-auto text-base md:text-lg">Get health security alerts tailored to your specific medical profile.</p>
                                <div className="flex gap-2 max-w-md mx-auto">
                                    <input 
                                      type="email" 
                                      placeholder="Email address" 
                                      className="flex-1 bg-white/40 dark:bg-white/5 border border-white/30 dark:border-white/10 rounded-xl px-4 md:px-6 py-3 md:py-4 text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold backdrop-blur-md"
                                      value={footerEmail}
                                      onChange={(e) => setFooterEmail(e.target.value)}
                                    />
                                    <button 
                                      onClick={handleEmailSubscription}
                                      className="bg-blue-600 hover:bg-blue-500 text-white px-6 md:px-8 py-3 md:py-4 rounded-xl font-bold transition-colors shadow-lg"
                                    >
                                        <Send className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                        {/* Developer Credits */}
                        <div className="mt-12 md:mt-16 text-center">
                            <p className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.3em] mb-4">Developed By</p>
                            <div className="flex flex-col items-center space-y-2">
                                <h3 className="text-xl md:text-2xl font-black text-black dark:text-white font-heading tracking-tight drop-shadow-sm">Alfesani Shuvo</h3>
                                <span className="text-[10px] font-bold text-slate-400 uppercase">&</span>
                                <h3 className="text-xl md:text-2xl font-black text-black dark:text-white font-heading tracking-tight drop-shadow-sm">Polash Sutra Dhar</h3>
                            </div>
                            <div className="mt-6 flex flex-col items-center gap-3">
                                <a href="mailto:alfesanishuvo31@gmail.com" className="inline-flex items-center justify-center px-5 py-2.5 bg-white/40 dark:bg-white/10 hover:bg-slate-900 dark:hover:bg-white hover:text-white dark:hover:text-slate-900 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-all duration-300 border border-white/30 dark:border-white/10 backdrop-blur-sm">
                                    <Mail className="w-3.5 h-3.5 mr-2" /> alfesanishuvo31@gmail.com
                                </a>
                                <a href="mailto:polash4505@gmail.com" className="inline-flex items-center justify-center px-5 py-2.5 bg-white/40 dark:bg-white/10 hover:bg-slate-900 dark:hover:bg-white hover:text-white dark:hover:text-slate-900 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-all duration-300 border border-white/30 dark:border-white/10 backdrop-blur-sm">
                                    <Mail className="w-3.5 h-3.5 mr-2" /> polash4505@gmail.com
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* TABS */}
            {activeTab === 'medication' && <MedicationDashboard medications={medications} patientProfile={patientProfile} />}
            {activeTab === 'scan' && <PrescriptionScanner patientProfile={patientProfile} onProfileUpdate={handleProfileUpdate} />}
            {activeTab === 'medicine' && <MedicineDirectory />}
            {activeTab === 'professionals' && <ProfessionalNetwork onAiSearch={(q) => setActiveTab('ai-search')} patientProfile={patientProfile} />}
            {activeTab === 'calculators' && <HealthCalculators patientProfile={patientProfile} />}
            {activeTab === 'emergency' && <EmergencyDirectory isEmergencyActive={isEmergencyActive} setEmergencyActive={setIsEmergencyActive} patientProfile={patientProfile} />}
            {activeTab === 'ai-search' && <SymptomChat initialQuery="" patientProfile={patientProfile} userAvatar={currentUser?.avatar} />}
            {activeTab === 'herbal' && <MedicinalPlants />}
            {activeTab === 'library' && <ScientificLibrary />}
            {activeTab === 'weather' && <WeatherHealth />}
        </Layout>
    </div>
  );
}
