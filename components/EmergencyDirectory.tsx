
import React, { useState, useEffect, useRef } from 'react';
import { Phone, MapPin, Ambulance, Shield, Flame, Search, Volume2, VolumeX, AlertTriangle, BellRing, Siren, UserPlus, Trash2, Activity, FileText, Clock, Settings, Smartphone, X, Heart, Send, MessageCircle } from 'lucide-react';
import { EMERGENCY_SERVICES, BANGLADESH_DIVISIONS } from '../constants';
import { PatientProfile, EmergencyContact, EmergencyLog } from '../types';

interface EmergencyDirectoryProps {
  isEmergencyActive?: boolean;
  setEmergencyActive?: (active: boolean) => void;
  patientProfile?: PatientProfile;
}

export const EmergencyDirectory: React.FC<EmergencyDirectoryProps> = ({ 
  isEmergencyActive = false, 
  setEmergencyActive, 
  patientProfile 
}) => {
  // --- TABS STATE ---
  const [activeTab, setActiveTab] = useState<'sos' | 'contacts' | 'medical_id' | 'history' | 'directory'>('sos');
  
  // --- SOS SYSTEM STATE ---
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [sosMode, setSosMode] = useState<'LOUD' | 'SILENT'>('LOUD');
  const [fallDetectionEnabled, setFallDetectionEnabled] = useState(false);
  const [alarmEnabled, setAlarmEnabled] = useState(true);
  const [smsLink, setSmsLink] = useState<string>('');
  
  // --- DATA STATE ---
  const [contacts, setContacts] = useState<EmergencyContact[]>(() => {
      try {
          const saved = localStorage.getItem('hg_emergency_contacts');
          return saved ? JSON.parse(saved) : [];
      } catch { return []; }
  });
  const [history, setHistory] = useState<EmergencyLog[]>(() => {
      try {
          const saved = localStorage.getItem('hg_emergency_logs');
          return saved ? JSON.parse(saved) : [];
      } catch { return []; }
  });

  // --- FORM STATE ---
  const [newContact, setNewContact] = useState({ name: '', phone: '' });

  // --- REFS ---
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const intervalRef = useRef<any>(null);
  const locationWatchRef = useRef<number | null>(null);
  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<any>(null);
  const lastAccelerationRef = useRef({ x: 0, y: 0, z: 0 });

  // --- PERSISTENCE ---
  useEffect(() => {
      localStorage.setItem('hg_emergency_contacts', JSON.stringify(contacts));
  }, [contacts]);

  useEffect(() => {
      localStorage.setItem('hg_emergency_logs', JSON.stringify(history));
  }, [history]);

  // --- AUDIO SETUP ---
  useEffect(() => {
      audioRef.current = new Audio('https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg');
      audioRef.current.loop = true;
      return () => {
          if (audioRef.current) {
              audioRef.current.pause();
              audioRef.current = null;
          }
      };
  }, []);

  // --- GENERATE SMS LINK ---
  useEffect(() => {
      const lat = location?.lat || 0;
      const lng = location?.lng || 0;
      const mapUrl = location ? `https://maps.google.com/?q=${lat},${lng}` : 'Getting location...';
      
      // Construct message
      const messageBody = encodeURIComponent(`SOS! I need help immediately. My location: ${mapUrl}`);
      
      // Create SMS link for contacts AND Ambulance (999)
      const contactNumbers = contacts.map(c => c.phone);
      // Add 999 to recipients to satisfy "sms going to ambulance number" request
      if (!contactNumbers.includes('999')) {
          contactNumbers.push('999'); 
      }
      
      const phoneNumbers = contactNumbers.join(',');
      const link = `sms:${phoneNumbers}?body=${messageBody}`;
      setSmsLink(link);
  }, [location, contacts]);

  // --- SOS LOGIC ---
  const triggerSOS = (mode: 'LOUD' | 'SILENT', type: 'SOS_MANUAL' | 'SOS_SILENT' | 'FALL_DETECTED') => {
      if (isEmergencyActive) return; // Already active

      if (setEmergencyActive) setEmergencyActive(true);
      setSosMode(mode);
      
      // 1. Log Event
      const newLog: EmergencyLog = {
          id: Date.now().toString(),
          timestamp: Date.now(),
          type: type,
          location: 'Triangulating...',
          status: 'Active'
      };
      setHistory(prev => [newLog, ...prev]);

      // 2. Start Location Tracking
      if ('geolocation' in navigator) {
          locationWatchRef.current = navigator.geolocation.watchPosition(
              (pos) => {
                  const { latitude, longitude } = pos.coords;
                  setLocation({ lat: latitude, lng: longitude });
                  
                  // Update log with location
                  setHistory(prev => prev.map(log => log.id === newLog.id ? { ...log, location: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}` } : log));
              }, 
              (err) => console.error(err),
              { enableHighAccuracy: true }
          );
      }

      // 3. Handle Modes & AUTO CALL
      if (mode === 'LOUD') {
          // AUTO CALL AMBULANCE (999)
          window.location.href = 'tel:999';

          if (alarmEnabled) {
            audioRef.current?.play().catch(e => console.log("Audio play failed interaction policy", e));
            if (navigator.vibrate) navigator.vibrate([500, 200, 500, 200, 500]); 
          }
      } else {
          // Silent Mode - Discreet Vibration
          if (navigator.vibrate) navigator.vibrate([100, 50, 100]); 
      }

      // 4. Continuous Notify Loop (Every 10s)
      intervalRef.current = setInterval(() => {
          if (mode === 'LOUD' && alarmEnabled && navigator.vibrate) navigator.vibrate([500, 200, 500]);
      }, 10000);
  };

  const cancelSOS = () => {
      if (setEmergencyActive) setEmergencyActive(false);
      if (locationWatchRef.current) navigator.geolocation.clearWatch(locationWatchRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
      
      audioRef.current?.pause();
      if (audioRef.current) audioRef.current.currentTime = 0;
      
      // Update Log Status
      setHistory(prev => {
         if(prev.length === 0) return prev;
         const newHist = [...prev];
         if(newHist[0].status === 'Active') newHist[0].status = 'Resolved';
         return newHist;
      });
      
      alert("Emergency Mode Deactivated.");
  };

  // --- 3-TAP TRIGGER ---
  const handleSosButtonPress = () => {
      clickCountRef.current += 1;
      
      if (clickCountRef.current === 1) {
          clickTimerRef.current = setTimeout(() => {
              // Single Click Action (if not interrupted by more clicks)
              if (clickCountRef.current === 1) {
                 triggerSOS('LOUD', 'SOS_MANUAL');
              }
              clickCountRef.current = 0;
          }, 500); // 500ms window for multiple taps
      } else if (clickCountRef.current === 3) {
          // Triple Click Action - Silent
          clearTimeout(clickTimerRef.current);
          triggerSOS('SILENT', 'SOS_SILENT');
          clickCountRef.current = 0;
      }
  };

  // --- FALL DETECTION PERMISSION & LOGIC ---
  const requestMotionPermission = async () => {
      // iOS 13+ requires explicit permission for DeviceMotion
      if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
          try {
              const response = await (DeviceMotionEvent as any).requestPermission();
              if (response === 'granted') {
                  setFallDetectionEnabled(true);
              } else {
                  alert("Permission required for Fall Detection.");
              }
          } catch (e) {
              console.error(e);
          }
      } else {
          // Non-iOS or older devices
          setFallDetectionEnabled(true);
      }
  };

  const toggleFallDetection = () => {
      if (!fallDetectionEnabled) {
          requestMotionPermission();
      } else {
          setFallDetectionEnabled(false);
      }
  };

  useEffect(() => {
      if (!fallDetectionEnabled) return;

      const handleMotion = (event: DeviceMotionEvent) => {
          if (!event.accelerationIncludingGravity) return;
          
          const { x, y, z } = event.accelerationIncludingGravity;
          if (x === null || y === null || z === null) return;

          // Calculate total acceleration vector
          const acceleration = Math.sqrt(x*x + y*y + z*z);
          
          // Threshold for fall (approx 2.5g - 3g drop impact)
          // 9.8 is gravity, so > 25 is a significant impact
          if (acceleration > 25) {
              console.log("High Impact Detected", acceleration);
              triggerSOS('LOUD', 'FALL_DETECTED');
          }
      };

      window.addEventListener('devicemotion', handleMotion);
      return () => window.removeEventListener('devicemotion', handleMotion);
  }, [fallDetectionEnabled]);

  // --- CONTACTS MANAGEMENT ---
  const addContact = () => {
      if(newContact.name && newContact.phone) {
          setContacts([...contacts, { id: Date.now().toString(), ...newContact }]);
          setNewContact({ name: '', phone: '' });
      }
  };

  const removeContact = (id: string) => {
      setContacts(contacts.filter(c => c.id !== id));
  };

  const handleCall = (number: string) => {
      window.location.href = `tel:${number}`;
  };

  // --- DIRECTORY SEARCH ---
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDivision, setSelectedDivision] = useState('All');

  const filteredServices = EMERGENCY_SERVICES.filter(service => {
    const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         service.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDivision = selectedDivision === 'All' || service.division === selectedDivision;
    return matchesSearch && matchesDivision;
  });

  return (
    <div className="space-y-6">
       {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white font-heading tracking-tight">Emergency SOS</h1>
            <p className="text-slate-600 dark:text-slate-300 font-semibold text-lg mt-1">Rapid response system & medical ID</p>
        </div>
      </header>

      {/* TABS */}
      <div className="flex space-x-2 overflow-x-auto pb-2 no-scrollbar">
          {[
              { id: 'sos', label: 'SOS Hub', icon: Siren },
              { id: 'contacts', label: 'Contacts', icon: UserPlus },
              { id: 'medical_id', label: 'Medical ID', icon: Activity },
              { id: 'directory', label: 'Directory', icon: Search },
              { id: 'history', label: 'History', icon: Clock },
          ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center px-5 py-2.5 rounded-xl font-bold text-sm whitespace-nowrap transition-all ${
                    activeTab === tab.id 
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-lg' 
                    : 'bg-white/40 dark:bg-white/5 text-slate-600 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-white/10'
                }`}
              >
                  <tab.icon className="w-4 h-4 mr-2" />
                  {tab.label}
              </button>
          ))}
      </div>

      {/* --- TAB CONTENT --- */}
      
      {/* 1. SOS HUB */}
      {activeTab === 'sos' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              {/* MAIN SOS BUTTON */}
              <div className="flex flex-col items-center justify-center py-8 md:py-12">
                  {isEmergencyActive ? (
                      <div className="text-center space-y-6 w-full max-w-md">
                          <div className="relative mx-auto w-48">
                              <div className="absolute inset-0 bg-red-500 rounded-full animate-ping opacity-75"></div>
                              <div className="relative bg-red-600 w-48 h-48 rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(220,38,38,0.6)]">
                                  <Siren className="w-24 h-24 text-white animate-bounce" />
                              </div>
                          </div>
                          
                          <div className="space-y-4">
                              <div>
                                  <h2 className="text-3xl font-black text-red-600 dark:text-red-500 font-heading uppercase tracking-widest">Emergency Active</h2>
                                  <p className="text-slate-600 dark:text-slate-300 font-bold mt-2">
                                      {sosMode === 'SILENT' ? 'Silent Mode' : 'Alarm Sounding'} • Calling Ambulance (999)...
                                  </p>
                              </div>
                              
                              {/* SEND SMS BUTTON */}
                              <a 
                                href={smsLink}
                                className="block w-full bg-green-600 hover:bg-green-700 text-white p-4 rounded-2xl font-black text-lg uppercase tracking-wider shadow-xl hover:scale-[1.02] transition-all flex items-center justify-center gap-3"
                              >
                                <MessageCircle className="w-6 h-6" />
                                Send Location SMS
                              </a>

                              <button 
                                onClick={cancelSOS}
                                className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-8 py-4 rounded-2xl font-black text-lg uppercase tracking-wider shadow-xl hover:scale-[1.02] transition-transform"
                              >
                                  Stop Emergency
                              </button>
                          </div>
                          
                          {location && (
                             <div className="bg-white/50 dark:bg-white/10 p-4 rounded-xl text-sm font-mono mt-4">
                                 Lat: {location.lat.toFixed(5)} | Lng: {location.lng.toFixed(5)}
                             </div>
                          )}
                      </div>
                  ) : (
                      <div className="text-center space-y-6">
                          <button 
                            onClick={handleSosButtonPress}
                            className="group relative active:scale-95 transition-transform duration-100"
                          >
                              <div className="absolute inset-0 bg-red-500 rounded-full blur-xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
                              <div className="relative bg-gradient-to-br from-red-500 to-red-700 w-48 h-48 rounded-full flex flex-col items-center justify-center shadow-[0_10px_40px_rgba(220,38,38,0.4)] border-4 border-red-400/30">
                                  <span className="text-5xl font-black text-white font-heading tracking-tighter">SOS</span>
                                  <span className="text-[10px] text-white/80 font-bold uppercase tracking-widest mt-1">Tap 3x Silent</span>
                              </div>
                          </button>
                          <p className="text-slate-500 dark:text-slate-400 text-sm font-bold max-w-xs mx-auto">
                              Press once for loud alarm & Ambulance (999). <br/><span className="text-red-500 dark:text-red-400">Tap 3 times quickly</span> for silent alert.
                          </p>
                      </div>
                  )}
              </div>

              {/* QUICK ACTIONS */}
              <div className="grid grid-cols-2 gap-4">
                  <button onClick={() => handleCall('999')} className="bg-slate-800 dark:bg-white/10 hover:bg-slate-900 p-4 rounded-2xl flex items-center justify-center text-white transition-all">
                      <Shield className="w-6 h-6 mr-3 text-blue-400" />
                      <span className="font-bold">Police (999)</span>
                  </button>
                  <button onClick={() => handleCall('16263')} className="bg-slate-800 dark:bg-white/10 hover:bg-slate-900 p-4 rounded-2xl flex items-center justify-center text-white transition-all">
                      <Ambulance className="w-6 h-6 mr-3 text-red-400" />
                      <span className="font-bold">Ambulance</span>
                  </button>
              </div>

              {/* SETTINGS TOGGLES */}
              <div className="glass-panel p-6 rounded-[2rem] border-white/50 dark:border-white/10">
                  <h3 className="text-sm font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-4">Safety Configuration</h3>
                  <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-white/40 dark:bg-white/5 rounded-xl">
                          <div className="flex items-center">
                              <div className={`p-2 rounded-lg mr-3 ${fallDetectionEnabled ? 'bg-purple-100 text-purple-600' : 'bg-slate-100 text-slate-400'}`}>
                                  <Activity className="w-5 h-5" />
                              </div>
                              <div>
                                  <p className="font-bold text-slate-900 dark:text-white">Fall Detection</p>
                                  <p className="text-xs text-slate-500">Auto-trigger SOS on impact</p>
                              </div>
                          </div>
                          <button 
                             onClick={toggleFallDetection}
                             className={`w-12 h-7 rounded-full transition-colors p-1 ${fallDetectionEnabled ? 'bg-purple-600' : 'bg-slate-300'}`}
                          >
                              <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${fallDetectionEnabled ? 'translate-x-5' : 'translate-x-0'}`}></div>
                          </button>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-white/40 dark:bg-white/5 rounded-xl">
                          <div className="flex items-center">
                              <div className={`p-2 rounded-lg mr-3 ${alarmEnabled ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-400'}`}>
                                  {alarmEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                              </div>
                              <div>
                                  <p className="font-bold text-slate-900 dark:text-white">Loud Alarm</p>
                                  <p className="text-xs text-slate-500">Siren sound on activation</p>
                              </div>
                          </div>
                          <button 
                             onClick={() => setAlarmEnabled(!alarmEnabled)}
                             className={`w-12 h-7 rounded-full transition-colors p-1 ${alarmEnabled ? 'bg-orange-600' : 'bg-slate-300'}`}
                          >
                              <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${alarmEnabled ? 'translate-x-5' : 'translate-x-0'}`}></div>
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* 2. CONTACTS TAB */}
      {activeTab === 'contacts' && (
          <div className="space-y-6 animate-in fade-in">
             <div className="glass-panel p-6 rounded-[2rem] border-white/50 dark:border-white/10">
                 <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Trusted Contacts</h3>
                 <div className="space-y-3 mb-6">
                     {contacts.length === 0 && <p className="text-slate-500 text-sm italic text-center py-4">No contacts added yet.</p>}
                     {contacts.map(contact => (
                         <div key={contact.id} className="flex items-center justify-between p-4 bg-white/40 dark:bg-white/5 rounded-xl border border-white/40 dark:border-white/10">
                             <div className="flex items-center">
                                 <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center text-primary-600 dark:text-primary-300 font-bold mr-3">
                                     {contact.name.charAt(0)}
                                 </div>
                                 <div>
                                     <p className="font-bold text-slate-900 dark:text-white">{contact.name}</p>
                                     <p className="text-xs text-slate-500 dark:text-slate-400">{contact.phone}</p>
                                 </div>
                             </div>
                             <button onClick={() => removeContact(contact.id)} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                                 <Trash2 className="w-5 h-5" />
                             </button>
                         </div>
                     ))}
                 </div>

                 <div className="pt-4 border-t border-slate-200/50 dark:border-white/10">
                     <h4 className="text-xs font-extrabold text-slate-500 uppercase tracking-widest mb-3">Add New</h4>
                     <div className="space-y-3">
                         <input 
                           type="text" placeholder="Name" 
                           className="w-full glass-input p-3 rounded-xl text-sm font-bold dark:text-white"
                           value={newContact.name} onChange={e => setNewContact({...newContact, name: e.target.value})}
                         />
                         <input 
                           type="tel" placeholder="Phone" 
                           className="w-full glass-input p-3 rounded-xl text-sm font-bold dark:text-white"
                           value={newContact.phone} onChange={e => setNewContact({...newContact, phone: e.target.value})}
                         />
                         <button onClick={addContact} className="w-full bg-primary-600 text-white py-3 rounded-xl font-bold hover:bg-primary-700 transition-colors">
                             Save Contact
                         </button>
                     </div>
                 </div>
             </div>
          </div>
      )}

      {/* 3. MEDICAL ID */}
      {activeTab === 'medical_id' && (
          <div className="animate-in fade-in">
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/50 rounded-[2rem] p-6 md:p-8 shadow-lg relative overflow-hidden">
                  <div className="absolute top-0 right-0 -mt-4 -mr-4 opacity-10">
                      <Activity className="w-64 h-64 text-red-600" />
                  </div>
                  
                  <div className="relative z-10">
                      <div className="flex justify-between items-start mb-6">
                          <div>
                              <h2 className="text-3xl font-black text-red-600 dark:text-red-400 font-heading tracking-tight">Medical ID</h2>
                              <p className="text-sm font-bold text-slate-600 dark:text-slate-300">Emergency First Responder View</p>
                          </div>
                          <Activity className="w-10 h-10 text-red-500" />
                      </div>

                      <div className="grid grid-cols-2 gap-6 mb-6">
                          <div>
                              <p className="text-xs font-extrabold text-slate-400 uppercase tracking-widest mb-1">Name</p>
                              <p className="text-xl font-bold text-slate-900 dark:text-white">Mr. Sani</p>
                          </div>
                          <div>
                              <p className="text-xs font-extrabold text-slate-400 uppercase tracking-widest mb-1">Blood Group</p>
                              <p className="text-xl font-black text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/50 inline-block px-3 py-1 rounded-lg">
                                  {patientProfile?.bloodGroup || 'Unknown'}
                              </p>
                          </div>
                          <div>
                              <p className="text-xs font-extrabold text-slate-400 uppercase tracking-widest mb-1">DOB / Age</p>
                              <p className="text-xl font-bold text-slate-900 dark:text-white">{patientProfile?.age || '--'} yrs</p>
                          </div>
                          <div>
                              <p className="text-xs font-extrabold text-slate-400 uppercase tracking-widest mb-1">Weight</p>
                              <p className="text-xl font-bold text-slate-900 dark:text-white">{patientProfile?.weight || '--'} kg</p>
                          </div>
                      </div>

                      <div className="space-y-4">
                          <div className="bg-white/60 dark:bg-black/30 p-4 rounded-xl backdrop-blur-sm border border-red-100 dark:border-red-900/30">
                              <p className="text-xs font-extrabold text-slate-400 uppercase tracking-widest mb-2 flex items-center">
                                  <AlertTriangle className="w-3 h-3 mr-1 text-amber-500" /> Allergies
                              </p>
                              <p className="font-bold text-slate-900 dark:text-white">
                                  {patientProfile?.drugAllergies?.length ? patientProfile.drugAllergies.join(', ') : 'None Known'}
                              </p>
                          </div>
                          <div className="bg-white/60 dark:bg-black/30 p-4 rounded-xl backdrop-blur-sm border border-red-100 dark:border-red-900/30">
                              <p className="text-xs font-extrabold text-slate-400 uppercase tracking-widest mb-2 flex items-center">
                                  <Heart className="w-3 h-3 mr-1 text-red-500" /> Conditions
                              </p>
                              <p className="font-bold text-slate-900 dark:text-white">
                                  {patientProfile?.chronicDiseases?.length ? patientProfile.chronicDiseases.join(', ') : 'None Known'}
                              </p>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* 4. DIRECTORY TAB */}
      {activeTab === 'directory' && (
          <div className="space-y-4 animate-in fade-in">
               <div className="flex space-x-2 mb-2 overflow-x-auto no-scrollbar">
                    <select 
                      className="glass-input px-4 py-2 rounded-xl text-sm font-bold dark:text-white"
                      value={selectedDivision}
                      onChange={(e) => setSelectedDivision(e.target.value)}
                    >
                        <option value="All">All Divisions</option>
                        {BANGLADESH_DIVISIONS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                        <input 
                           type="text" 
                           placeholder="Search hospitals..." 
                           className="w-full glass-input pl-9 pr-4 py-2 rounded-xl text-sm font-bold dark:text-white"
                           value={searchTerm}
                           onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
               </div>

               <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
                   {filteredServices.map(service => (
                       <div key={service.id} className="bg-white/40 dark:bg-white/5 p-4 rounded-xl border border-white/40 dark:border-white/10 flex justify-between items-start">
                           <div>
                               <h4 className="font-bold text-slate-900 dark:text-white">{service.name}</h4>
                               <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">{service.type} • {service.district}</p>
                               <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center">
                                   <MapPin className="w-3 h-3 mr-1" /> {service.address}
                               </p>
                           </div>
                           <div className="flex flex-col gap-2">
                               {service.phone.map(ph => (
                                   <button 
                                     key={ph} 
                                     onClick={() => handleCall(ph)}
                                     className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors"
                                   >
                                       <Phone className="w-3 h-3 mr-1" /> Call
                                   </button>
                               ))}
                           </div>
                       </div>
                   ))}
               </div>
          </div>
      )}

      {/* 5. HISTORY TAB */}
      {activeTab === 'history' && (
          <div className="animate-in fade-in">
              <div className="glass-panel rounded-[2rem] overflow-hidden border-white/50 dark:border-white/10">
                  {history.length === 0 ? (
                      <div className="p-8 text-center text-slate-500">No emergency events recorded.</div>
                  ) : (
                      <div className="divide-y divide-white/20">
                          {history.map(log => (
                              <div key={log.id} className="p-4 flex items-center justify-between hover:bg-white/20 dark:hover:bg-white/5">
                                  <div className="flex items-center">
                                      <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${
                                          log.type === 'FALL_DETECTED' ? 'bg-purple-100 text-purple-600' : 'bg-red-100 text-red-600'
                                      }`}>
                                          {log.type === 'FALL_DETECTED' ? <Activity className="w-5 h-5" /> : <Siren className="w-5 h-5" />}
                                      </div>
                                      <div>
                                          <p className="font-bold text-slate-900 dark:text-white text-sm">
                                              {log.type === 'FALL_DETECTED' ? 'Fall Detected' : log.type === 'SOS_SILENT' ? 'Silent Alert' : 'Manual SOS'}
                                          </p>
                                          <p className="text-xs text-slate-500">{new Date(log.timestamp).toLocaleString()}</p>
                                      </div>
                                  </div>
                                  <div className="text-right">
                                      <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-lg ${
                                          log.status === 'Active' ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-200 text-slate-600'
                                      }`}>
                                          {log.status}
                                      </span>
                                  </div>
                              </div>
                          ))}
                      </div>
                  )}
              </div>
          </div>
      )}
    </div>
  );
};
