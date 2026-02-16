import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, ScanLine, X, Check, Loader2, RefreshCw, Plus, Trash2, ArrowRight, AlertTriangle } from 'lucide-react';
import { PatientProfile, ScannedMedication } from '../types';
import { scanPrescriptionWithAI } from '../services/aiService';

interface PrescriptionScannerProps {
  patientProfile: PatientProfile;
  onProfileUpdate: (newProfile: PatientProfile) => void;
}

export const PrescriptionScanner: React.FC<PrescriptionScannerProps> = ({ patientProfile, onProfileUpdate }) => {
  const [view, setView] = useState<'idle' | 'scanning' | 'processing' | 'confirming' | 'success'>('idle');
  const [scannedMeds, setScannedMeds] = useState<ScannedMedication[]>([]);
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    // This effect manages the camera stream lifecycle based on the 'view' state.
    if (view === 'scanning') {
      const startCamera = async () => {
        setError(null);
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' }
          });
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            await videoRef.current.play();
          }
        } catch (err) {
          console.error("Camera access denied:", err);
          setError("Camera access is required. Please enable it in your browser settings.");
          setView('idle');
        }
      };
      startCamera();

      // Return a cleanup function to stop the camera when view is no longer 'scanning'
      return () => {
        stopCamera();
      };
    }
  }, [view, stopCamera]);


  const handleActivateCameraClick = () => {
    setView('scanning');
  };

  const handleCapture = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
    
    setView('processing');
    
    const base64Image = canvas.toDataURL('image/jpeg');
    
    try {
        const meds = await scanPrescriptionWithAI(base64Image);
        if (meds.length === 0) {
            setError("AI could not detect any medications. Please try again with a clearer image.");
            setView('idle');
        } else {
            setScannedMeds(meds);
            setView('confirming');
        }
    } catch (e) {
        setError("An error occurred during AI analysis. Please try again.");
        setView('idle');
    }
  }, []);
  
  const updateScannedMed = (index: number, field: keyof ScannedMedication, value: string) => {
    const updatedMeds = [...scannedMeds];
    updatedMeds[index][field] = value;
    setScannedMeds(updatedMeds);
  };
  
  const removeScannedMed = (index: number) => {
    setScannedMeds(scannedMeds.filter((_, i) => i !== index));
  };

  const handleAddToProfile = () => {
      const newMedStrings = scannedMeds.map(med => `${med.name} ${med.dosage}`.trim());
      const updatedMedications = [...patientProfile.currentMedications, ...newMedStrings];

      onProfileUpdate({
          ...patientProfile,
          currentMedications: updatedMedications
      });
      
      setView('success');
      setTimeout(() => {
          setView('idle');
          setScannedMeds([]);
      }, 2500);
  };

  return (
    <div className="animate-in fade-in duration-500">
      {view === 'idle' && (
        <div className="glass-panel rounded-[2.5rem] p-8 text-center flex flex-col items-center justify-center min-h-[60vh] border-white/60 dark:border-white/10">
            <div className="w-20 h-20 bg-primary-100 dark:bg-white/10 rounded-3xl flex items-center justify-center mb-6 shadow-inner">
                <ScanLine className="w-10 h-10 text-primary-600 dark:text-white" />
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white font-heading tracking-tight mb-4">Scan Your Prescription</h1>
            <p className="text-slate-600 dark:text-slate-300 font-medium max-w-lg mx-auto mb-8">
                Save time and reduce errors. Position your prescription in the frame, capture a clear image, and let our AI handle the rest.
            </p>
            {error && (
                <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-2xl text-sm font-bold border border-red-200 dark:border-red-800 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 flex-shrink-0" /> {error}
                </div>
            )}
            <button onClick={handleActivateCameraClick} className="bg-primary-600 hover:bg-primary-700 text-white font-bold text-lg px-12 py-5 rounded-2xl flex items-center gap-3 transition-transform hover:scale-105 shadow-lg shadow-primary-500/30">
                <Camera className="w-6 h-6" />
                Activate Camera
            </button>
        </div>
      )}

      {view === 'scanning' && (
        <div className="fixed inset-0 z-[1000] bg-black flex flex-col items-center justify-center">
            <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" playsInline autoPlay />
            <div className="absolute inset-0 bg-black/40"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-2xl aspect-[1.41] border-4 border-dashed border-white/50 rounded-2xl pointer-events-none animate-pulse"></div>
            <p className="absolute top-10 text-white font-bold text-lg drop-shadow-lg z-10 bg-black/30 p-2 rounded-lg">Align prescription within the frame</p>
            <div className="absolute bottom-10 z-10 flex items-center gap-8">
                <button onClick={() => setView('idle')} className="bg-white/20 hover:bg-white/40 text-white font-bold py-4 px-8 rounded-2xl backdrop-blur-md">Cancel</button>
                <button onClick={handleCapture} className="w-20 h-20 bg-white rounded-full flex items-center justify-center border-4 border-black/20 animate-pulse"></button>
            </div>
            <canvas ref={canvasRef} className="hidden" />
        </div>
      )}
      
      {view === 'processing' && (
        <div className="glass-panel rounded-[2.5rem] p-8 text-center flex flex-col items-center justify-center min-h-[60vh]">
            <Loader2 className="w-16 h-16 text-primary-500 animate-spin mb-6" />
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Analyzing Prescription...</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2">Our AI is extracting medication details. Please wait.</p>
        </div>
      )}

      {view === 'success' && (
        <div className="glass-panel rounded-[2.5rem] p-8 text-center flex flex-col items-center justify-center min-h-[60vh] bg-emerald-50/50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800">
            <Check className="w-16 h-16 text-emerald-500 mb-6" />
            <h2 className="text-2xl font-bold text-emerald-800 dark:text-white">Medications Added!</h2>
            <p className="text-emerald-600 dark:text-emerald-300 mt-2">Your medication list has been updated successfully.</p>
        </div>
      )}
      
      {view === 'confirming' && (
        <div className="space-y-6">
            <div className="glass-panel p-6 rounded-[2.5rem] border-white/60 dark:border-white/10">
                <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white font-heading mb-1">Confirm Medications</h1>
                <p className="text-slate-600 dark:text-slate-300 font-medium">Please review and edit the extracted information below before adding to your profile.</p>
            </div>
            
            <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
                {scannedMeds.map((med, index) => (
                    <div key={index} className="glass-panel p-5 rounded-2xl flex flex-col md:flex-row gap-4 items-center animate-in fade-in slide-in-from-bottom-4" style={{animationDelay: `${index * 80}ms`}}>
                        <div className="w-full flex-1 grid grid-cols-1 md:grid-cols-3 gap-3">
                            <input type="text" value={med.name} onChange={(e) => updateScannedMed(index, 'name', e.target.value)} className="glass-input p-3 rounded-lg font-bold" placeholder="Name" />
                            <input type="text" value={med.dosage} onChange={(e) => updateScannedMed(index, 'dosage', e.target.value)} className="glass-input p-3 rounded-lg font-bold" placeholder="Dosage" />
                            <input type="text" value={med.frequency} onChange={(e) => updateScannedMed(index, 'frequency', e.target.value)} className="glass-input p-3 rounded-lg font-bold" placeholder="Frequency" />
                        </div>
                        <button onClick={() => removeScannedMed(index)} className="p-3 bg-red-100/50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/50 text-red-500 rounded-lg transition-colors">
                            <Trash2 className="w-5 h-5" />
                        </button>
                    </div>
                ))}
            </div>

            <div className="flex flex-col md:flex-row items-center gap-4 pt-4 border-t border-slate-200 dark:border-white/10">
                <button onClick={() => setView('idle')} className="w-full md:w-auto bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-white font-bold py-4 px-8 rounded-2xl transition-colors flex items-center justify-center gap-2">
                    <RefreshCw className="w-5 h-5" /> Discard & Scan Again
                </button>
                <button 
                    onClick={handleAddToProfile} 
                    disabled={scannedMeds.length === 0}
                    className="w-full md:w-auto flex-1 bg-primary-600 hover:bg-primary-700 text-white font-bold py-4 px-8 rounded-2xl transition-all shadow-lg flex items-center justify-center gap-3 disabled:opacity-50"
                >
                    <Plus className="w-5 h-5" /> Add {scannedMeds.length} Medication{scannedMeds.length > 1 ? 's' : ''} to My List
                </button>
            </div>
        </div>
      )}
    </div>
  );
};
