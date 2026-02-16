
import React, { useState, useEffect } from 'react';
import { 
  Activity, Pill, Users, Calculator, 
  Bell, Home, BookOpen, Sparkles, Leaf, Settings, User, Menu, X, Tablets, CloudSun, ScanLine
} from 'lucide-react';
import { CURRENT_USER, BACKGROUND_IMAGES } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  setShowProfile: (show: boolean) => void;
  onShowNotifications: () => void;
  onShowSettings: () => void;
  unreadCount: number;
  darkMode: boolean;
  userName?: string;
  userAvatar?: string;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  activeTab, 
  setActiveTab, 
  setShowProfile,
  onShowNotifications,
  onShowSettings,
  unreadCount,
  darkMode,
  userName,
  userAvatar
}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % BACKGROUND_IMAGES.length);
    }, 10000); // Change every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { id: 'dashboard', icon: Home, label: 'Home' },
    { id: 'medication', icon: Pill, label: 'My Meds' },
    { id: 'scan', icon: ScanLine, label: 'Scan Rx' },
    { id: 'medicine', icon: Tablets, label: 'Medicine' }, 
    { id: 'professionals', icon: Users, label: 'Doctors' },
    { id: 'calculators', icon: Calculator, label: 'Vitals' },
    { id: 'emergency', icon: Activity, label: 'Emergency' },
    { id: 'herbal', icon: Leaf, label: 'Medicinal Plants' }, 
    { id: 'weather', icon: CloudSun, label: 'Weather & Health' },
    { id: 'library', icon: BookOpen, label: 'Library' },
    { id: 'ai-search', icon: Sparkles, label: 'AI Chat' },
  ];

  return (
    <div className="min-h-screen relative overflow-x-hidden selection:bg-primary-500 selection:text-white text-black dark:text-white">
      {/* Dynamic Background Slideshow - Fixed with dvh for mobile browsers */}
      <div className="fixed inset-0 z-[-1] h-[100dvh] w-screen overflow-hidden pointer-events-none bg-slate-900">
        {BACKGROUND_IMAGES.map((img, index) => (
          <div
            key={img}
            className={`absolute inset-0 transition-opacity duration-[2000ms] ease-in-out ${
              index === currentImageIndex ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {/* Preload next image for smoothness, only render current and next */}
            <img src={img} alt="" className="w-full h-full object-cover scale-110 animate-[float_25s_ease-in-out_infinite]" />
            {/* Overlay for readability - Adjusted for Day Mode visibility */}
            <div className={`absolute inset-0 transition-colors duration-500 ${darkMode ? 'bg-black/60' : 'bg-white/20'}`}></div>
            {/* Heavier Blur for "Wallpaper" effect */}
            <div className="absolute inset-0 backdrop-blur-md"></div> 
          </div>
        ))}
      </div>

      <div className="relative z-10 flex flex-col lg:flex-row min-h-screen">
        {/* Desktop Sidebar - LIQUID GLASS UI */}
        <aside className="hidden lg:flex flex-col w-24 xl:w-72 h-screen sticky top-0 border-r border-white/20 bg-white/10 dark:bg-black/30 backdrop-blur-[40px] shadow-[0_0_40px_rgba(0,0,0,0.05)] z-40 transition-all duration-300">
          <div className="p-8 flex items-center justify-center xl:justify-start space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/30">
               <Activity className="w-6 h-6 text-white" />
            </div>
            <span className="hidden xl:block text-xl font-black tracking-tight font-heading text-black dark:text-white drop-shadow-sm">HealthGuard</span>
          </div>

          <nav className="flex-1 px-4 space-y-2 py-4 overflow-y-auto no-scrollbar">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center p-3.5 rounded-2xl transition-all duration-300 group relative overflow-hidden ${
                    isActive 
                      ? 'bg-primary-600/90 text-white shadow-lg shadow-primary-600/20 backdrop-blur-md' 
                      : 'text-slate-800 dark:text-white hover:bg-white/20 dark:hover:bg-white/10 hover:text-black dark:hover:text-white'
                  }`}
                >
                  <div className={`p-2 rounded-xl transition-all ${isActive ? 'bg-white/20' : 'bg-white/0 group-hover:bg-white/20'}`}>
                    <Icon className={`w-5 h-5 ${isActive ? 'animate-pulse-slow' : ''}`} />
                  </div>
                  <span className={`hidden xl:block ml-4 font-bold text-sm tracking-wide ${isActive ? 'text-white' : ''}`}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Mobile Header - FLOATING LIQUID GLASS ISLAND */}
        <div className="lg:hidden fixed top-4 left-4 right-4 z-50">
           <div className="glass-panel rounded-[2rem] px-4 py-3 shadow-2xl border border-white/30 dark:border-white/10 bg-white/40 dark:bg-black/40 backdrop-blur-[40px] flex items-center justify-between">
             {/* Profile is now accessed via the App Logo area */}
             <button onClick={() => setShowProfile(true)} className="flex items-center space-x-3 active:opacity-70 transition-opacity">
                <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-blue-600 rounded-full flex items-center justify-center shadow-md border border-white/20">
                   <Activity className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-black text-black dark:text-white font-heading tracking-tight drop-shadow-sm">HealthGuard</span>
             </button>
             <div className="flex items-center gap-2">
                 <button onClick={onShowNotifications} className="p-2.5 text-black dark:text-white bg-white/20 dark:bg-black/20 rounded-full hover:bg-white/30 transition-colors relative backdrop-blur-md border border-white/10">
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 border-2 border-white dark:border-slate-900 rounded-full animate-pulse"></span>}
                 </button>
                 <button onClick={onShowSettings} className="p-2.5 text-black dark:text-white bg-white/20 dark:bg-black/20 rounded-full hover:bg-white/30 transition-colors backdrop-blur-md border border-white/10">
                    <Settings className="w-5 h-5" />
                 </button>
                 <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2.5 text-black dark:text-white bg-white/20 dark:bg-black/20 rounded-full hover:bg-white/30 transition-colors backdrop-blur-md border border-white/10">
                    {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                 </button>
             </div>
           </div>
        </div>

        {/* Mobile Menu Overlay */}
        {mobileMenuOpen && (
           <div className="fixed inset-0 z-40 bg-white/90 dark:bg-black/90 backdrop-blur-[50px] pt-28 px-6 lg:hidden animate-in slide-in-from-top-10 flex flex-col pb-safe">
              <div className="grid grid-cols-2 gap-4 overflow-y-auto pb-24">
                 {navItems.map((item) => {
                   const Icon = item.icon;
                   return (
                     <button
                        key={item.id}
                        onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); }}
                        className={`flex flex-col items-center justify-center p-6 rounded-[2rem] border transition-all active:scale-95 backdrop-blur-md ${
                          activeTab === item.id 
                          ? 'bg-primary-600 border-primary-500 text-white shadow-lg' 
                          : 'bg-white/40 dark:bg-white/5 border-white/20 text-slate-900 dark:text-white'
                        }`}
                     >
                        <Icon className="w-8 h-8 mb-3" />
                        <span className="font-bold text-center">{item.label}</span>
                     </button>
                   )
                 })}
              </div>
           </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 w-full max-w-7xl mx-auto p-4 lg:p-10 pt-28 lg:pt-10 flex flex-col min-h-screen pb-28 lg:pb-10">
           <header className="hidden lg:flex justify-between items-center mb-10">
              <div className="glass-panel bg-white/20 dark:bg-black/20 p-6 rounded-[2rem] backdrop-blur-2xl border border-white/30">
                 <h2 className="text-3xl font-black text-black dark:text-white font-heading tracking-tight">
                    Good Morning, <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-purple-600 dark:from-primary-400 dark:to-purple-400">{userName || 'Member'}</span>
                 </h2>
                 <p className="text-slate-800 dark:text-slate-200 font-bold mt-1 pl-1 opacity-80">Here is your daily health intelligence briefing.</p>
              </div>
              <div className="flex items-center space-x-4">
                 <button onClick={onShowNotifications} className="p-3 rounded-full bg-white/20 dark:bg-black/20 border border-white/30 dark:border-white/10 text-slate-800 dark:text-white hover:bg-white/40 dark:hover:bg-white/20 transition-all relative group shadow-lg backdrop-blur-md hover:scale-105">
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && <span className="absolute top-2 right-2.5 w-2.5 h-2.5 bg-red-500 border-2 border-white dark:border-slate-900 rounded-full animate-pulse"></span>}
                 </button>
                 <button onClick={onShowSettings} className="p-3 rounded-full bg-white/20 dark:bg-black/20 border border-white/30 dark:border-white/10 text-slate-800 dark:text-white hover:bg-white/40 dark:hover:bg-white/20 transition-all hover:rotate-90 duration-500 shadow-lg backdrop-blur-md hover:scale-105">
                    <Settings className="w-5 h-5" />
                 </button>
                 <button onClick={() => setShowProfile(true)} className="p-1 rounded-full bg-white/20 dark:bg-black/20 border border-white/30 dark:border-white/10 text-slate-800 dark:text-white hover:bg-white/40 dark:hover:bg-white/20 transition-all shadow-lg backdrop-blur-md hover:scale-105 overflow-hidden group">
                    {/* App Logo as Profile Button */}
                    <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-blue-600 rounded-full flex items-center justify-center border border-white/30 shadow-sm">
                       <Activity className="w-5 h-5 text-white" />
                    </div>
                 </button>
              </div>
           </header>

           <div className="flex-1 w-full">{children}</div>
        </main>

        {/* Aesthetic Mobile Bottom Bar - FLOATING LIQUID GLASS ISLAND */}
        <div className="lg:hidden fixed bottom-6 left-6 right-6 z-50">
             <div className="glass-panel rounded-[2.5rem] bg-white/40 dark:bg-black/40 backdrop-blur-[40px] border border-white/30 dark:border-white/10 px-4 py-3 flex justify-between items-center shadow-2xl">
                 <button onClick={() => setActiveTab('dashboard')} className={`flex flex-col items-center p-2 active:scale-90 transition-transform ${activeTab === 'dashboard' ? 'text-primary-700 dark:text-white drop-shadow-sm scale-110' : 'text-slate-700 dark:text-slate-400'}`}>
                    <Home className="w-6 h-6" />
                 </button>
                 <button onClick={() => setActiveTab('medication')} className={`flex flex-col items-center p-2 active:scale-90 transition-transform ${activeTab === 'medication' ? 'text-primary-700 dark:text-white drop-shadow-sm scale-110' : 'text-slate-700 dark:text-slate-400'}`}>
                    <Pill className="w-6 h-6" />
                 </button>
                 <button onClick={() => setActiveTab('ai-search')} className="p-4 rounded-full bg-gradient-to-r from-primary-600 to-blue-600 text-white shadow-lg shadow-primary-600/30 -mt-14 border-[6px] border-transparent scale-110 active:scale-95 transition-transform backdrop-blur-sm">
                    <Sparkles className="w-6 h-6 animate-pulse-slow" />
                 </button>
                 <button onClick={() => setActiveTab('herbal')} className={`flex flex-col items-center p-2 active:scale-90 transition-transform ${activeTab === 'herbal' ? 'text-primary-700 dark:text-white drop-shadow-sm scale-110' : 'text-slate-700 dark:text-slate-400'}`}>
                    <Leaf className="w-6 h-6" />
                 </button>
                 {/* Medicine Tab replaces Profile in Bottom Bar */}
                 <button onClick={() => setActiveTab('medicine')} className={`flex flex-col items-center p-2 active:scale-90 transition-transform ${activeTab === 'medicine' ? 'text-primary-700 dark:text-white drop-shadow-sm scale-110' : 'text-slate-700 dark:text-slate-400'}`}>
                    <Tablets className="w-6 h-6" />
                 </button>
             </div>
        </div>
      </div>
    </div>
  );
};