
import React, { useState } from 'react';
import { Search, Tablets, Activity, AlertTriangle, Baby, ShieldAlert, DollarSign, Factory, Info, Pill, Stethoscope, AlertOctagon, CheckCircle2, ArrowRight, Loader2, Package, MessageSquare } from 'lucide-react';
import { searchMedicineDatabase } from '../services/aiService';
import { MedicineDetails } from '../types';

export const MedicineDirectory = () => {
  const [query, setQuery] = useState('');
  const [medicine, setMedicine] = useState<MedicineDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (!query.trim()) return;
    
    setLoading(true);
    setHasSearched(true);
    setError('');
    setMedicine(null);
    
    try {
        const result = await searchMedicineDatabase(query);
        if (result) {
            setMedicine(result);
        } else {
            setError('Medicine not found in Bangladesh database. Please check the spelling.');
        }
    } catch (e) {
        setError('Network error. Please try again.');
    } finally {
        setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  const InfoSection = ({ icon: Icon, title, children, colorClass = "text-slate-700 dark:text-slate-300" }: any) => (
      <div className="bg-white/40 dark:bg-white/5 rounded-2xl p-5 border border-white/50 dark:border-white/10 backdrop-blur-sm">
          <h4 className="flex items-center text-sm font-extrabold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-3">
              <Icon className="w-4 h-4 mr-2" /> {title}
          </h4>
          <div className={`text-sm font-medium leading-relaxed ${colorClass}`}>
              {children}
          </div>
      </div>
  );

  return (
    <div className="space-y-8 pb-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white font-heading tracking-tight">Medicine Directory</h1>
            <p className="text-slate-600 dark:text-slate-300 font-semibold text-lg mt-1">Comprehensive Drug Index (DIMS & Medex Data)</p>
        </div>
      </header>

      {/* Search Area */}
      <div className="glass-panel p-8 rounded-[2.5rem] shadow-glass border-white/60 dark:border-white/10 relative overflow-hidden">
          <div className="relative z-10 max-w-3xl mx-auto text-center">
              <div className="w-16 h-16 bg-primary-100 dark:bg-white/10 rounded-2xl mx-auto flex items-center justify-center mb-6 shadow-inner">
                  <Tablets className="w-8 h-8 text-primary-600 dark:text-white" />
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Find Medicines in Bangladesh</h2>
              <p className="text-slate-600 dark:text-slate-400 mb-8">Search by Brand Name (e.g., Napa) or Generic Name (e.g., Paracetamol)</p>
              
              <div className="relative">
                  <input 
                    type="text" 
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Enter medicine name..." 
                    className="w-full glass-input pl-6 pr-16 py-5 rounded-2xl text-lg font-bold dark:text-white shadow-lg focus:ring-4 focus:ring-primary-500/20 outline-none"
                  />
                  <button 
                    onClick={handleSearch}
                    disabled={loading}
                    className="absolute right-2.5 top-2.5 bottom-2.5 px-6 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold hover:scale-105 active:scale-95 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center"
                  >
                      {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                  </button>
              </div>
          </div>
          
          {/* Decorative BG */}
          <div className="absolute top-0 left-0 w-64 h-64 bg-blue-400/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-purple-400/20 rounded-full blur-3xl translate-x-1/2 translate-y-1/2 pointer-events-none"></div>
      </div>

      {/* Results Area */}
      {loading && !medicine && (
          <div className="text-center py-20 animate-pulse">
              <p className="text-slate-500 dark:text-slate-400 font-bold">Consulting Pharmaceutical Database...</p>
          </div>
      )}

      {!loading && hasSearched && !medicine && error && (
          <div className="glass-panel p-8 rounded-[2rem] text-center border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-900/10">
              <AlertOctagon className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-red-700 dark:text-red-400 mb-2">No Results Found</h3>
              <p className="text-red-600/80 dark:text-red-300">{error}</p>
          </div>
      )}

      {!loading && medicine && (
          <div className="animate-in slide-in-from-bottom-8 duration-500">
              {/* Header Card */}
              <div className="glass-panel p-8 rounded-[2.5rem] shadow-xl border-white/60 dark:border-white/10 bg-gradient-to-br from-white/80 to-white/40 dark:from-slate-900/80 dark:to-slate-900/40 backdrop-blur-xl mb-6 relative overflow-hidden">
                   
                   <div className="relative z-10 flex flex-col md:flex-row items-start gap-8">
                       <div className="flex-1 w-full">
                           <div className="flex flex-wrap items-center gap-3 mb-3">
                               <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded-lg text-xs font-black uppercase tracking-widest">
                                   {medicine.therapeuticClass}
                               </span>
                               <span className="px-3 py-1 bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-bold uppercase tracking-wide flex items-center">
                                   <Factory className="w-3 h-3 mr-1.5" /> {medicine.manufacturer}
                               </span>
                           </div>
                           <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white font-heading tracking-tight mb-2 break-words">
                               {medicine.brandName}
                           </h2>
                           <p className="text-xl text-slate-600 dark:text-slate-300 font-medium flex flex-wrap items-center gap-2">
                               <Activity className="w-5 h-5 text-emerald-500 flex-shrink-0" /> 
                               {medicine.genericName} <span className="opacity-30 hidden md:inline">|</span> <span className="font-bold bg-slate-100 dark:bg-white/10 px-2 py-0.5 rounded-lg text-sm">{medicine.strength}</span>
                           </p>
                       </div>
                       
                       {/* Quick Price Check (Top Right) */}
                       <div className="w-full md:w-auto bg-white/60 dark:bg-black/40 p-4 rounded-2xl border border-white/50 dark:border-white/10 backdrop-blur-md text-right min-w-[160px] flex-shrink-0">
                           <p className="text-xs font-extrabold text-slate-400 uppercase tracking-widest mb-1">Approx Price</p>
                           <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 flex items-center justify-end">
                               <span className="text-lg mr-1">৳</span> {medicine.price}
                           </p>
                           {medicine.packSize && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-semibold">{medicine.packSize}</p>}
                       </div>
                   </div>

                   {/* Dedicated Price & Pack Size Row */}
                   <div className="relative z-10 mt-8 pt-6 border-t border-slate-200/50 dark:border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4">
                       <div className="bg-emerald-50/80 dark:bg-emerald-900/20 p-5 rounded-2xl border border-emerald-100 dark:border-emerald-800 flex items-center justify-between shadow-sm">
                           <div>
                               <p className="text-xs font-extrabold text-emerald-800 dark:text-emerald-400 uppercase tracking-widest mb-1">Market Price</p>
                               <p className="text-4xl font-black text-emerald-700 dark:text-emerald-300 tracking-tight">
                                   <span className="text-2xl mr-1 align-top">৳</span>{medicine.price}
                               </p>
                           </div>
                           <div className="p-3 bg-emerald-100 dark:bg-emerald-800 rounded-full text-emerald-600 dark:text-emerald-200">
                               <DollarSign className="w-8 h-8" />
                           </div>
                       </div>

                       <div className="bg-blue-50/80 dark:bg-blue-900/20 p-5 rounded-2xl border border-blue-100 dark:border-blue-800 flex items-center justify-between shadow-sm">
                           <div>
                               <p className="text-xs font-extrabold text-blue-800 dark:text-blue-400 uppercase tracking-widest mb-1">Packaging</p>
                               <p className="text-xl font-black text-blue-900 dark:text-blue-100 leading-tight">
                                   {medicine.packSize || 'Standard Pack'}
                               </p>
                           </div>
                           <div className="p-3 bg-blue-100 dark:bg-blue-800 rounded-full text-blue-600 dark:text-blue-200">
                               <Package className="w-8 h-8" />
                           </div>
                       </div>
                   </div>
              </div>

              {/* AI COUNSELING TIPS - NEW FEATURE */}
              {medicine.counselingTips && medicine.counselingTips.length > 0 && (
                  <div className="glass-panel p-6 rounded-[2rem] border border-purple-100 dark:border-purple-900/50 bg-purple-50/50 dark:bg-purple-900/10 mb-6 animate-in fade-in slide-in-from-bottom-4">
                      <h4 className="flex items-center text-sm font-extrabold uppercase tracking-widest text-purple-700 dark:text-purple-300 mb-4">
                          <MessageSquare className="w-5 h-5 mr-2" /> Pharmacist's Advice (AI)
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {medicine.counselingTips.map((tip, idx) => (
                              <div key={idx} className="flex items-start bg-white/60 dark:bg-black/20 p-4 rounded-xl border border-purple-100 dark:border-purple-900/30">
                                  <div className="w-6 h-6 rounded-full bg-purple-100 dark:bg-purple-800 text-purple-600 dark:text-purple-200 flex items-center justify-center font-bold text-xs mr-3 flex-shrink-0">
                                      {idx + 1}
                                  </div>
                                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 leading-relaxed">
                                      {tip}
                                  </p>
                              </div>
                          ))}
                      </div>
                  </div>
              )}

              {/* Details Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <InfoSection icon={CheckCircle2} title="Indications (Uses)">
                      <ul className="space-y-2">
                          {medicine.indications.map((ind, i) => (
                              <li key={i} className="flex items-start">
                                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 mr-3 flex-shrink-0"></div>
                                  {ind}
                              </li>
                          ))}
                      </ul>
                  </InfoSection>

                  <InfoSection icon={Info} title="Dosage Administration">
                      <div className="space-y-4">
                          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800/50">
                              <p className="text-xs font-bold text-blue-600 dark:text-blue-300 uppercase mb-1">Adult Dose</p>
                              <p className="text-slate-800 dark:text-slate-200">{medicine.adultDose}</p>
                          </div>
                          <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-xl border border-purple-100 dark:border-purple-800/50">
                              <p className="text-xs font-bold text-purple-600 dark:text-purple-300 uppercase mb-1 flex items-center"><Baby className="w-3 h-3 mr-1"/> Child Dose</p>
                              <p className="text-slate-800 dark:text-slate-200">{medicine.childDose}</p>
                          </div>
                      </div>
                  </InfoSection>

                  <div className="glass-panel p-6 rounded-[2rem] border-white/60 dark:border-white/10 lg:col-span-2 bg-gradient-to-r from-red-50/50 to-transparent dark:from-red-900/10 dark:to-transparent">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div>
                              <h4 className="flex items-center text-sm font-extrabold uppercase tracking-widest text-red-600 dark:text-red-400 mb-4">
                                  <AlertTriangle className="w-5 h-5 mr-2" /> Side Effects
                              </h4>
                              <div className="flex flex-wrap gap-2">
                                  {medicine.sideEffects.map((effect, i) => (
                                      <span key={i} className="px-3 py-1.5 bg-white/60 dark:bg-white/10 rounded-lg text-sm font-bold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/5">
                                          {effect}
                                      </span>
                                  ))}
                              </div>
                          </div>
                          <div>
                              <h4 className="flex items-center text-sm font-extrabold uppercase tracking-widest text-red-600 dark:text-red-400 mb-4">
                                  <ShieldAlert className="w-5 h-5 mr-2" /> Contraindications
                              </h4>
                              <ul className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                                  {medicine.contraindications.map((c, i) => (
                                      <li key={i} className="flex items-start">
                                          <ArrowRight className="w-4 h-4 text-red-400 mr-2 mt-0.5" /> {c}
                                      </li>
                                  ))}
                              </ul>
                          </div>
                      </div>
                  </div>

                  <InfoSection icon={Stethoscope} title="Pharmacology">
                      <div className="space-y-4">
                           <div>
                               <p className="text-xs font-bold text-slate-400 uppercase mb-1">Mode of Action</p>
                               <p className="text-slate-800 dark:text-slate-200">{medicine.modeOfAction}</p>
                           </div>
                           <div>
                               <p className="text-xs font-bold text-slate-400 uppercase mb-1">Pregnancy Category</p>
                               <span className={`px-3 py-1 rounded-lg text-xs font-black uppercase ${
                                   medicine.pregnancyCategory.includes('A') || medicine.pregnancyCategory.includes('B') 
                                   ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300'
                                   : 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300'
                               }`}>
                                   {medicine.pregnancyCategory}
                               </span>
                           </div>
                      </div>
                  </InfoSection>

                  <InfoSection icon={Activity} title="Interactions">
                      <p className="text-slate-700 dark:text-slate-300">{medicine.interaction}</p>
                  </InfoSection>
              </div>
              
              <div className="mt-6 text-center text-xs font-bold text-slate-400">
                  Data Source: AI Simulation of DGDA Bangladesh / DIMS / Medex
              </div>
          </div>
      )}
    </div>
  );
};
