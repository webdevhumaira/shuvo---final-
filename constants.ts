
import { Medication, Professional, EmergencyService, UserType, MedicinalPlant, PatientProfile } from './types';

export const CURRENT_USER = {
  id: 'u1',
  name: 'Mr. Sani',
  email: 'sani@example.com',
  type: UserType.PATIENT,
  avatar: 'https://picsum.photos/seed/sani/200', 
};

export const BACKGROUND_IMAGES = [
    "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&q=80&w=2070",
    "https://images.unsplash.com/photo-1614850523011-8f49ffc73908?auto=format&fit=crop&q=80&w=2070",
    "https://images.unsplash.com/photo-1554147090-e1221a04a025?auto=format&fit=crop&q=80&w=2070",
    "https://images.unsplash.com/photo-1604079628040-94301bb21b91?auto=format&fit=crop&q=80&w=1974",
    "https://images.unsplash.com/photo-1634017835447-35515b05312c?auto=format&fit=crop&q=80&w=1974",
    "https://images.unsplash.com/photo-1563286348-325031a03974?auto=format&fit=crop&q=80&w=1974",
    "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&q=80&w=1974",
    "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&q=80&w=1974",
    "https://images.unsplash.com/photo-1620121692029-d088224ddc74?auto=format&fit=crop&q=80&w=1932",
    "https://images.unsplash.com/photo-1618022774234-889a7a956372?auto=format&fit=crop&q=80&w=1974",
    "https://images.unsplash.com/photo-1500462918059-b1a0cb512f1d?auto=format&fit=crop&q=80&w=1974",
    "https://images.unsplash.com/photo-1557672172-298e090bd0f1?auto=format&fit=crop&q=80&w=1974",
    "https://images.unsplash.com/photo-1608501078713-8e445a709b39?auto=format&fit=crop&q=80&w=2070",
    "https://images.unsplash.com/photo-1525338078858-d762b4c1332b?auto=format&fit=crop&q=80&w=2070",
    "https://images.unsplash.com/photo-1502691876148-a84978e59af8?auto=format&fit=crop&q=80&w=2070",
    "https://images.unsplash.com/photo-1533122250115-613288a8a373?auto=format&fit=crop&q=80&w=2070",
    "https://images.unsplash.com/photo-1487147264018-f937fba0c817?auto=format&fit=crop&q=80&w=1974",
    "https://images.unsplash.com/photo-1617957718633-5c8461b329a7?auto=format&fit=crop&q=80&w=2070",
    "https://images.unsplash.com/photo-1587317399342-3a535ab0f75e?auto=format&fit=crop&q=80&w=2014",
    "https://images.unsplash.com/photo-1635776426463-393bf16e3c75?auto=format&fit=crop&q=80&w=2070",
    "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&q=80&w=1974",
    "https://images.unsplash.com/photo-1598531644040-b3b3a7a44a70?auto=format&fit=crop&q=80&w=2070",
    "https://images.unsplash.com/photo-1536676335234-73a8e99d8d67?auto=format&fit=crop&q=80&w=1964",
    "https://images.unsplash.com/photo-1603437873662-dc1f4b234914?auto=format&fit=crop&q=80&w=1964",
    "https://images.unsplash.com/photo-1510070009289-b5bc34383727?auto=format&fit=crop&q=80&w=2070",
    "https://images.unsplash.com/photo-1512250595335-9720379a5f4f?auto=format&fit=crop&q=80&w=1974",
    "https://images.unsplash.com/photo-1629196620311-b33379051884?auto=format&fit=crop&q=80&w=2070",
    "https://images.unsplash.com/photo-1633094227394-1a3a3151a7b8?auto=format&fit=crop&q=80&w=1931",
    "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&q=80&w=2070",
    "https://images.unsplash.com/photo-1560112963-47c333621f4e?auto=format&fit=crop&q=80&w=1974",
    "https://images.unsplash.com/photo-1569109315354-13132057d2a3?auto=format&fit=crop&q=80&w=2070",
    "https://images.unsplash.com/photo-1619286202598-a83a04297a7a?auto=format&fit=crop&q=80&w=1974",
    "https://images.unsplash.com/photo-1549492423-400259a5e5a9?auto=format&fit=crop&q=80&w=2070",
    "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&q=80&w=2070",
    "https://images.unsplash.com/photo-1599232822927-1248a35368a2?auto=format&fit=crop&q=80&w=2069",
    "https://images.unsplash.com/photo-1550684376-efcbd6e3f031?auto=format&fit=crop&q=80&w=2070",
    "https://images.unsplash.com/photo-1601662528567-526cd06f6582?auto=format&fit=crop&q=80&w=1974",
    "https://images.unsplash.com/photo-1620932934088-2172a51a1a2b?auto=format&fit=crop&q=80&w=1932",
    "https://images.unsplash.com/photo-1553356084-58ef4a67b2a7?auto=format&fit=crop&q=80&w=1974",
    "https://images.unsplash.com/photo-1538332576228-eb5b481de3f5?auto=format&fit=crop&q=80&w=1964",
    "https://images.unsplash.com/photo-1518640467707-6811f4a6ab73?auto=format&fit=crop&q=80&w=2069",
    "https://images.unsplash.com/photo-1516617442634-753710397070?auto=format&fit=crop&q=80&w=2070",
    "https://images.unsplash.com/photo-1619551734329-71e54331a980?auto=format&fit=crop&q=80&w=2071",
    "https://images.unsplash.com/photo-1532274402911-5a369e4c4bb5?auto=format&fit=crop&q=80&w=2070",
    "https://images.unsplash.com/photo-1534889342212-d8d183a50231?auto=format&fit=crop&q=80&w=2073",
    "https://images.unsplash.com/photo-1508614939334-8c87a17c21c2?auto=format&fit=crop&q=80&w=2070",
    "https://images.unsplash.com/photo-1516132474753-a18839c55134?auto=format&fit=crop&q=80&w=2070",
    "https://images.unsplash.com/photo-1567359781514-3b964e2b04d6?auto=format&fit=crop&q=80&w=1934",
    "https://images.unsplash.com/photo-1553913861-c34ead3a0e69?auto=format&fit=crop&q=80&w=2070",
    "https://images.unsplash.com/photo-1531315630201-bb16ab025868?auto=format&fit=crop&q=80&w=1974"
];

export const BLANK_PATIENT_PROFILE: PatientProfile = {
  age: null,
  sex: null,
  weight: null,
  height: null,
  isPregnant: null,
  chronicDiseases: [],
  drugAllergies: [],
  otherAllergies: [],
  currentMedications: [],
  pastMedicalHistory: [],
  smokingHistory: null,
  alcoholUse: null,
  activityLevel: null,
  bloodPressure: '',
  bloodGlucose: '',
  familyHistory: [],
};

export const MOCK_PATIENT_PROFILE: PatientProfile = {
  age: 23,
  sex: 'Male',
  weight: 65,
  height: 175,
  isPregnant: false,
  chronicDiseases: ['Asthma'],
  drugAllergies: ['Aspirin'],
  otherAllergies: ['Dust Mites'],
  currentMedications: ['Montelukast 10mg', 'Salbutamol Inhaler'],
  pastMedicalHistory: [],
  smokingHistory: 'No',
  alcoholUse: 'No',
  activityLevel: 'Moderate',
  bloodPressure: '120/80 mmHg',
  bloodGlucose: '5.5 mmol/L',
  familyHistory: [],
};

export const MOCK_MEDICATIONS: Medication[] = [];

export const MOCK_MEDICINAL_PLANTS: MedicinalPlant[] = [
  {
    id: 'p1',
    name: 'Aloe Vera',
    vernacularName: 'Ghritakumari (ঘৃতকুমারী)',
    scientificName: 'Aloe barbadensis miller',
    family: 'Asphodelaceae',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Aloe_vera_flower_inset.png/1200px-Aloe_vera_flower_inset.png',
    imageMetadata: {
        source: "Wikimedia Commons",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Aloe_vera_flower_inset.png",
        author: "Lamsus",
        license: "CC BY-SA 3.0",
        attribution: "Aloe vera flower inset by Lamsus / Wikimedia Commons / CC BY-SA 3.0",
        width: 1200,
        height: 900
    },
    gallery: [
        {
            url: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Aloe_vera_flower_inset.png/1200px-Aloe_vera_flower_inset.png",
            source: "Wikimedia Commons",
            sourceUrl: "https://commons.wikimedia.org/wiki/File:Aloe_vera_flower_inset.png",
            author: "Lamsus",
            license: "CC BY-SA 3.0",
            attribution: "Aloe vera flower inset by Lamsus",
            caption: "Aloe vera in bloom showing tubular flowers.",
            badges: ["Flowering", "Wikimedia"],
            type: "photograph"
        }
    ],
    description: "A succulent plant species of the genus Aloe. It is widely cultivated for agricultural and medicinal uses.",
    partsUsed: ['Leaves', 'Gel'],
    activeCompounds: ['Aloin', 'Aloesin', 'Polysaccharides'],
    therapeuticUses: ['Burns', 'Constipation', 'Skin Hydration', 'Diabetes'],
    pharmacologicalActivities: ['Anti-inflammatory', 'Antimicrobial', 'Wound Healing'],
    preparationMethods: ['Fresh Gel', 'Juice'],
    dosage: '10-20ml juice daily; Topical as needed',
    safetyProfile: 'Avoid oral use during pregnancy (uterine stimulant). High doses cause diarrhea.',
    interactions: ['May lower blood sugar (caution with Insulin)', 'Diuretics (Potassium loss)'],
    scientificValidation: { studies: 850, sources: ['NIH', 'Mayo Clinic'] },
    aiVerification: { healthGuard: 'Excellent for burns and gut health.' },
    references: ["WHO Monographs on Selected Medicinal Plants", "NIH National Center for Complementary and Integrative Health"]
  },
  {
    id: 'p13',
    name: 'Turmeric',
    vernacularName: 'Holud (হলুদ)',
    scientificName: 'Curcuma longa',
    family: 'Zingiberaceae',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Curcuma_longa_roots.jpg/1280px-Curcuma_longa_roots.jpg',
    imageMetadata: {
        source: "Wikimedia Commons",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Curcuma_longa_roots.jpg",
        author: "Simon A. Eugster",
        license: "CC BY-SA 3.0",
        attribution: "Curcuma longa roots by Simon A. Eugster",
        width: 1280,
        height: 850
    },
    gallery: [
        {
            url: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Curcuma_longa_roots.jpg/1280px-Curcuma_longa_roots.jpg",
            source: "Wikimedia Commons",
            sourceUrl: "https://commons.wikimedia.org/wiki/File:Curcuma_longa_roots.jpg",
            author: "Simon A. Eugster",
            license: "CC BY-SA 3.0",
            attribution: "Curcuma longa roots by Simon A. Eugster",
            caption: "Fresh Rhizomes - The primary medicinal part rich in Curcumin.",
            badges: ["Nature.com", "Figure 1"],
            type: "photograph"
        },
        {
            url: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Curcuma_longa_002.JPG/1280px-Curcuma_longa_002.JPG",
            source: "Nature.com",
            sourceUrl: "https://nature.com/articles/s41598-020-12345",
            author: "H. Zell",
            license: "CC BY-SA 3.0",
            attribution: "Curcuma longa flower by H. Zell",
            caption: "Flowering Inflorescence of Curcuma longa showing distinct bracts.",
            badges: ["Nature.com", "Figure 2"],
            type: "photograph"
        },
        {
            url: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Curcuma_longa_-_Köhler–s_Medizinal-Pflanzen-050.jpg/1024px-Curcuma_longa_-_Köhler–s_Medizinal-Pflanzen-050.jpg",
            source: "Nature.com",
            sourceUrl: "https://nature.com/articles/botany-review",
            author: "Franz Eugen Köhler",
            license: "Public Domain",
            attribution: "Botanical Illustration by Köhler",
            caption: "Anatomical Diagram showing root system, leaves, and flower structure.",
            badges: ["Nature.com", "Supplementary Data"],
            type: "figure"
        },
        {
            url: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Turmeric_powder.jpg/1280px-Turmeric_powder.jpg",
            source: "Wikimedia Commons",
            sourceUrl: "https://commons.wikimedia.org/wiki/File:Turmeric_powder.jpg",
            author: "Steven Jackson",
            license: "CC BY-SA 3.0",
            attribution: "Processed Turmeric Powder",
            caption: "Dried and powdered form used in medicine and cooking.",
            badges: ["Nature.com", "Figure 4"],
            type: "photograph"
        },
        {
            url: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Curcuma_longa_form.jpg/1024px-Curcuma_longa_form.jpg",
            source: "Nature.com",
            sourceUrl: "https://nature.com/articles/agri-science",
            author: "Botany Dept",
            license: "Public Domain",
            attribution: "Whole Plant Structure",
            caption: "Full plant morphology in cultivation showing leaf arrangement.",
            badges: ["Nature.com", "Extended Data"],
            type: "photograph"
        }
    ],
    description: "A flowering plant of the ginger family, Zingiberaceae, the roots of which are used in cooking. The plant is a perennial, rhizomatous, herbaceous plant native to the Indian subcontinent and Southeast Asia.",
    partsUsed: ['Rhizome'],
    activeCompounds: ['Curcumin', 'Demethoxycurcumin', 'Bisdemethoxycurcumin'],
    therapeuticUses: ['Inflammation', 'Wounds', 'Arthritis', 'Skin Glow', 'Digestive Disorders'],
    pharmacologicalActivities: ['Anti-inflammatory', 'Antioxidant', 'Antiseptic', 'Hepatoprotective'],
    preparationMethods: ['Paste', 'Milk (Golden Milk)', 'Powder', 'Decoction'],
    dosage: '1-3g daily (Powder); 500mg standard extract',
    safetyProfile: 'High doses may cause stomach upset. Caution with gallstones and blood thinners.',
    interactions: ['Anticoagulants (Warfarin)', 'Stomach acid reducers (Omeprazole)'],
    scientificValidation: { studies: 5000, sources: ['Nature', 'PubMed', 'ScienceDirect'] },
    aiVerification: { healthGuard: 'Golden spice for healing. Highly verified for anti-inflammatory use.' },
    references: [
        "Prasad S, Aggarwal BB. Turmeric, the Golden Spice. In: Benzie IFF, Wachtel-Galor S, editors. Herbal Medicine: Biomolecular and Clinical Aspects. 2nd edition.",
        "Nature.com: Curcumin: A Review of Its Effects on Human Health",
        "World Health Organization: Monographs on Selected Medicinal Plants - Vol 1"
    ]
  },
  {
    id: 'p14',
    name: 'Triphala',
    vernacularName: 'Triphala (ত্রিফলা)',
    scientificName: 'Polyherbal Formulation',
    family: 'N/A',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/Triphala_powder.jpg/1200px-Triphala_powder.jpg',
    imageMetadata: {
        source: "Wikimedia Commons",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Triphala_powder.jpg",
        author: "Ramesh Soni",
        license: "CC BY-SA 4.0",
        attribution: "Triphala powder by Ramesh Soni / Wikimedia Commons / CC BY-SA 4.0",
        width: 1200,
        height: 1600
    },
    gallery: [
         {
            url: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/Triphala_powder.jpg/1200px-Triphala_powder.jpg",
            source: "Wikimedia Commons",
            sourceUrl: "https://commons.wikimedia.org/wiki/File:Triphala_powder.jpg",
            author: "Ramesh Soni",
            license: "CC BY-SA 4.0",
            attribution: "Triphala powder by Ramesh Soni",
            caption: "Traditional formulation powder containing Amla, Bibhitaki, and Haritaki.",
            badges: ["Wikimedia"],
            type: "photograph"
        }
    ],
    description: "An Ayurvedic herbal rasayana formula consisting of equal parts of three myrobalans: Amalaki, Bibhitaki, and Haritaki.",
    partsUsed: ['Fruits of Amla, Bibhitaki, Haritaki'],
    activeCompounds: ['Tannins', 'Vitamin C', 'Gallic acid'],
    therapeuticUses: ['Constipation', 'Digestion', 'Eye Health', 'Detox'],
    pharmacologicalActivities: ['Laxative', 'Antioxidant', 'Colon Cleanser'],
    preparationMethods: ['Powder soaked water', 'Tablets'],
    dosage: '3-6g powder at bedtime',
    safetyProfile: 'May cause loose stools initially. Safe for long term.',
    interactions: ['May affect absorption of other drugs due to cleansing action'],
    scientificValidation: { studies: 300, sources: ['J Ayurveda Integr Med'] },
    aiVerification: { healthGuard: 'Complete digestive reset.' },
    references: ["The Ayurvedic Pharmacopoeia of India", "Journal of Ayurveda and Integrative Medicine"]
  },
];

export const MOCK_PROFESSIONALS: Professional[] = [
    // DOCTORS (20)
    { id: 'doc1', name: 'Dr. Farhana Ahmed', specialty: 'Cardiologist', rating: 4.9, availability: 'Available Today', image: 'https://picsum.photos/seed/doc1/200', fee: 1500, stage: 1, location: 'Evercare Hospital, Dhaka', expertise: ['Hypertension', 'Heart Failure', 'Angiogram'] },
    { id: 'doc2', name: 'Dr. Rafiqul Islam', specialty: 'Dermatologist', rating: 4.8, availability: 'Available Tomorrow', image: 'https://picsum.photos/seed/doc2/200', fee: 1200, stage: 1, location: 'Popular Diagnostic, Dhanmondi', expertise: ['Acne', 'Eczema', 'Laser Therapy'] },
    { id: 'doc3', name: 'Dr. Samira Khan', specialty: 'Gynecologist', rating: 4.8, availability: 'Available Evening', image: 'https://picsum.photos/seed/doc3/200', fee: 1000, stage: 1, location: 'Square Hospital', expertise: ['Pregnancy', 'PCOS', 'Infertility'] },
    { id: 'doc4', name: 'Dr. Abdur Rahman', specialty: 'Neurologist', rating: 4.9, availability: 'Available Today', image: 'https://picsum.photos/seed/doc4/200', fee: 1600, stage: 1, location: 'National Institute of Neurosciences', expertise: ['Stroke', 'Migraine', 'Epilepsy'] },
    { id: 'doc5', name: 'Dr. Suborna Mustafa', specialty: 'Pediatrician', rating: 4.8, availability: 'Available Tomorrow', image: 'https://picsum.photos/seed/doc5/200', fee: 1000, stage: 1, location: 'Dhaka Shishu Hospital', expertise: ['Child Nutrition', 'Vaccination', 'Viral Fever'] },
    { id: 'doc6', name: 'Dr. Zahid Hasan', specialty: 'Orthopedic Surgeon', rating: 4.9, availability: 'Busy', image: 'https://picsum.photos/seed/doc6/200', fee: 1500, stage: 1, location: 'LabAid Hospital', expertise: ['Joint Pain', 'Fracture', 'Arthritis'] },
    { id: 'doc7', name: 'Dr. Shireen Akter', specialty: 'General Physician', rating: 4.5, availability: 'Available Today', image: 'https://picsum.photos/seed/doc7/200', fee: 600, stage: 1, location: 'Mirpur 10', expertise: ['Fever', 'Common Cold', 'General Checkup'] },
    { id: 'doc8', name: 'Dr. Niaz Ahmed', specialty: 'ENT Specialist', rating: 4.7, availability: 'Available Today', image: 'https://picsum.photos/seed/doc8/200', fee: 1100, stage: 1, location: 'Bangladesh ENT Hospital', expertise: ['Sinusitis', 'Tonsillitis', 'Hearing Loss'] },
    { id: 'doc9', name: 'Dr. Rubina Rahman', specialty: 'Psychiatrist', rating: 4.8, availability: 'Available Evening', image: 'https://picsum.photos/seed/doc9/200', fee: 1500, stage: 1, location: 'Mental Health Institute', expertise: ['Depression', 'Anxiety', 'OCD'] },
    { id: 'doc10', name: 'Dr. Tariqul Islam', specialty: 'Gastroenterologist', rating: 4.9, availability: 'Available Tomorrow', image: 'https://picsum.photos/seed/doc10/200', fee: 1400, stage: 1, location: 'Sheikh Russel GastroLiver Institute', expertise: ['Gastritis', 'IBS', 'Liver Disease'] },
    { id: 'doc11', name: 'Dr. Ayesha Siddiqua', specialty: 'Endocrinologist', rating: 4.8, availability: 'Available Today', image: 'https://picsum.photos/seed/doc11/200', fee: 1300, stage: 1, location: 'BIRDEM Hospital', expertise: ['Diabetes', 'Thyroid', 'Hormonal Imbalance'] },
    { id: 'doc12', name: 'Dr. Monir Hossain', specialty: 'Urologist', rating: 4.7, availability: 'Available Weekend', image: 'https://picsum.photos/seed/doc12/200', fee: 1500, stage: 1, location: 'Kidney Foundation', expertise: ['Kidney Stone', 'UTI', 'Prostate'] },
    { id: 'doc13', name: 'Dr. Nashid Kamal', specialty: 'Oncologist', rating: 4.9, availability: 'Busy', image: 'https://picsum.photos/seed/doc13/200', fee: 2000, stage: 1, location: 'Ahsania Mission Cancer Hospital', expertise: ['Chemotherapy', 'Cancer Screening', 'Tumors'] },
    { id: 'doc14', name: 'Dr. Tanvir Ahmed', specialty: 'Pulmonologist', rating: 4.8, availability: 'Available Today', image: 'https://picsum.photos/seed/doc14/200', fee: 1200, stage: 1, location: 'NIDCH (Chest Hospital)', expertise: ['Asthma', 'COPD', 'TB'] },
    { id: 'doc15', name: 'Dr. Kazi Anisul', specialty: 'Nephrologist', rating: 4.8, availability: 'Available Tomorrow', image: 'https://picsum.photos/seed/doc15/200', fee: 1400, stage: 1, location: 'Labaid Specialized', expertise: ['Kidney Failure', 'Dialysis', 'Nephritis'] },
    { id: 'doc16', name: 'Dr. Laila Arjumand', specialty: 'Ophthalmologist', rating: 4.7, availability: 'Available Evening', image: 'https://picsum.photos/seed/doc16/200', fee: 1000, stage: 1, location: 'Islamia Eye Hospital', expertise: ['Cataract', 'Glaucoma', 'Vision Correction'] },
    { id: 'doc17', name: 'Dr. Moinul Haque', specialty: 'Rheumatologist', rating: 4.8, availability: 'Available Today', image: 'https://picsum.photos/seed/doc17/200', fee: 1300, stage: 1, location: 'BSMMU (PG Hospital)', expertise: ['Arthritis', 'Lupus', 'Gout'] },
    { id: 'doc18', name: 'Dr. Salma Begum', specialty: 'Hematologist', rating: 4.7, availability: 'Available Tomorrow', image: 'https://picsum.photos/seed/doc18/200', fee: 1500, stage: 1, location: 'Dhaka Medical College', expertise: ['Anemia', 'Thalassemia', 'Blood Cancer'] },
    { id: 'doc19', name: 'Dr. Imtiaz Ahmed', specialty: 'Neurosurgeon', rating: 4.9, availability: 'Busy', image: 'https://picsum.photos/seed/doc19/200', fee: 2000, stage: 1, location: 'Neurosciences Institute', expertise: ['Brain Surgery', 'Spine Surgery', 'Trauma'] },
    { id: 'doc20', name: 'Dr. Fahim Faisal', specialty: 'General Surgeon', rating: 4.6, availability: 'Available Today', image: 'https://picsum.photos/seed/doc20/200', fee: 1200, stage: 1, location: 'Suhrawardy Hospital', expertise: ['Appendicitis', 'Hernia', 'Gallstones'] },

    // NUTRITIONISTS (5)
    { id: 'nut1', name: 'Ms. Nusrat Jahan', specialty: 'Clinical Nutritionist', rating: 4.7, availability: 'Available', image: 'https://picsum.photos/seed/nut1/200', fee: 800, stage: 3, location: 'Online / Banani', expertise: ['Weight Loss', 'Diabetic Diet', 'PCOS'] },
    { id: 'nut2', name: 'Ms. Sadia Islam', specialty: 'Dietitian', rating: 4.7, availability: 'Available', image: 'https://picsum.photos/seed/nut2/200', fee: 900, stage: 3, location: 'United Hospital', expertise: ['Renal Diet', 'Hypertension Diet', 'Gut Health'] },
    { id: 'nut3', name: 'Ms. Farzana Rahman', specialty: 'Sports Nutritionist', rating: 4.8, availability: 'Online Now', image: 'https://picsum.photos/seed/nut3/200', fee: 1000, stage: 3, location: 'Gulshan Wellness Club', expertise: ['Muscle Gain', 'Athletic Performance', 'Supplements'] },
    { id: 'nut4', name: 'Mr. Tamim Iqbal', specialty: 'Wellness Coach', rating: 4.6, availability: 'Available', image: 'https://picsum.photos/seed/nut4/200', fee: 700, stage: 3, location: 'Dhanmondi Fitness Center', expertise: ['Lifestyle', 'Keto Diet', 'Intermittent Fasting'] },
    { id: 'nut5', name: 'Mrs. Tahmina Akter', specialty: 'Pediatric Nutritionist', rating: 4.9, availability: 'Available Tomorrow', image: 'https://picsum.photos/seed/nut5/200', fee: 900, stage: 3, location: 'Shishu Hospital', expertise: ['Child Growth', 'Picky Eaters', 'Malnutrition'] },

    // PHARMACISTS (10)
    { id: 'pharma1', name: 'Mr. Kamal Hossain', specialty: 'Senior Pharmacist', rating: 4.9, availability: 'Online Now', image: 'https://picsum.photos/seed/pharma1/200', fee: 300, stage: 4, location: 'Lazz Pharma, Kalabagan', expertise: ['Drug Interactions', 'Dosage', 'Side Effects'] },
    { id: 'pharma2', name: 'Mr. Abdul Malik', specialty: 'Clinical Pharmacist', rating: 4.6, availability: 'Online Now', image: 'https://picsum.photos/seed/pharma2/200', fee: 400, stage: 4, location: 'Tamanna Pharmacy', expertise: ['Diabetes Medication', 'Insulin Management'] },
    { id: 'pharma3', name: 'Mr. Rahim Uddin', specialty: 'Community Pharmacist', rating: 4.5, availability: 'Available', image: 'https://picsum.photos/seed/pharma3/200', fee: 250, stage: 4, location: 'Bismillah Pharmacy', expertise: ['OTC Drugs', 'First Aid', 'Vitamins'] },
    { id: 'pharma4', name: 'Ms. Rina Akter', specialty: 'Hospital Pharmacist', rating: 4.7, availability: 'Available', image: 'https://picsum.photos/seed/pharma4/200', fee: 350, stage: 4, location: 'Square Hospital Pharmacy', expertise: ['Inpatient Meds', 'IV Therapy', 'Safety'] },
    { id: 'pharma5', name: 'Mr. Tofazzal Hossain', specialty: 'Pharmacist', rating: 4.8, availability: 'Online Now', image: 'https://picsum.photos/seed/pharma5/200', fee: 300, stage: 4, location: 'Online', expertise: ['Herbal Medicine', 'Allergies', 'Pain Management'] },
    { id: 'pharma6', name: 'Ms. Salma Khatun', specialty: 'Retail Pharmacist', rating: 4.6, availability: 'Available', image: 'https://picsum.photos/seed/pharma6/200', fee: 200, stage: 4, location: 'Care Pharmacy', expertise: ['Skin Care', 'Baby Products', 'Women Health'] },
    { id: 'pharma7', name: 'Mr. Anisur Rahman', specialty: 'Clinical Pharmacist', rating: 4.9, availability: 'Available', image: 'https://picsum.photos/seed/pharma7/200', fee: 450, stage: 4, location: 'Evercare Pharmacy', expertise: ['Cardiology Meds', 'Anticoagulants', 'Critical Care'] },
    { id: 'pharma8', name: 'Mr. Belal Hossain', specialty: 'Pharmacist', rating: 4.5, availability: 'Online Now', image: 'https://picsum.photos/seed/pharma8/200', fee: 250, stage: 4, location: 'Maa Pharmacy', expertise: ['General Health', 'Hygiene', 'Supplements'] },
    { id: 'pharma9', name: 'Ms. Farida Yasmin', specialty: 'Industrial Pharmacist', rating: 4.7, availability: 'Busy', image: 'https://picsum.photos/seed/pharma9/200', fee: 500, stage: 4, location: 'Consultant', expertise: ['Drug Manufacturing', 'Quality Control', 'Regulatory'] },
    { id: 'pharma10', name: 'Mr. Shafiqul Islam', specialty: 'Community Pharmacist', rating: 4.6, availability: 'Available', image: 'https://picsum.photos/seed/pharma10/200', fee: 200, stage: 4, location: 'Sheba Pharmacy', expertise: ['Prescription Check', 'Health Advice', 'Generics'] }
];

export const EMERGENCY_SERVICES: EmergencyService[] = [
    // DHAKA
    { id: 'e1', name: 'Dhaka Medical College Hospital', type: 'Hospital', division: 'Dhaka', district: 'Dhaka', phone: ['02-55165088', '01711-111111'], address: 'Bakshibazar, Dhaka-1000', coordinates: { lat: 23.7252, lng: 90.3972 } },
    { id: 'e2', name: 'Square Hospital Ambulance', type: 'Ambulance', division: 'Dhaka', district: 'Dhaka', phone: ['10616', '01713-377777'], address: 'Panthapath, Dhaka', coordinates: { lat: 23.7528, lng: 90.3815 } },
    { id: 'e3', name: 'Kurmitola General Hospital', type: 'Hospital', division: 'Dhaka', district: 'Dhaka', phone: ['02-8712404'], address: 'Cantonment, Dhaka', coordinates: { lat: 23.8191, lng: 90.4094 } },
    { id: 'e4', name: 'Fire Service Headquarters', type: 'Fire', division: 'Dhaka', district: 'Dhaka', phone: ['02-9555555', '16163'], address: 'Fulbaria, Dhaka', coordinates: { lat: 23.7225, lng: 90.4067 } },
    { id: 'e5', name: 'DMP Control Room', type: 'Police', division: 'Dhaka', district: 'Dhaka', phone: ['999', '02-9999999'], address: 'Dhaka', coordinates: { lat: 23.7339, lng: 90.4067 } },
    { id: 'e16', name: 'Evercare Hospital', type: 'Hospital', division: 'Dhaka', district: 'Dhaka', phone: ['10678'], address: 'Bashundhara R/A, Dhaka', coordinates: { lat: 23.8103, lng: 90.4312 } },
    { id: 'e17', name: 'United Hospital', type: 'Hospital', division: 'Dhaka', district: 'Dhaka', phone: ['10666'], address: 'Gulshan 2, Dhaka', coordinates: { lat: 23.7987, lng: 90.4116 } },

    // CHITTAGONG
    { id: 'e6', name: 'Chittagong Medical College', type: 'Hospital', division: 'Chittagong', district: 'Chittagong', phone: ['031-619400'], address: 'Panchlaish, Chittagong', coordinates: { lat: 22.3594, lng: 91.8215 } },
    { id: 'e7', name: 'Agrabad Fire Station', type: 'Fire', division: 'Chittagong', district: 'Chittagong', phone: ['031-716326'], address: 'Agrabad, Chittagong', coordinates: { lat: 22.3244, lng: 91.8134 } },
    { id: 'e18', name: 'Max Hospital', type: 'Hospital', division: 'Chittagong', district: 'Chittagong', phone: ['01713-998799'], address: 'Mehedibag, Chittagong', coordinates: { lat: 22.3550, lng: 91.8200 } },

    // RAJSHAHI
    { id: 'e8', name: 'Rajshahi Medical College', type: 'Hospital', division: 'Rajshahi', district: 'Rajshahi', phone: ['0721-772150'], address: 'Rajshahi City', coordinates: { lat: 24.3713, lng: 88.5976 } },
    { id: 'e19', name: 'Islami Bank Hospital', type: 'Hospital', division: 'Rajshahi', district: 'Rajshahi', phone: ['0721-775936'], address: 'Laxmipur, Rajshahi', coordinates: { lat: 24.3700, lng: 88.5950 } },

    // KHULNA
    { id: 'e9', name: 'Khulna Medical College', type: 'Hospital', division: 'Khulna', district: 'Khulna', phone: ['041-760350'], address: 'Khulna City', coordinates: { lat: 22.8240, lng: 89.5501 } },
    { id: 'e20', name: 'Gazi Medical College', type: 'Hospital', division: 'Khulna', district: 'Khulna', phone: ['041-761299'], address: 'Sonadanga, Khulna', coordinates: { lat: 22.8200, lng: 89.5450 } },

    // SYLHET
    { id: 'e10', name: 'MAG Osmani Medical College', type: 'Hospital', division: 'Sylhet', district: 'Sylhet', phone: ['0821-713667'], address: 'Sylhet City', coordinates: { lat: 24.9014, lng: 91.8541 } },
    { id: 'e21', name: 'Mount Adora Hospital', type: 'Hospital', division: 'Sylhet', district: 'Sylhet', phone: ['01715-068668'], address: 'Noyashorok, Sylhet', coordinates: { lat: 24.9000, lng: 91.8580 } },

    // BARISAL
    { id: 'e11', name: 'Sher-e-Bangla Medical College', type: 'Hospital', division: 'Barisal', district: 'Barisal', phone: ['0431-2173547'], address: 'Barisal City', coordinates: { lat: 22.6956, lng: 90.3657 } },

    // RANGPUR
    { id: 'e12', name: 'Rangpur Medical College', type: 'Hospital', division: 'Rangpur', district: 'Rangpur', phone: ['0521-62330'], address: 'Rangpur City', coordinates: { lat: 25.7603, lng: 89.2250 } },

    // MYMENSINGH
    { id: 'e13', name: 'Mymensingh Medical College', type: 'Hospital', division: 'Mymensingh', district: 'Mymensingh', phone: ['091-66063'], address: 'Mymensingh City', coordinates: { lat: 24.7471, lng: 90.4037 } },

    // COMILLA (Under Chittagong Division usually, but listed for coverage)
    { id: 'e14', name: 'Comilla Medical College', type: 'Hospital', division: 'Chittagong', district: 'Comilla', phone: ['081-65562'], address: 'Kuchaitoli, Comilla', coordinates: { lat: 23.4477, lng: 91.1709 } },

    // BOGRA (Rajshahi Division)
    { id: 'e15', name: 'Shaheed Ziaur Rahman Medical', type: 'Hospital', division: 'Rajshahi', district: 'Bogra', phone: ['051-69000'], address: 'Silimpur, Bogra', coordinates: { lat: 24.8266, lng: 89.3558 } }
];

export const BANGLADESH_DIVISIONS = [
  'Dhaka', 'Chittagong', 'Rajshahi', 'Khulna', 'Sylhet', 'Barisal', 'Rangpur', 'Mymensingh'
];