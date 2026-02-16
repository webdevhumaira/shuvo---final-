
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Leaf, Search, ShieldCheck, Globe, X, Sparkles, Filter, AlertTriangle, BookOpen, Beaker, Droplets, RefreshCw, Camera, BadgeCheck, ChevronLeft, ChevronRight, Info, Maximize2, Download, Share2, ZoomIn, Flag, ImageIcon, Loader2, ArrowRight } from 'lucide-react';
import { MOCK_MEDICINAL_PLANTS } from '../constants';
import { MedicinalPlant, ImageMetadata } from '../types';
import { analyzeHerbalRemedy, searchMedicinalPlantDatabase } from '../services/aiService';

// Helper Component for Robust Image Loading
const PlantImage = ({ src, alt, className }: { src: string, alt: string, className?: string }) => {
    const [error, setError] = useState(false);
    
    if (error || !src) {
        return (
            <div className={`bg-slate-100 dark:bg-white/5 flex items-center justify-center ${className}`}>
                <Leaf className="w-1/3 h-1/3 text-emerald-200 dark:text-emerald-800 opacity-50" />
            </div>
        );
    }
    
    return (
        <img 
            src={src} 
            alt={alt} 
            className={className} 
            onError={() => setError(true)} 
        />
    );
};

export const MedicinalPlants = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [allPlants, setAllPlants] = useState<MedicinalPlant[]>(MOCK_MEDICINAL_PLANTS);
  const [isSearching, setIsSearching] = useState(false);
  
  const [selectedPlant, setSelectedPlant] = useState<MedicinalPlant | null>(null);
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isThinking, setIsThinking] = useState(false);
  const [galleryFilter, setGalleryFilter] = useState<'All' | 'Photograph' | 'Figure'>('All');
  
  // --- DETAIL SCREEN STATE ---
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeTab, setActiveTab] = useState<'Info' | 'Uses' | 'Preparations' | 'Images' | 'References'>('Info');
  const [showFullscreen, setShowFullscreen] = useState(false);

  const filteredPlants = useMemo(() => {
    return allPlants.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      p.scientificName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.vernacularName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, allPlants]);

  const handleOnlineSearch = async () => {
      if (!searchTerm.trim()) return;
      setIsSearching(true);
      try {
          const result = await searchMedicinalPlantDatabase(searchTerm);
          if (result) {
              // Check if already exists to avoid dupes
              const exists = allPlants.find(p => p.name === result.name);
              if (!exists) {
                  setAllPlants(prev => [result, ...prev]);
              }
              // Auto-select the new result
              setSelectedPlant(result);
              setCurrentSlide(0); 
              setActiveTab('Info'); 
              setGalleryFilter('All');
          } else {
              alert("Plant not found in scientific database.");
          }
      } catch (e) {
          console.error(e);
          alert("Failed to fetch data. Please try again.");
      } finally {
          setIsSearching(false);
      }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
          if (filteredPlants.length === 0) {
              handleOnlineSearch();
          }
      }
  };

  const handleAiSearch = async () => {
      if(!aiQuery.trim()) return;
      setIsThinking(true);
      const response = await analyzeHerbalRemedy(aiQuery);
      setAiResponse(response);
      setIsThinking(false);
  };

  const filteredGallery = useMemo(() => {
      if (!selectedPlant || !selectedPlant.gallery) return [];
      if (galleryFilter === 'All') return selectedPlant.gallery;
      return selectedPlant.gallery.filter(img => 
          galleryFilter === 'Photograph' ? img.type === 'photograph' : img.type !== 'photograph'
      );
  }, [selectedPlant, galleryFilter]);

  // Ensure slider index is valid when filtering
  useEffect(() => {
      setCurrentSlide(0);
  }, [galleryFilter]);

  const currentImage = filteredGallery[currentSlide] || (selectedPlant ? { url: selectedPlant.image, caption: selectedPlant.name, attribution: '' } : null);

  const nextSlide = () => {
      if(filteredGallery.length > 0) {
          setCurrentSlide((prev) => (prev + 1) % filteredGallery.length);
      }
  };

  const prevSlide = () => {
      if(filteredGallery.length > 0) {
          setCurrentSlide((prev) => (prev - 1 + filteredGallery.length) % filteredGallery.length);
      }
  };

  return (
    <div className="space-y-8 pb-20">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
                <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white font-heading tracking-tight">Medicinal Plants</h1>
                <p className="text-slate-600 dark:text-slate-300 font-semibold text-lg mt-1">Verified scientific & traditional knowledge database</p>
            </div>
        </header>
        
        {/* Main Search */}
        <div className="glass-panel p-8 rounded-[2.5rem] shadow-glass border-white/60 dark:border-white/10 relative overflow-hidden">
             <div className="relative z-10">
                 <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Find Medicinal Plants</h2>
                 <div className="relative">
                    <Search className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
                    <input 
                        type="text" 
                        placeholder="Search any plant (e.g. Tulsi, Neem, Ashwagandha)..." 
                        className="w-full glass-input pl-12 pr-36 py-3 rounded-2xl font-bold dark:text-white text-lg"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyDown={handleKeyDown}
                    />
                    <button 
                       onClick={handleOnlineSearch}
                       disabled={isSearching}
                       className="absolute right-2 top-2 bottom-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 rounded-xl font-bold text-xs uppercase tracking-wider hover:scale-105 active:scale-95 transition-all flex items-center disabled:opacity-70"
                    >
                        {isSearching ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Globe className="w-4 h-4 mr-2" />}
                        {isSearching ? 'Scanning...' : 'Search DB'}
                    </button>
                </div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-3 flex items-center">
                   <Info className="w-3 h-3 mr-1" /> AI Fetch enabled: Searches Nature.com & Scientific Databases if not in local list.
                </p>
             </div>
             {/* Decorative */}
             <div className="absolute -right-10 -bottom-20 opacity-10 pointer-events-none">
                 <Leaf className="w-64 h-64 text-emerald-600" />
             </div>
        </div>

        {/* AI Identifier Section */}
        <div className="glass-panel p-6 rounded-[2rem] border-white/60 dark:border-white/10 relative overflow-hidden">
            <div className="relative z-10 flex flex-col md:flex-row gap-6 items-center">
                <div className="flex-1">
                    <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                        <Sparkles className="w-6 h-6 text-emerald-500" />
                        Plant Remedy Assistant
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 font-medium mt-2 mb-4">
                        Describe symptoms to get herbal recommendations (e.g., "Best herb for dry cough?").
                    </p>
                    <div className="flex gap-2">
                        <input 
                           type="text" 
                           placeholder="Describe symptom..."
                           className="flex-1 glass-input px-4 py-3 rounded-xl text-sm font-bold dark:text-white"
                           value={aiQuery}
                           onChange={(e) => setAiQuery(e.target.value)}
                        />
                        <button 
                           onClick={handleAiSearch}
                           disabled={isThinking}
                           className="bg-emerald-600 text-white px-6 rounded-xl font-bold hover:bg-emerald-700 transition-colors flex items-center"
                        >
                            {isThinking ? <RefreshCw className="w-5 h-5 animate-spin" /> : <ArrowRight className="w-5 h-5" />}
                        </button>
                    </div>
                </div>
            </div>
            {aiResponse && (
                <div className="mt-6 p-4 bg-emerald-50/50 dark:bg-emerald-900/20 rounded-xl border border-emerald-100 dark:border-emerald-800 text-sm font-medium text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed animate-in fade-in">
                    {aiResponse}
                </div>
            )}
        </div>

        {/* Plants Grid */}
        {filteredPlants.length === 0 && !isSearching ? (
            <div className="text-center py-20 opacity-60">
                <Leaf className="w-16 h-16 mx-auto mb-4 text-slate-400" />
                <p className="text-xl font-bold text-slate-600 dark:text-slate-400">No plants found in local list.</p>
                <button onClick={handleOnlineSearch} className="mt-4 text-emerald-600 dark:text-emerald-400 font-bold hover:underline">
                    Click to search online database
                </button>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPlants.map(plant => (
                    <div 
                        key={plant.id}
                        onClick={() => { setSelectedPlant(plant); setCurrentSlide(0); setActiveTab('Info'); setGalleryFilter('All'); }}
                        className="glass-panel p-4 rounded-[2rem] border-white/60 dark:border-white/10 hover:scale-[1.02] transition-transform cursor-pointer group shadow-sm hover:shadow-xl"
                    >
                        <div className="aspect-[4/3] rounded-2xl overflow-hidden mb-4 relative bg-slate-100 dark:bg-white/5">
                            <PlantImage src={plant.image} alt={plant.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                            <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent text-white pt-12">
                                <p className="font-black text-xl leading-none">{plant.name}</p>
                                <p className="text-xs opacity-90 italic font-serif mt-1">{plant.scientificName}</p>
                            </div>
                        </div>
                        <div className="flex justify-between items-center px-1">
                            <div className="flex gap-2 overflow-hidden">
                                {plant.therapeuticUses.slice(0,2).map(use => (
                                    <span key={use} className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 rounded-lg text-[10px] font-black uppercase tracking-wide whitespace-nowrap">
                                        {use}
                                    </span>
                                ))}
                            </div>
                            <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-emerald-500 transition-colors" />
                        </div>
                    </div>
                ))}
            </div>
        )}

        {/* Detail Modal */}
        {selectedPlant && (
            <div className="fixed inset-0 z-[100] bg-slate-900/80 backdrop-blur-xl flex items-center justify-center p-0 md:p-4 animate-in fade-in duration-300">
                <div className="bg-white dark:bg-slate-900 w-full h-full md:h-[90vh] md:rounded-[2.5rem] md:max-w-5xl overflow-hidden flex flex-col relative shadow-2xl">
                    
                    {/* Close Button */}
                    <button 
                        onClick={() => setSelectedPlant(null)}
                        className="absolute top-4 right-4 z-50 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full backdrop-blur-md transition-all"
                    >
                        <X className="w-6 h-6" />
                    </button>

                    <div className="flex flex-col md:flex-row h-full">
                        {/* Left: Media Gallery */}
                        <div className="w-full md:w-[45%] bg-black relative flex flex-col min-h-[40vh] md:min-h-0">
                            {/* Main Slider */}
                            <div className="flex-1 relative overflow-hidden group">
                                {currentImage ? (
                                    <>
                                        <img 
                                            src={currentImage.url} 
                                            alt={currentImage.caption}
                                            className="w-full h-full object-contain bg-black"
                                        />
                                        {/* Overlays */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent pointer-events-none"></div>
                                        <div className="absolute bottom-0 left-0 right-0 p-6 text-white pb-24 md:pb-6">
                                            <div className="flex items-center gap-2 mb-2">
                                                {/* Badge display logic */}
                                                {(currentImage as any).badges?.map((badge: string) => (
                                                    <span key={badge} className="px-2 py-0.5 bg-white/20 backdrop-blur-md border border-white/10 rounded-md text-[10px] font-bold uppercase tracking-wider">
                                                        {badge}
                                                    </span>
                                                ))}
                                            </div>
                                            <p className="text-sm font-medium text-white/90 line-clamp-2">
                                                {currentImage.caption}
                                            </p>
                                            <p className="text-[10px] text-white/60 mt-1">
                                                {(currentImage as any).attribution}
                                            </p>
                                        </div>
                                        
                                        {/* Navigation */}
                                        <button onClick={(e) => { e.stopPropagation(); prevSlide(); }} className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full backdrop-blur-md border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <ChevronLeft className="w-6 h-6" />
                                        </button>
                                        <button onClick={(e) => { e.stopPropagation(); nextSlide(); }} className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full backdrop-blur-md border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <ChevronRight className="w-6 h-6" />
                                        </button>
                                        <button onClick={() => setShowFullscreen(true)} className="absolute top-4 left-4 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full backdrop-blur-md">
                                            <Maximize2 className="w-5 h-5" />
                                        </button>
                                    </>
                                ) : (
                                    <div className="flex items-center justify-center h-full text-white/50">
                                        <ImageIcon className="w-16 h-16" />
                                    </div>
                                )}
                            </div>
                            
                            {/* Thumbnails Row */}
                            {filteredGallery.length > 1 && (
                                <div className="h-20 bg-slate-900 p-2 flex gap-2 overflow-x-auto no-scrollbar border-t border-white/10">
                                    {filteredGallery.map((img, idx) => (
                                        <button 
                                            key={idx}
                                            onClick={() => setCurrentSlide(idx)}
                                            className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 ${currentSlide === idx ? 'border-emerald-500 opacity-100' : 'border-transparent opacity-60 hover:opacity-80'}`}
                                        >
                                            <img src={img.url} alt="" className="w-full h-full object-cover" />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Right: Content */}
                        <div className="w-full md:w-[55%] flex flex-col bg-white dark:bg-slate-900 overflow-hidden">
                             {/* Header Info */}
                             <div className="p-6 md:p-8 border-b border-slate-100 dark:border-white/5 flex-shrink-0">
                                 <div className="flex items-start justify-between">
                                     <div>
                                         <h2 className="text-3xl font-black text-slate-900 dark:text-white font-heading leading-none mb-2">{selectedPlant.name}</h2>
                                         <p className="text-lg text-slate-600 dark:text-slate-400 font-serif italic">{selectedPlant.scientificName}</p>
                                         <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-1">{selectedPlant.vernacularName}</p>
                                     </div>
                                     <div className="hidden md:block">
                                         <Leaf className="w-10 h-10 text-emerald-100 dark:text-emerald-900" />
                                     </div>
                                 </div>
                             </div>

                             {/* Tabs */}
                             <div className="flex border-b border-slate-100 dark:border-white/5 overflow-x-auto no-scrollbar flex-shrink-0">
                                 {['Info', 'Uses', 'Preparations', 'Images', 'References'].map(tab => (
                                     <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab as any)}
                                        className={`px-6 py-4 font-bold text-sm whitespace-nowrap transition-colors border-b-2 ${
                                            activeTab === tab 
                                            ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-900/10' 
                                            : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                                        }`}
                                     >
                                         {tab}
                                     </button>
                                 ))}
                             </div>

                             {/* Tab Content */}
                             <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
                                 {activeTab === 'Info' && (
                                     <div className="space-y-6 animate-in fade-in">
                                         <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-medium text-lg">
                                             {selectedPlant.description}
                                         </p>
                                         
                                         <div className="grid grid-cols-2 gap-4">
                                             <div className="p-4 bg-slate-50 dark:bg-white/5 rounded-2xl">
                                                 <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest mb-2">Family</h4>
                                                 <p className="font-bold text-slate-900 dark:text-white">{selectedPlant.family}</p>
                                             </div>
                                             <div className="p-4 bg-slate-50 dark:bg-white/5 rounded-2xl">
                                                 <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest mb-2">Active Compounds</h4>
                                                 <p className="font-bold text-slate-900 dark:text-white">{selectedPlant.activeCompounds.join(', ')}</p>
                                             </div>
                                         </div>

                                         <div className="bg-emerald-50 dark:bg-emerald-900/20 p-5 rounded-2xl border border-emerald-100 dark:border-emerald-800">
                                             <h4 className="flex items-center text-emerald-800 dark:text-emerald-400 font-bold mb-2">
                                                 <ShieldCheck className="w-5 h-5 mr-2" /> AI Verification
                                             </h4>
                                             <p className="text-sm text-emerald-900 dark:text-emerald-100 leading-relaxed">
                                                 {selectedPlant.aiVerification?.healthGuard}
                                             </p>
                                         </div>
                                     </div>
                                 )}

                                 {activeTab === 'Uses' && (
                                     <div className="space-y-4 animate-in fade-in">
                                         <h3 className="font-bold text-lg text-slate-900 dark:text-white">Therapeutic Applications</h3>
                                         <div className="grid grid-cols-1 gap-3">
                                             {selectedPlant.therapeuticUses.map((use, i) => (
                                                 <div key={i} className="flex items-center p-3 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl shadow-sm">
                                                     <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mr-3 font-bold">
                                                         {i + 1}
                                                     </div>
                                                     <span className="font-bold text-slate-700 dark:text-slate-200">{use}</span>
                                                 </div>
                                             ))}
                                         </div>
                                     </div>
                                 )}

                                 {activeTab === 'Preparations' && (
                                     <div className="space-y-6 animate-in fade-in">
                                         <div className="p-5 bg-orange-50 dark:bg-orange-900/20 rounded-2xl border border-orange-100 dark:border-orange-800">
                                             <h4 className="flex items-center text-orange-800 dark:text-orange-400 font-bold mb-2">
                                                 <AlertTriangle className="w-5 h-5 mr-2" /> Safety Profile
                                             </h4>
                                             <p className="text-sm text-orange-900 dark:text-orange-100 leading-relaxed font-medium">
                                                 {selectedPlant.safetyProfile}
                                             </p>
                                         </div>

                                         <div>
                                             <h4 className="font-bold text-slate-900 dark:text-white mb-3">Dosage & Methods</h4>
                                             <div className="space-y-3">
                                                 {selectedPlant.preparationMethods.map((method, i) => (
                                                     <div key={i} className="flex items-start p-3">
                                                         <Beaker className="w-5 h-5 text-slate-400 mr-3 mt-0.5" />
                                                         <div>
                                                             <span className="font-bold text-slate-900 dark:text-white block">{method}</span>
                                                             {i === 0 && <span className="text-sm text-slate-500 dark:text-slate-400 mt-1">Standard dosage: {selectedPlant.dosage}</span>}
                                                         </div>
                                                     </div>
                                                 ))}
                                             </div>
                                         </div>
                                     </div>
                                 )}

                                 {activeTab === 'Images' && (
                                     <div className="animate-in fade-in space-y-6">
                                         <div className="flex gap-2 overflow-x-auto no-scrollbar">
                                             {['All', 'Photograph', 'Figure'].map(filter => (
                                                 <button
                                                     key={filter}
                                                     onClick={() => setGalleryFilter(filter as any)}
                                                     className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wide border transition-all ${
                                                         galleryFilter === filter 
                                                         ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent' 
                                                         : 'bg-white/50 dark:bg-white/5 text-slate-500 hover:bg-white dark:hover:bg-white/10 border-slate-200 dark:border-white/10'
                                                     }`}
                                                 >
                                                     {filter}
                                                 </button>
                                             ))}
                                         </div>

                                         <div className="grid grid-cols-2 gap-4">
                                             {filteredGallery.map((img, i) => (
                                                 <div 
                                                    key={i} 
                                                    className="relative aspect-square rounded-2xl overflow-hidden group cursor-pointer bg-slate-100 dark:bg-white/5"
                                                    onClick={() => { setCurrentSlide(i); setActiveTab('Info'); }} // Simplified: Jump to main slider view
                                                 >
                                                     <img src={img.url} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                                                     <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                         <div className="flex gap-3">
                                                            <button className="p-2 bg-white/20 rounded-full backdrop-blur-md text-white hover:bg-white/40"><Download className="w-5 h-5" /></button>
                                                            <button className="p-2 bg-white/20 rounded-full backdrop-blur-md text-white hover:bg-white/40"><Share2 className="w-5 h-5" /></button>
                                                         </div>
                                                     </div>
                                                     <span className="absolute bottom-2 right-2 px-2 py-1 bg-black/60 text-white text-[10px] font-bold rounded uppercase backdrop-blur-sm">
                                                         {img.type}
                                                     </span>
                                                 </div>
                                             ))}
                                         </div>
                                     </div>
                                 )}

                                 {activeTab === 'References' && (
                                     <div className="animate-in fade-in space-y-4">
                                         <h3 className="font-bold text-slate-900 dark:text-white flex items-center">
                                             <BookOpen className="w-5 h-5 mr-2 text-slate-400" /> Scientific Citations
                                         </h3>
                                         {selectedPlant.references && selectedPlant.references.length > 0 ? (
                                             <ul className="space-y-3">
                                                 {selectedPlant.references.map((ref, i) => (
                                                     <li key={i} className="p-4 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-100 dark:border-white/5 text-sm text-slate-700 dark:text-slate-300 font-serif leading-relaxed">
                                                         <span className="font-bold text-emerald-600 dark:text-emerald-400 mr-2">[{i+1}]</span>
                                                         {ref}
                                                     </li>
                                                 ))}
                                             </ul>
                                         ) : (
                                             <div className="text-center py-10 text-slate-500">
                                                 <p>No specific references listed.</p>
                                             </div>
                                         )}
                                     </div>
                                 )}
                             </div>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* Fullscreen Viewer */}
        {showFullscreen && currentImage && (
            <div className="fixed inset-0 z-[200] bg-black flex items-center justify-center animate-in zoom-in-95 duration-300">
                <button onClick={() => setShowFullscreen(false)} className="absolute top-6 right-6 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white z-50 backdrop-blur-md">
                    <X className="w-6 h-6" />
                </button>
                
                <div className="w-full h-full flex items-center justify-center relative p-4">
                    <img 
                        src={currentImage.url} 
                        alt={currentImage.caption}
                        className="max-w-full max-h-full object-contain"
                    />
                    
                    <div className="absolute bottom-10 left-0 right-0 text-center text-white pointer-events-none">
                        <p className="text-lg font-bold drop-shadow-md max-w-2xl mx-auto">{currentImage.caption}</p>
                        <p className="text-sm opacity-70 drop-shadow-md mt-1">{(currentImage as any).attribution}</p>
                    </div>

                    <button onClick={prevSlide} className="absolute left-4 p-4 text-white/50 hover:text-white transition-colors"><ChevronLeft className="w-10 h-10" /></button>
                    <button onClick={nextSlide} className="absolute right-4 p-4 text-white/50 hover:text-white transition-colors"><ChevronRight className="w-10 h-10" /></button>
                </div>
            </div>
        )}
    </div>
  );
};
