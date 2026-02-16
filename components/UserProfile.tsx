import React, { useState, useEffect } from 'react';
import { X, User, Heart, Shield, Activity, Droplets, Thermometer, Wind, Zap, Beaker, Pill, Cigarette, Wine, Edit, Check } from 'lucide-react';
import { PatientProfile } from '../types';

interface UserProfileProps {
  onClose: () => void;
  profile: PatientProfile;
  onProfileUpdate: (newProfile: PatientProfile) => void;
  userName?: string;
  userEmail?: string;
  userAvatar?: string;
  onUserUpdate?: (updates: { avatar?: string; name?: string }) => void;
}

const ProfileItem: React.FC<{ icon: React.ElementType, label: string, value: string | number | null | undefined, colorClass?: string, unit?: string }> = ({ icon: Icon, label, value, colorClass = 'text-slate-900 dark:text-white', unit }) => (
    <div className="bg-white/60 dark:bg-white/5 p-4 rounded-2xl border border-white/60 dark:border-white/10 backdrop-blur-sm shadow-sm transition-all hover:bg-white dark:hover:bg-white/10 hover:border-primary-100">
        <div className="flex items-center text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
            <Icon className="w-4 h-4 mr-2 text-primary-600 dark:text-white" />
            {label}
        </div>
        <p className={`text-xl font-extrabold ${colorClass}`}>
            {value ? `${value}${unit || ''}` : <span className="text-slate-400 text-base">Not Set</span>}
        </p>
    </div>
);

const TagList: React.FC<{ icon: React.ElementType, label: string, items: string[], color: string }> = ({ icon: Icon, label, items, color }) => (
    <div className="bg-white/60 dark:bg-white/5 p-4 rounded-2xl border border-white/60 dark:border-white/10 backdrop-blur-sm col-span-1 md:col-span-2">
        <div className="flex items-center text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">
            <Icon className={`w-4 h-4 mr-2 ${color} dark:text-white`} />
            {label}
        </div>
        <div className="flex flex-wrap gap-2">
            {items.length > 0 ? items.map(item => (
                <span key={item} className={`px-3 py-1 text-xs font-bold rounded-lg bg-opacity-10 border border-opacity-20 dark:bg-opacity-20 dark:text-white ${
                    color === 'text-red-600' ? 'bg-red-500 text-red-800 border-red-500 dark:bg-red-500' :
                    color === 'text-amber-600' ? 'bg-amber-500 text-amber-800 border-amber-500 dark:bg-amber-500' :
                    'bg-slate-500 text-slate-800 border-slate-500 dark:bg-slate-500'
                }`}>
                    {item}
                </span>
            )) : <span className="text-sm font-medium text-slate-400">None specified</span>}
        </div>
    </div>
);

export const UserProfile: React.FC<UserProfileProps> = ({ onClose, profile, onProfileUpdate, userName, userEmail, onUserUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState<PatientProfile>(profile);

  // Derive nickname strictly from email as requested
  const nickname = userEmail ? userEmail.split('@')[0] : (userName || 'User');

  const handleEdit = () => {
    setEditedProfile(profile);
    setIsEditing(true);
  };

  const handleSave = () => {
    onProfileUpdate(editedProfile);
    setIsEditing(false);
  };
  
  const handleCancel = () => {
      setIsEditing(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
        const { checked } = e.target as HTMLInputElement;
        setEditedProfile(prev => ({...prev, [name]: checked}));
    } else if (e.target.multiple) {
        const options = (e.target as HTMLSelectElement).options;
        const selectedValues: string[] = [];
        for (let i = 0; i < options.length; i++) {
            if (options[i].selected) {
                selectedValues.push(options[i].value);
            }
        }
        setEditedProfile(prev => ({ ...prev, [name]: selectedValues }));
    } else {
        setEditedProfile(prev => ({ ...prev, [name]: value === '' ? null : value }));
    }
  };
  
  const chronicDiseaseOptions = ["Hypertension", "Type 2 Diabetes", "Asthma", "Kidney Disease", "Heart Disease", "Thyroid Disorder"];
  const drugAllergyOptions = ["Penicillin", "Sulfonamide", "NSAIDs", "Aspirin", "Codeine"];

  return (
    <div className="fixed inset-0 z-[999] bg-slate-900/60 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="glass-panel bg-white/90 dark:bg-black/90 rounded-[2.5rem] w-full max-w-3xl h-[90vh] flex flex-col overflow-hidden border-white/50 dark:border-white/10 shadow-2xl animate-in zoom-in-95 relative">
        
        {/* Header Section */}
        <div className="p-8 border-b border-white/30 dark:border-white/10 flex flex-col justify-center bg-white/50 dark:bg-white/5 backdrop-blur-md min-h-[140px] relative flex-shrink-0">
            <div className="pr-24"> {/* Right padding to avoid overlap with absolute buttons */}
                <h2 className="text-4xl font-black text-slate-900 dark:text-white font-heading tracking-tighter uppercase mb-2 break-words leading-tight">
                    {nickname}
                </h2>
                <div className="inline-block px-3 py-1 rounded-lg bg-slate-200/50 dark:bg-white/10 text-slate-600 dark:text-slate-300 text-xs font-bold tracking-wide border border-white/20">
                    {userEmail || 'No Email Linked'}
                </div>
            </div>
            
            {/* Controls - Fixed Top Right */}
            <div className="absolute top-8 right-8 flex items-center gap-3">
                {isEditing ? (
                    <>
                        <button onClick={handleSave} className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider shadow-lg transition-all transform hover:scale-105">
                            <Check className="w-4 h-4" /> Save
                        </button>
                        <button onClick={handleCancel} className="p-2.5 rounded-full bg-slate-200 dark:bg-white/10 text-slate-500 dark:text-slate-400 hover:bg-slate-300 dark:hover:bg-white/20 transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </>
                ) : (
                    <>
                        <button onClick={handleEdit} className="flex items-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-5 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider shadow-lg transition-all hover:opacity-90 transform hover:scale-105">
                            <Edit className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button onClick={onClose} className="p-2.5 rounded-full bg-slate-200 dark:bg-white/10 text-slate-500 dark:text-slate-400 hover:bg-red-100 hover:text-red-500 dark:hover:bg-red-900/20 dark:hover:text-red-400 transition-colors shadow-sm">
                            <X className="w-5 h-5" />
                        </button>
                    </>
                )}
            </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8 bg-slate-50/20 dark:bg-black/20">
            {isEditing ? (
                // EDITING VIEW
                <div className="space-y-8 animate-in fade-in duration-300">
                    {/* Vitals */}
                    <div>
                        <h3 className="text-sm font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-4 px-1">Vitals</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <input type="number" name="age" value={editedProfile.age || ''} onChange={handleChange} placeholder="Age" className="glass-input p-4 rounded-xl font-bold dark:text-white dark:placeholder-slate-500" />
                            <input type="number" name="height" value={editedProfile.height || ''} onChange={handleChange} placeholder="Height (cm)" className="glass-input p-4 rounded-xl font-bold dark:text-white dark:placeholder-slate-500" />
                            <input type="number" name="weight" value={editedProfile.weight || ''} onChange={handleChange} placeholder="Weight (kg)" className="glass-input p-4 rounded-xl font-bold dark:text-white dark:placeholder-slate-500" />
                            <select name="sex" value={editedProfile.sex || ''} onChange={handleChange} className="glass-input p-4 rounded-xl font-bold dark:text-white">
                                <option value="">Select Sex</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                            </select>
                            {editedProfile.sex === 'Female' && (
                                <select 
                                    name="isPregnant" 
                                    value={editedProfile.isPregnant === null ? '' : String(editedProfile.isPregnant)} 
                                    onChange={(e) => setEditedProfile(p => ({...p, isPregnant: e.target.value === '' ? null : e.target.value === 'true'}))}
                                    className="glass-input p-4 rounded-xl font-bold dark:text-white"
                                >
                                    <option value="">Pregnant?</option>
                                    <option value="true">Yes</option>
                                    <option value="false">No</option>
                                </select>
                            )}
                        </div>
                    </div>
                    {/* Medical History */}
                    <div>
                        <h3 className="text-sm font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-4 px-1">Medical History</h3>
                        <div className="grid grid-cols-1 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 ml-1">Chronic Diseases</label>
                                <select name="chronicDiseases" multiple value={editedProfile.chronicDiseases} onChange={handleChange} className="glass-input p-4 rounded-xl font-bold h-32 w-full dark:text-white">
                                    {chronicDiseaseOptions.map(d => <option key={d} value={d}>{d}</option>)}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 ml-1">Drug Allergies</label>
                                <select name="drugAllergies" multiple value={editedProfile.drugAllergies} onChange={handleChange} className="glass-input p-4 rounded-xl font-bold h-32 w-full dark:text-white">
                                    {drugAllergyOptions.map(a => <option key={a} value={a}>{a}</option>)}
                                </select>
                            </div>
                            <input type="text" name="currentMedications" value={editedProfile.currentMedications.join(', ')} onChange={(e) => setEditedProfile(p => ({...p, currentMedications: e.target.value.split(',').map(s => s.trim())}))} placeholder="Current Medications (comma separated)" className="glass-input p-4 rounded-xl font-bold dark:text-white dark:placeholder-slate-500" />
                            <input type="text" name="pastMedicalHistory" value={editedProfile.pastMedicalHistory.join(', ')} onChange={(e) => setEditedProfile(p => ({...p, pastMedicalHistory: e.target.value.split(',').map(s => s.trim())}))} placeholder="Past Medical History (comma separated)" className="glass-input p-4 rounded-xl font-bold dark:text-white dark:placeholder-slate-500" />
                        </div>
                    </div>
                    {/* Diagnostics */}
                    <div>
                        <h3 className="text-sm font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-4 px-1">Diagnostics</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <input type="text" name="bloodPressure" value={editedProfile.bloodPressure || ''} onChange={handleChange} placeholder="Blood Pressure (e.g., 120/80)" className="glass-input p-4 rounded-xl font-bold dark:text-white dark:placeholder-slate-500" />
                            <input type="text" name="bloodGlucose" value={editedProfile.bloodGlucose || ''} onChange={handleChange} placeholder="Blood Glucose (e.g., 5.5 mmol/L)" className="glass-input p-4 rounded-xl font-bold dark:text-white dark:placeholder-slate-500" />
                        </div>
                    </div>
                     {/* Lifestyle */}
                    <div>
                        <h3 className="text-sm font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-4 px-1">Lifestyle</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                             <select name="smokingHistory" value={editedProfile.smokingHistory || ''} onChange={handleChange} className="glass-input p-4 rounded-xl font-bold dark:text-white">
                                <option value="">Smoking Status</option>
                                <option value="Yes">Yes</option>
                                <option value="No">No</option>
                                <option value="Former">Former</option>
                            </select>
                             <select name="alcoholUse" value={editedProfile.alcoholUse || ''} onChange={handleChange} className="glass-input p-4 rounded-xl font-bold dark:text-white">
                                <option value="">Alcohol Use</option>
                                <option value="Yes">Yes</option>
                                <option value="No">No</option>
                                <option value="Socially">Socially</option>
                            </select>
                             <select name="activityLevel" value={editedProfile.activityLevel || ''} onChange={handleChange} className="glass-input p-4 rounded-xl font-bold dark:text-white">
                                <option value="">Activity Level</option>
                                <option value="Sedentary">Sedentary</option>
                                <option value="Light">Light</option>
                                <option value="Moderate">Moderate</option>
                                <option value="Active">Active</option>
                            </select>
                        </div>
                    </div>

                </div>
            ) : (
                // VIEWING MODE
                <div className="space-y-8 animate-in fade-in duration-300">
                    <div>
                        <h3 className="text-sm font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-4 px-1">Vitals</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <ProfileItem icon={User} label="Age" value={profile.age} unit=" years" />
                            <ProfileItem icon={Thermometer} label="Height" value={profile.height} unit=" cm" />
                            <ProfileItem icon={Activity} label="Weight" value={profile.weight} unit=" kg" />
                            <ProfileItem icon={Zap} label="Sex" value={profile.sex} />
                            {profile.sex === 'Female' && (
                                <ProfileItem icon={Heart} label="Pregnant" value={profile.isPregnant === null ? 'N/A' : profile.isPregnant ? 'Yes' : 'No'} />
                            )}
                        </div>
                    </div>
                    <div>
                        <h3 className="text-sm font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-4 px-1">Medical History</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <TagList icon={Heart} label="Chronic Diseases" items={profile.chronicDiseases} color="text-red-600" />
                            <TagList icon={Shield} label="Drug Allergies" items={profile.drugAllergies} color="text-amber-600" />
                            <TagList icon={Pill} label="Current Medications" items={profile.currentMedications} color="text-slate-600" />
                            <TagList icon={Beaker} label="Past Medical History" items={profile.pastMedicalHistory} color="text-slate-600" />
                        </div>
                    </div>
                    <div>
                        <h3 className="text-sm font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-4 px-1">Diagnostics</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <ProfileItem icon={Droplets} label="Blood Pressure" value={profile.bloodPressure} colorClass="text-red-700 dark:text-white" />
                            <ProfileItem icon={Wind} label="Blood Glucose" value={profile.bloodGlucose} colorClass="text-orange-700 dark:text-white" />
                        </div>
                    </div>
                    <div>
                        <h3 className="text-sm font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-4 px-1">Lifestyle</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <ProfileItem icon={Cigarette} label="Smoking" value={profile.smokingHistory} />
                            <ProfileItem icon={Wine} label="Alcohol" value={profile.alcoholUse} />
                            <ProfileItem icon={Activity} label="Activity Level" value={profile.activityLevel} />
                        </div>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};