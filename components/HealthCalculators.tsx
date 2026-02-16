
import React, { useState, useMemo, useEffect } from 'react';
import { Activity, TrendingUp, Info } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { PatientProfile } from '../types';

interface HealthCalculatorsProps {
  patientProfile: PatientProfile;
}

export const HealthCalculators: React.FC<HealthCalculatorsProps> = ({ patientProfile }) => {
  const [metrics, setMetrics] = useState({
    height: patientProfile.height || 175, // cm
    weight: patientProfile.weight || 70, // kg
    age: patientProfile.age || 30,
    gender: patientProfile.sex ? patientProfile.sex.toLowerCase() : 'male'
  });

  // Sync if profile updates
  useEffect(() => {
      setMetrics({
        height: patientProfile.height || 175,
        weight: patientProfile.weight || 70,
        age: patientProfile.age || 30,
        gender: patientProfile.sex ? patientProfile.sex.toLowerCase() : 'male'
      });
  }, [patientProfile]);

  // BMI Calculation
  const bmi = useMemo(() => {
    const heightM = Number(metrics.height) / 100;
    const bmiVal = Number(metrics.weight) / (heightM * heightM);
    return isNaN(bmiVal) ? "0.0" : bmiVal.toFixed(1);
  }, [metrics]);

  const getBMICategory = (bmiVal: number) => {
    if (bmiVal < 18.5) return { label: 'Underweight', color: 'text-yellow-700 dark:text-white', bg: 'bg-yellow-100/80 dark:bg-yellow-500/20' };
    if (bmiVal < 25) return { label: 'Normal', color: 'text-green-700 dark:text-white', bg: 'bg-green-100/80 dark:bg-green-500/20' };
    if (bmiVal < 30) return { label: 'Overweight', color: 'text-orange-700 dark:text-white', bg: 'bg-orange-100/80 dark:bg-orange-500/20' };
    return { label: 'Obese', color: 'text-red-700 dark:text-white', bg: 'bg-red-100/80 dark:bg-red-500/20' };
  };

  const bmiCat = getBMICategory(parseFloat(bmi));

  // BMR Calculation (Mifflin-St Jeor)
  const bmr = useMemo(() => {
    const s = metrics.gender === 'male' ? 5 : -161;
    return Math.round((10 * Number(metrics.weight)) + (6.25 * Number(metrics.height)) - (5 * Number(metrics.age)) + s);
  }, [metrics]);

  const mockHistoryData = [
    { month: 'Jan', weight: Number(metrics.weight) + 4 },
    { month: 'Feb', weight: Number(metrics.weight) + 3 },
    { month: 'Mar', weight: Number(metrics.weight) + 2.5 },
    { month: 'Apr', weight: Number(metrics.weight) + 1 },
    { month: 'May', weight: Number(metrics.weight) },
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setMetrics({ ...metrics, [e.target.name]: e.target.value });
  };

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white font-heading tracking-tight drop-shadow-sm">Health Metrics</h1>
        <p className="text-slate-700 dark:text-slate-300 font-semibold text-lg mt-1">Track your vitals and calculate nutritional needs</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Form */}
        <div className="glass-panel p-8 rounded-[2.5rem] shadow-glass border-white/60 dark:border-white/10 space-y-8 h-fit">
          <h2 className="font-extrabold text-xl text-slate-800 dark:text-white flex items-center">
            <Activity className="w-6 h-6 mr-3 text-primary-600 dark:text-white" />
            Measurements
          </h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wide">Height (cm)</label>
              <input 
                type="number" name="height" value={metrics.height} onChange={handleInputChange}
                className="w-full glass-input rounded-xl px-4 py-3 focus:ring-4 focus:ring-primary-500/20 outline-none font-bold text-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wide">Weight (kg)</label>
              <input 
                type="number" name="weight" value={metrics.weight} onChange={handleInputChange}
                className="w-full glass-input rounded-xl px-4 py-3 focus:ring-4 focus:ring-primary-500/20 outline-none font-bold text-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wide">Age</label>
                <input 
                  type="number" name="age" value={metrics.age} onChange={handleInputChange}
                  className="w-full glass-input rounded-xl px-4 py-3 focus:ring-4 focus:ring-primary-500/20 outline-none font-bold text-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wide">Gender</label>
                <select 
                  name="gender" value={metrics.gender} onChange={handleInputChange}
                  className="w-full glass-input rounded-xl px-4 py-3 focus:ring-4 focus:ring-primary-500/20 outline-none font-bold text-lg appearance-none"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Results & Charts */}
        <div className="lg:col-span-2 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* BMI Card */}
            <div className="glass-panel p-8 rounded-[2.5rem] shadow-glass border-white/60 dark:border-white/10 relative overflow-hidden flex flex-col justify-between">
              <h3 className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest">BMI Score</h3>
              <div className="mt-4 flex items-baseline space-x-4">
                <span className="text-6xl font-extrabold text-slate-900 dark:text-white tracking-tighter">{bmi}</span>
                <span className={`px-3 py-1.5 rounded-lg text-xs font-extrabold uppercase tracking-wider border border-white/40 backdrop-blur-sm shadow-sm ${bmiCat.bg} ${bmiCat.color}`}>
                  {bmiCat.label}
                </span>
              </div>
              <p className="mt-6 text-sm text-slate-600 dark:text-slate-300 font-medium">
                Ideal weight range: <span className="font-bold text-slate-900 dark:text-white">58kg - 78kg</span>
              </p>
              <div className="mt-6 h-3 bg-slate-200/50 dark:bg-white/10 rounded-full overflow-hidden border border-white/50 dark:border-white/20">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 to-teal-400 transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                  style={{ width: `${Math.min((parseFloat(bmi) / 40) * 100, 100)}%` }}
                />
              </div>
            </div>

            {/* BMR Card */}
            <div className="glass-panel p-8 rounded-[2.5rem] shadow-glass border-white/60 dark:border-white/10 flex flex-col justify-between">
              <h3 className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Daily Calories (BMR)</h3>
              <div className="mt-4">
                <span className="text-6xl font-extrabold text-slate-900 dark:text-white tracking-tighter">{bmr}</span>
                <span className="text-slate-500 dark:text-slate-400 ml-2 font-bold text-lg">kcal/day</span>
              </div>
              <p className="mt-6 text-sm text-slate-600 dark:text-slate-300 font-medium flex items-start">
                <Info className="w-4 h-4 mr-2 text-primary-500 dark:text-white mt-0.5" />
                Base metabolic rate at rest. Multiply by activity level for TDEE.
              </p>
            </div>
          </div>

          {/* Progress Chart */}
          <div className="glass-panel p-8 rounded-[2.5rem] shadow-glass border-white/60 dark:border-white/10">
            <div className="flex justify-between items-center mb-8">
              <h3 className="font-extrabold text-xl text-slate-800 dark:text-white flex items-center">
                <TrendingUp className="w-6 h-6 mr-3 text-teal-500 dark:text-white" />
                Weight History
              </h3>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mockHistoryData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.1)" />
                  {/* Using CSS Variable for tick color */}
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: 'var(--chart-text)', fontWeight: 'bold'}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} domain={['dataMin - 5', 'dataMax + 5']} tick={{fill: 'var(--chart-text)', fontWeight: 'bold'}} dx={-10} />
                  <Tooltip 
                    cursor={{fill: 'rgba(255,255,255,0.1)'}}
                    contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', borderRadius: '12px', border: 'none', backdropFilter: 'blur(8px)', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)', fontWeight: 'bold', color: '#000' }}
                    itemStyle={{ color: '#000' }}
                  />
                  <ReferenceLine y={Number(metrics.weight)} stroke="#ef4444" strokeDasharray="3 3" strokeWidth={2} />
                  <Bar dataKey="weight" fill="#3b82f6" radius={[8, 8, 0, 0]} barSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
