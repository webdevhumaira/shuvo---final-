import { GoogleGenAI, Type } from "@google/genai";
import { CURRENT_USER, MOCK_PROFESSIONALS } from "../constants";
import { PatientProfile, MedicineDetails, MedicinalPlant, WeatherData, WeatherHealthInsights, ScannedMedication, ChatMessage, ResearchArticle } from "../types";

// --- 1. HEALTHGUARD INTELLIGENCE ENGINE CONFIGURATION (V4.2 - FULLY SCHEMATIZED) ---

// This version enforces strict JSON schemas for all structured data requests to Gemini,
// ensuring robust, predictable, and error-free communication with the AI.

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- 2. CORE AI FUNCTIONS ---

/**
 * Handles conversational AI chat.
 */
export const sendMessageToAI = async (message: string, profile: PatientProfile, history: ChatMessage[]): Promise<string> => {
    try {
        const profileContext = `
            Current User Profile:
            - Age: ${profile.age || 'N/A'}
            - Sex: ${profile.sex || 'N/A'}
            - Chronic Diseases: ${profile.chronicDiseases.join(', ') || 'None'}
            - Allergies: ${profile.drugAllergies.join(', ') || 'None'}
            - Current Medications: ${profile.currentMedications.join(', ') || 'None'}
        `;

        const chatHistory = history.map(m => `${m.sender}: ${m.text}`).join('\n');

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Based on the following user profile and chat history, provide a helpful response to the user's latest message.\n\n${profileContext}\n\nHistory:\n${chatHistory}\n\nUser: ${message}\nBot:`,
            config: {
                systemInstruction: "You are HealthGuard AI, a friendly and empathetic medical assistant. Provide clear, concise, and safe health advice. If you detect a serious condition, strongly advise consulting a doctor from the app's network. You are fluent in both English and Bengali and can switch based on the user's language.",
                temperature: 0.7,
            },
        });
        return response.text;
    } catch (error) {
        console.error("AI chat error:", error);
        return "I'm sorry, I'm having trouble connecting to my knowledge base right now. Please try again later.";
    }
};

/**
 * Searches for detailed medicine information.
 */
export const searchMedicineDatabase = async (query: string): Promise<MedicineDetails | null> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Find detailed information for the medicine: "${query}" available in Bangladesh.`,
            config: {
                responseMimeType: "application/json",
                systemInstruction: "You are a pharmaceutical data API. Return a single, complete JSON object matching the provided schema for the requested medicine. If not found, return a JSON object with a 'brandName' of null.",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        brandName: { type: Type.STRING, nullable: true },
                        genericName: { type: Type.STRING },
                        strength: { type: Type.STRING },
                        manufacturer: { type: Type.STRING },
                        therapeuticClass: { type: Type.STRING },
                        indications: { type: Type.ARRAY, items: { type: Type.STRING } },
                        adultDose: { type: Type.STRING },
                        childDose: { type: Type.STRING },
                        contraindications: { type: Type.ARRAY, items: { type: Type.STRING } },
                        sideEffects: { type: Type.ARRAY, items: { type: Type.STRING } },
                        pregnancyCategory: { type: Type.STRING },
                        modeOfAction: { type: Type.STRING },
                        interaction: { type: Type.STRING },
                        price: { type: Type.STRING },
                        packSize: { type: Type.STRING },
                        counselingTips: { type: Type.ARRAY, items: { type: Type.STRING } }
                    }
                }
            }
        });
        const data = JSON.parse(response.text);
        return data.brandName ? data : null;
    } catch (error) {
        console.error("Medicine search error:", error);
        return null;
    }
};

/**
 * Checks for interactions between a new drug and a list of current medications.
 */
export const checkMedicationInteractions = async (newDrug: string, currentDrugs: string[]): Promise<{ status: 'safe' | 'danger' | 'warning'; message: string; management?: string } | null> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Analyze potential interactions between a new drug "${newDrug}" and the following current medications: ${currentDrugs.join(', ')}.`,
            config: {
                responseMimeType: "application/json",
                systemInstruction: "You are a clinical pharmacologist AI. Analyze drug interactions. Respond with a JSON object: {status: 'safe'|'danger'|'warning', message: 'brief explanation', management: 'optional advice'}. 'danger' is for severe/contraindicated. 'warning' is for moderate/monitor. 'safe' is for no significant interaction. Your response must be only the JSON object.",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        status: { type: Type.STRING },
                        message: { type: Type.STRING },
                        management: { type: Type.STRING, nullable: true }
                    },
                    required: ['status', 'message']
                }
            }
        });
        return JSON.parse(response.text);
    } catch (error) {
        console.error("Interaction check error:", error);
        return null;
    }
};

/**
 * Scans a prescription image and extracts medication details.
 */
export const scanPrescriptionWithAI = async (base64Image: string): Promise<ScannedMedication[]> => {
    try {
        const imagePart = { inlineData: { mimeType: 'image/jpeg', data: base64Image.split(',')[1] } };
        const textPart = { text: "Extract all medication names, their dosages, and frequencies from this prescription. Structure the output as a JSON array of objects." };
        
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview', // Vision model
            contents: { parts: [imagePart, textPart] },
            config: {
                responseMimeType: "application/json",
                systemInstruction: "You are a medical data entry specialist. Analyze the prescription image and return a JSON array of {name, dosage, frequency}. If no medications are found, return an empty array.",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            name: { type: Type.STRING },
                            dosage: { type: Type.STRING },
                            frequency: { type: Type.STRING }
                        },
                        required: ['name', 'dosage', 'frequency']
                    }
                }
            }
        });
        return JSON.parse(response.text);
    } catch (error) {
        console.error("Prescription scan error:", error);
        return [];
    }
};

/**
 * Analyzes weather data to provide health insights.
 */
export const analyzeWeatherHealth = async (weather: WeatherData): Promise<WeatherHealthInsights | null> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Based on this weather data, provide health insights: ${JSON.stringify(weather)}`,
            config: {
                responseMimeType: "application/json",
                systemInstruction: "You are a bio-meteorologist. Generate a JSON object with actionable health advice based on weather data. The JSON must match the specified schema.",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        summary: { type: Type.STRING },
                        hydration: { type: Type.STRING },
                        clothing: { type: Type.STRING },
                        activity: { type: Type.STRING },
                        diseaseRisks: { type: Type.ARRAY, items: { type: Type.STRING } },
                        dietary: { type: Type.STRING },
                        conditionTrigger: { type: Type.STRING }
                    },
                    required: ['summary', 'hydration', 'clothing', 'activity', 'diseaseRisks', 'dietary', 'conditionTrigger']
                }
            }
        });
        return JSON.parse(response.text);
    } catch (error) {
        console.error("Weather health analysis error:", error);
        return null;
    }
};

/**
 * Fetches scientific research articles from reliable sources.
 */
export const fetchResearchArticles = async (query: string): Promise<ResearchArticle[]> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Find 5-6 recent and highly cited research articles about "${query}". Prioritize sources like PubMed, ScienceDirect, and MDPI.`,
            config: {
                responseMimeType: "application/json",
                systemInstruction: "You are a research assistant API. Return a JSON array of article objects matching the schema. For 'type', use the database name (e.g., 'PubMed'). For 'id', use the database name in lowercase.",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            id: { type: Type.STRING },
                            title: { type: Type.STRING },
                            journal: { type: Type.STRING },
                            date: { type: Type.STRING },
                            authors: { type: Type.STRING },
                            summary: { type: Type.STRING },
                            type: { type: Type.STRING },
                            citationCount: { type: Type.STRING },
                            url: { type: Type.STRING }
                        },
                        required: ['id', 'title', 'journal', 'date', 'authors', 'summary', 'type', 'citationCount', 'url']
                    }
                }
            }
        });
        return JSON.parse(response.text);
    } catch (error) {
        console.error("Research article fetch error:", error);
        return [];
    }
};


/**
 * Searches online databases for a medicinal plant.
 */
export const searchMedicinalPlantDatabase = async (query: string): Promise<MedicinalPlant | null> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-pro-preview',
            contents: `Provide a comprehensive scientific profile for the medicinal plant "${query}". Include a high-quality, public domain image URL from Wikimedia Commons for the main 'image' field and the first gallery item.`,
            config: {
                responseMimeType: "application/json",
                systemInstruction: "You are a botanical and pharmacological data API. Return a single, complete JSON object for the requested plant, strictly adhering to the schema. If the plant is not found or data is insufficient, return a JSON object with 'name' as null.",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        id: { type: Type.STRING },
                        name: { type: Type.STRING, nullable: true },
                        scientificName: { type: Type.STRING },
                        vernacularName: { type: Type.STRING },
                        family: { type: Type.STRING },
                        image: { type: Type.STRING },
                        description: { type: Type.STRING },
                        partsUsed: { type: Type.ARRAY, items: { type: Type.STRING } },
                        activeCompounds: { type: Type.ARRAY, items: { type: Type.STRING } },
                        therapeuticUses: { type: Type.ARRAY, items: { type: Type.STRING } },
                        pharmacologicalActivities: { type: Type.ARRAY, items: { type: Type.STRING } },
                        preparationMethods: { type: Type.ARRAY, items: { type: Type.STRING } },
                        dosage: { type: Type.STRING },
                        safetyProfile: { type: Type.STRING },
                        interactions: { type: Type.ARRAY, items: { type: Type.STRING } },
                        imageMetadata: {
                            type: Type.OBJECT,
                            properties: {
                                source: { type: Type.STRING },
                                sourceUrl: { type: Type.STRING },
                                author: { type: Type.STRING },
                                license: { type: Type.STRING },
                                attribution: { type: Type.STRING }
                            }
                        },
                        gallery: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    url: { type: Type.STRING },
                                    source: { type: Type.STRING },
                                    sourceUrl: { type: Type.STRING },
                                    author: { type: Type.STRING },
                                    license: { type: Type.STRING },
                                    attribution: { type: Type.STRING },
                                    caption: { type: Type.STRING },
                                    type: { type: Type.STRING }
                                }
                            }
                        }
                    }
                }
            }
        });
        const data = JSON.parse(response.text);
        return data.name ? data : null;
    } catch (error) {
        console.error("Medicinal plant search error:", error);
        return null;
    }
};

/**
 * Provides an AI-driven analysis of a herbal remedy query.
 */
export const analyzeHerbalRemedy = async (query: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `The user is asking about a herbal remedy for: "${query}". Provide a safe, evidence-based recommendation. Mention 1-2 relevant plants, their common use, and a strong disclaimer to consult a doctor before use.`,
            config: {
                systemInstruction: "You are a cautious and knowledgeable herbalist AI. Your priority is user safety. Provide brief, helpful suggestions but always end with a clear warning to consult a healthcare professional."
            }
        });
        return response.text;
    } catch (error) {
        console.error("Herbal remedy analysis error:", error);
        return "Could not process the request. Please consult a professional for herbal advice.";
    }
};

/**
 * Finds a suitable specialist based on user query and profile.
 * THIS IS A SIMULATED FUNCTION and does not use the AI.
 */
export const consultSpecialist = async (query: string, profile: PatientProfile): Promise<string> => {
    // This function can be expanded with a real AI call later.
    // For now, it uses simple keyword matching for demonstration.
    const lowerQuery = query.toLowerCase();
    let specialistType = 'General Physician';

    if (lowerQuery.includes('heart') || lowerQuery.includes('chest pain')) specialistType = 'Cardiologist';
    if (lowerQuery.includes('skin') || lowerQuery.includes('rash') || lowerQuery.includes('acne')) specialistType = 'Dermatologist';
    if (lowerQuery.includes('stomach') || lowerQuery.includes('digest')) specialistType = 'Gastroenterologist';
    if (lowerQuery.includes('diet') || lowerQuery.includes('food') || lowerQuery.includes('weight')) specialistType = 'Clinical Nutritionist';
    if (lowerQuery.includes('drug') || lowerQuery.includes('pharmacy') || lowerQuery.includes('medication')) specialistType = 'Senior Pharmacist';

    const specialist = MOCK_PROFESSIONALS.find(p => p.specialty === specialistType);

    if (specialist) {
        return `Based on your query, I recommend consulting with a ${specialistType}. I've found a suitable expert for you:\n\n**${specialist.name}**\n*${specialist.specialty}*\nRating: ${specialist.rating} ★\n\nYou can book an appointment or start a chat directly from the 'Doctors' tab.`;
    }

    return `I recommend consulting with a General Physician for your symptoms. You can find one in the 'Doctors' tab.`;
};
