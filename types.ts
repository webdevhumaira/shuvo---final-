

export enum UserType {
  PATIENT = 'PATIENT',
  DOCTOR = 'DOCTOR',
  PHARMACIST = 'PHARMACIST',
  NURSE = 'NURSE'
}

export interface User {
  id: string;
  name: string;
  email: string;
  type: UserType;
  avatar: string;
}

export interface Medication {
  id:string;
  name: string;
  dosage: string;
  frequency: string;
  nextDose: string;
  adherence: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  interactions: string[];
}

export interface ScannedMedication {
  name: string;
  dosage: string;
  frequency: string;
}

export interface Professional {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  availability: string; // 'Available' | 'Busy' | 'Offline' or specific time
  image: string;
  fee: number;
  stage: 1 | 2 | 3 | 4; // 1: Doctor, 2: Nurse, 3: Nutritionist, 4: Pharmacist
  
  // Extended fields for AI Matching
  location?: string;
  experience?: string;
  patientsHelped?: string;
  qualifications?: string;
  expertise?: string[];
  contact?: string;
}

export interface EmergencyService {
  id: string;
  name: string;
  type: 'Hospital' | 'Ambulance' | 'Police' | 'Fire';
  division: string;
  district: string;
  phone: string[];
  address: string;
  coordinates?: { lat: number, lng: number };
}

export interface HealthMetrics {
  height: number; // cm
  weight: number; // kg
  age: number;
  gender: 'male' | 'female';
  activityLevel: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  type?: 'text' | 'recommendation';
  data?: any; // For passing structured data like doctor lists
}

// FIX: Added the missing ResearchArticle interface.
export interface ResearchArticle {
  id: string;
  title: string;
  journal: string;
  date: string;
  authors: string;
  summary: string;
  type: string;
  citationCount: string;
  url: string;
}

export interface ImageMetadata {
  url?: string; // Direct link to the image
  source: string;
  sourceUrl: string;
  author: string;
  license: string;
  attribution: string;
  width?: number;
  height?: number;
  caption?: string; // Figure caption
  badges?: string[]; // e.g. "Figure 2", "Nature.com"
  type?: 'photograph' | 'figure' | 'diagram';
}

export interface MedicinalPlant {
  id: string;
  name: string; // English Name
  scientificName: string;
  vernacularName: string; // Local/Bangla/Hindi
  family: string;
  image: string;
  imageMetadata?: ImageMetadata;
  gallery?: ImageMetadata[]; // Multiple images support
  description: string;
  
  // Botanical & Pharmacological Data
  partsUsed: string[]; // e.g., Root, Leaf, Bark
  activeCompounds: string[]; // e.g., Curcumin, Azadirachtin
  therapeuticUses: string[]; // Diseases it treats
  pharmacologicalActivities: string[]; // e.g., Anti-inflammatory, Antibacterial
  
  // Usage & Safety
  preparationMethods: string[]; // e.g., Paste, Decoction, Powder
  dosage: string; // Traditional dosage
  safetyProfile: string; // Precautions, side effects
  interactions: string[]; // Drug-Herb interactions
  
  aiVerification?: {
    healthGuard: string;
    chatGPT?: string;
    deepSeek?: string;
    claude?: string;
    microsoftCopilot?: string;
    githubAI?: string;
  };
  scientificValidation?: {
    studies: number;
    sources: string[];
  };
  references?: string[]; // List of citations/links
}

export interface MedicineDetails {
  brandName: string;
  genericName: string;
  strength: string;
  manufacturer: string;
  therapeuticClass: string;
  indications: string[];
  adultDose: string;
  childDose: string;
  contraindications: string[];
  sideEffects: string[];
  pregnancyCategory: string;
  modeOfAction: string;
  interaction: string;
  price: string;
  packSize?: string;
  image?: string; // Product picture
  counselingTips?: string[]; // New AI Field
}

export interface PatientProfile {
  age: number | null;
  sex: 'Male' | 'Female' | null;
  bloodGroup?: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
  weight: number | null; // in kg
  height: number | null; // in cm
  isPregnant: boolean | null;
  chronicDiseases: string[];
  drugAllergies: string[];
  otherAllergies: string[];
  currentMedications: string[];
  pastMedicalHistory: string[];
  smokingHistory: 'Yes' | 'No' | 'Former' | null;
  alcoholUse: 'Yes' | 'No' | 'Socially' | null;
  activityLevel: 'Sedentary' | 'Light' | 'Moderate' | 'Active' | null;
  familyHistory?: string[];
  bloodPressure?: string; // e.g., '120/80 mmHg'
  bloodGlucose?: string; // e.g., '5.5 mmol/L'
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
}

export interface EmergencyLog {
  id: string;
  timestamp: number;
  type: 'SOS_MANUAL' | 'SOS_SILENT' | 'FALL_DETECTED';
  location: string;
  status: 'Resolved' | 'Active';
}

export interface WeatherData {
  temperature: number;
  feelsLike: number; // Apparent temperature
  humidity: number;
  windSpeed: number;
  weatherCode: number; // WMO code
  isDay: boolean;
  uvIndex?: number;
  aqi?: number;
}

export interface WeatherHealthInsights {
  summary: string;
  hydration: string;
  clothing: string;
  activity: string;
  diseaseRisks: string[];
  dietary: string;
  conditionTrigger?: string; // New AI Field
}