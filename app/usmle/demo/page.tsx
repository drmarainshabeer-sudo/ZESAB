'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
// Assuming SummaryPage is a separate component in the same directory
import SummaryPage from './demo-summary';

// Define the structure for a single question
interface Question {
  id: number;
  block: number;
  stem: string;
  options: string[];
  answer: string;
  explanation: string;
  imagePath?: string;
  videoUrl?: string;
}

// State structure to track selection, ruled out status, and if the answer is shown
interface QuestionState {
  selected: string | null;
  ruledOut: string[];
  showAnswer: boolean;
  isMarked: boolean;
  notes: string; // Field to store notes for this question
  highlightedRanges: { start: number; end: number }[]; // <-- UPDATED: Now stores character offsets for arbitrary highlighting
}

// Global variable for the total time in seconds (REMOVED: Time now runs indefinitely)
// const TOTAL_TIME_SECONDS = 30 * 60; // REMOVED

// 20 Sample Questions
const DEMO_QUESTIONS: Question[] = [
  {
    "id": 1,
    "block": 1,
    "stem": "A 2-week-old infant is brought to the clinic because of poor feeding, vomiting, and jaundice. The infant was born full-term via uncomplicated vaginal delivery. On exam, the infant is lethargic with mild hepatomegaly. Laboratory studies show elevated bilirubin (total 12 mg/dL, direct 4 mg/dL), mildly elevated transaminases (AST 85 U/L, ALT 90 U/L), and hypoglycemia (blood glucose 45 mg/dL). The parents report that the infant has had increasing irritability and has developed a few episodes of watery diarrhea after formula feeding. Which of the following is the most appropriate next step in management?",
    "options": [
      "Start a lactose-free/formula feeding regimen",
      "Initiate phototherapy for jaundice",
      "Start broad-spectrum antibiotics for neonatal sepsis",
      "Order a liver biopsy to assess hepatocellular injury",
      "Refer for urgent liver transplant evaluation"
    ],
    "answer": "Start a lactose-free/formula feeding regimen",
    "explanation": "This neonate presents with signs of classic galactosemia: jaundice, hepatomegaly, vomiting, lethargy, hypoglycemia, and diarrhea triggered by lactose-containing formula. The first-line management is immediate dietary removal of galactose (lactose-free formula), which prevents further liver damage and serious complications such as sepsis or intellectual disability.",
    "videoUrl": "https://example.com/video/q1_galactosemia"
  },
  {
    id: 2,
    block: 1,
    stem: 'A 68-year-old man comes to the clinic because of persistent fatigue and back pain for the past 2 months. He has also noticed increased bruising and occasional nosebleeds. Physical examination shows pallor and mild tenderness over the thoracic spine. Laboratory studies reveal hemoglobin 9.2 g/dL (13.5–17.5), creatinine 2.0 mg/dL (0.7–1.3), calcium 11.2 mg/dL (8.5–10.5), and total protein 9.5 g/dL (6.0–8.0) with albumin 3.2 g/dL. Serum protein electrophoresis shows a monoclonal spike. Which of the following is the most appropriate next step in the management of this patient?',
    options: [
      'Start high-dose corticosteroids immediately',
      'Bone marrow biopsy to confirm diagnosis',
      'MRI of the brain',
      'Colonoscopy to evaluate anemia',
      'Iron supplementation',
    ],
    answer: 'Bone marrow biopsy to confirm diagnosis',
    explanation:
      'This patient has suspected multiple myeloma, suggested by CRAB features (hyperCalcemia, Renal dysfunction, Anemia, Bone lesions) and a monoclonal spike on serum protein electrophoresis. The next step is a bone marrow biopsy to confirm the diagnosis and determine plasma cell percentage, which is required before initiating definitive therapy.',
    videoUrl: 'https://example.com/video/q2_multiple_myeloma',
  },
  {
    id: 3,
    block: 1,
    stem: 'An 18-year-old competitive swimmer complains of recurrent episodes of palpitations and lightheadedness. ECG shows short PR intervals, delta waves, and wide QRS complexes. What is the characteristic conduction abnormality in this patient?',
    options: [
      'Accessory pathway conduction',
      'AV nodal reentry tachycardia',
      'Atrial fibrillation with slow ventricular response',
      'Sick sinus syndrome',
    ],
    answer: 'Accessory pathway conduction',
    explanation:
      'The ECG findings (short PR, delta wave, wide QRS) are diagnostic of Wolff-Parkinson-White syndrome, which involves an **accessory pathway** (Bundle of Kent) that bypasses the AV node, causing pre-excitation.',
    videoUrl: 'https://example.com/video/q3_wpw',
  },
  {
    id: 4,
    block: 1,
    stem: 'A 65-year-old woman is admitted to the hospital with acute onset of right-sided weakness and aphasia. Imaging confirms an ischemic stroke. The most common site of obstruction causing these symptoms is typically the:',
    options: [
      'Posterior cerebral artery (PCA)',
      'Anterior cerebral artery (ACA)',
      'Middle cerebral artery (MCA)',
      'Basilar artery',
      'Vertebral artery',
    ],
    answer: 'Middle cerebral artery (MCA)',
    explanation:
      'The **Middle cerebral artery (MCA)** is the most common artery involved in ischemic stroke, and occlusion typically presents with contralateral hemiparesis (right-sided weakness) and aphasia (if the dominant hemisphere is involved).',
    videoUrl: 'https://example.com/video/q4_mca_stroke',
  },
  {
    id: 5,
    block: 2,
    stem: 'A 35-year-old man who recently emigrated from Mexico is found to have multiple cystic lesions in his brain on MRI. He has a history of poorly controlled seizures. The most likely parasitic etiology is ingestion of food contaminated with the eggs of:',
    options: [
      'Echinococcus granulosus',
      'Taenia solium',
      'Plasmodium falciparum',
      'Schistosoma mansoni',
    ],
    answer: 'Taenia solium',
    explanation:
      'The clinical presentation (cystic lesions in the brain and seizures in an endemic region) is classic for **Neurocysticercosis**, caused by the ingestion of **Taenia solium eggs** (pork tapeworm).',
    videoUrl: 'https://example.com/video/q5_neurocysticercosis',
  },
  {
    id: 6,
    block: 2,
    stem: 'A neonate presents with failure to thrive, jaundice, hepatosplenomegaly, and a reducing substance in the urine. The underlying enzymatic defect involves which of the following substrates?',
    options: [
      'Galactose-1-phosphate',
      'Fructose-1-phosphate',
      'Glucose-6-phosphate',
      'Glycogen branches',
    ],
    answer: 'Galactose-1-phosphate',
    explanation:
      'The symptoms point to **Galactosemia**, specifically the classical type, which involves a deficiency of galactose-1-phosphate uridylyltransferase (GALT). The toxic substance that accumulates is **Galactose-1-phosphate**.',
    videoUrl: 'https://example.com/video/q6_galactosemia',
  },
  {
    id: 7,
    block: 2,
    stem: 'A 45-year-old female presents with fatigue, cold intolerance, and constipation. Her TSH is high, and free T4 is low. She is started on levothyroxine. What is the most common cause of her condition?',
    options: [
      'Amiodarone toxicity',
      'Pituitary adenoma',
      'Iodine deficiency',
      'Autoimmune destruction of the thyroid gland',
    ],
    answer: 'Autoimmune destruction of the thyroid gland',
    explanation:
      "The combination of high TSH and low free T4 indicates primary hypothyroidism. In iodine-sufficient areas like the US, the most common cause is **Hashimoto's thyroiditis** (autoimmune destruction of the thyroid gland).",
    videoUrl: 'https://example.com/video/q7_hashimoto',
  },
  {
    id: 8,
    block: 2,
    stem: 'A study investigates a new drug for heart failure. Patients are randomly assigned to the drug or placebo. The primary outcome is hospital readmission within 30 days. This study design is best described as a(n):',
    options: [
      'Case-control study',
      'Cohort study',
      'Randomized controlled trial (RCT)',
      'Cross-sectional study',
    ],
    answer: 'Randomized controlled trial (RCT)',
    explanation:
      'The random assignment of participants to an intervention (drug) or control (placebo) group to measure a future outcome (readmission) is the definition of a **Randomized Controlled Trial (RCT)**.',
    videoUrl: 'https://example.com/video/q8_rct',
  },
  {
    id: 9,
    block: 3,
    stem: "A photomicrograph shows a kidney biopsy with crescents in Bowman's space. This finding is characteristic of rapidly progressive glomerulonephritis (RPGN). The crescents are primarily composed of proliferating parietal cells and:",
    options: [
      'Fibrin',
      'Immunoglobulin A (IgA)',
      'Lipid deposits',
      'Amyloid protein',
    ],
    answer: 'Fibrin',
    explanation:
      "The formation of crescents in RPGN involves fibrin leakage into Bowman's space, followed by the proliferation of parietal epithelial cells, monocytes, and macrophages. **Fibrin** is a primary component of the crescent.",
    videoUrl: 'https://example.com/video/q9_rpgn',
  },
  {
    id: 10,
    block: 3,
    stem: 'A chest X-ray reveals a solitary pulmonary nodule. The patient is an asymptomatic 40-year-old non-smoker. The nodule is **4mm** and non-calcified. According to guidelines, what is the most appropriate next step?',
    options: [
      'PET scan',
      'Immediate biopsy',
      'CT surveillance at 12 months',
      'No further follow-up required',
    ],
    answer: 'No further follow-up required',
    explanation:
      'The Fleischner Society Guidelines recommend **no further follow-up** for solitary pulmonary nodules under 6mm in low-risk individuals (like this patient).',
    videoUrl: 'https://example.com/video/q10_spn',
  },
  {
    id: 11,
    block: 3,
    stem: 'A 3-year-old boy presents with recurrent bacterial infections. Labs show low IgA, IgM, and IgG. Flow cytometry shows no B cells. The most likely diagnosis is:',
    options: [
      'CVID',
      'X-linked agammaglobulinemia',
      'DiGeorge',
      'IgA deficiency',
    ],
    answer: 'X-linked agammaglobulinemia',
    explanation:
      "Bruton's agammaglobulinemia (XLA) is characterized by absent B cells due to a defect in Bruton's tyrosine kinase (BTK), leading to pan-hypogammaglobulinemia.",
    videoUrl: 'https://example.com/video/q11_xla',
  },
  {
    id: 12,
    block: 3,
    stem: 'Which enzyme is deficient in patients with alkaptonuria, leading to black urine upon standing and ochronosis?',
    options: [
      'Tyrosinase',
      'Homogentisate oxidase',
      'Phenylalanine hydroxylase',
      'Fumarylacetoacetate hydrolase',
    ],
    answer: 'Homogentisate oxidase',
    explanation:
      'Alkaptonuria results from a deficiency of homogentisate oxidase, preventing the breakdown of homogentisic acid.',
    "videoUrl": 'https://example.com/video/q12_alkaptonuria',
  },
  {
    id: 13,
    block: 4,
    stem: 'A 55-year-old man develops severe, acute gout after starting hydrochlorothiazide. The mechanism involves reduced renal excretion of which metabolite?',
    options: ['Urea', 'Creatinine', 'Uric acid', 'Pyruvate'],
    answer: 'Uric acid',
    explanation:
      'Thiazides decrease the renal excretion of uric acid, predisposing patients to hyperuricemia and acute gout attacks.',
    videoUrl: 'https://example.com/video/q13_gout',
  },
  {
    id: 14,
    block: 4,
    stem: 'In a patient with SIADH, which laboratory finding would be expected?',
    options: [
      'Low urine osmolality',
      'High serum sodium',
      'High urine sodium',
      'Decreased urine specific gravity',
    ],
    answer: 'High urine sodium',
    explanation:
      'SIADH causes excessive ADH release, leading to water retention, dilutional hyponatremia (low serum sodium), and concentrated urine (high urine osmolality, high urine sodium) as the body tries to excsrete volume.',
    videoUrl: 'https://example.com/video/q14_siadh',
  },
  {
    id: 15,
    block: 4,
    stem: 'What is the primary mechanism of action of the antiarrhythmic drug amiodarone?',
    options: [
      'Sodium channel blockade',
      'Beta-adrenergic blockade',
      'Potassium channel blockade',
      'Calcium channel blockade',
    ],
    answer: 'Potassium channel blockade',
    explanation:
      'Amiodarone is a Class III antiarrhythmic, which primarily blocks potassium channels, prolonging the action potential duration.',
    videoUrl: 'https://example.com/video/q15_amiodarone',
  },
  {
    id: 16,
    block: 4,
    stem: 'A patient with AIDS develops progressive multifocal leukoencephalopathy (PML). The causative agent is the:',
    options: [
      'JC virus',
      'CMV',
      'Toxoplasma gondii',
      'Cryptococcus neoformans',
    ],
    answer: 'JC virus',
    explanation:
      'PML is caused by the JC virus, a polyomavirus that demyelinates CNS neurons, typically in immunocompromised patients.',
    videoUrl: 'https://example.com/video/q16_pml',
  },
  {
    id: 17,
    block: 5,
    stem: 'The anterior pituitary gland originates from which embryonic structure?',
    options: [
      'Neural crest',
      "Surface ectoderm (Rathke's pouch)",
      'Neuroectoderm',
      'Endoderm',
    ],
    answer: "Surface ectoderm (Rathke's pouch)",
    explanation:
      "The anterior pituitary (adenohypophysis) derives from an out-pouching of the oral ectoderm called Rathke's pouch.",
    videoUrl: 'https://example.com/video/q17_pituitary_embryo',
  },
  {
    id: 18,
    block: 5,
    stem: 'Which coagulation factor is inhibited by both Heparin and Warfarin?',
    options: ['Factor V', 'Factor VII', 'Factor Xa', 'Factor XIII'],
    answer: 'Factor Xa',
    explanation:
      'While Warfarin inhibits the synthesis of several factors (II, VII, IX, X), Heparin primarily works by potentiating Antithrombin III, which strongly inhibits Factor Xa (and Thrombin, Factor IIa). Factor Xa is the intersection.',
    videoUrl: 'https://example.com/video/q18_coagulation',
  },
  {
    id: 19,
    block: 5,
    stem: 'A newborn exhibits micrognathia, glossoptosis, and a Cleft palate. This constellation of features is known as:',
    options: [
      'Treacher Collins syndrome',
      'Pierre Robin sequence',
      'Crouzon syndrome',
      'Fetal alcohol syndrome',
    ],
    answer: 'Pierre Robin sequence',
    explanation:
      'Pierre Robin sequence is characterized by the triad of micrognathia (small jaw), glossoptosis (downward displacement of the tongue), and airway obstruction/cleft palate.',
    videoUrl: 'https://example.com/video/q19_pierre_robin',
  },
  {
    id: 20,
    block: 5,
    stem: 'In the liver, the rate-limiting enzyme for the synthesis of cholesterol is:',
    options: [
      'Acetyl-CoA carboxylase',
      'HMG-CoA reductase',
      'Lipoprotein lipase',
      'Lecithin-cholesterol acyltransferase (LCAT)',
    ],
    answer: 'HMG-CoA reductase',
    explanation:
      'HMG-CoA reductase catalyzes the conversion of HMG-CoA to mevalonate and is the target of statin drugs; it controls the rate of cholesterol synthesis.',
    videoUrl: 'https://example.com/video/q20_cholesterol',
  },
];

// --- UPDATED MOCK_LAB_VALUES DATA FROM NBME REFERENCE ---
const MOCK_LAB_VALUES = [
  {
    category: 'Serum General Chemistry: Electrolytes & Renal',
    values: [
      { name: 'Sodium (Na+)', normal: '136-146 mEq/L' },
      { name: 'Potassium (K+)', normal: '3.5-5.0 mEq/L' },
      { name: 'Chloride (Cl-)', normal: '95-105 mEq/L' },
      { name: 'Bicarbonate (HCO3-)', normal: '22-28 mEq/L' },
      { name: 'Urea Nitrogen (BUN)', normal: '7-18 mg/dL' },
      { name: 'Creatinine', normal: '0.6-1.2 mg/dL' },
      { name: 'Osmolality', normal: '275-295 mOsmol/kg H2O' },
    ],
  },
  {
    category: 'Serum General Chemistry: Hepatic & Enzymes',
    values: [
      { name: 'ALT', normal: '10-40 U/L' },
      { name: 'AST', normal: '12-38 U/L' },
      { name: 'Alkaline Phosphatase', normal: '25-100 U/L' },
      { name: 'Bilirubin, Total', normal: '0.1-1.0 mg/dL' },
      { name: 'Albumin', normal: '3.5-5.5 g/dL' },
      { name: 'Amylase', normal: '25-125 U/L' },
      { name: 'Lipase', normal: '13-60 U/L' },
    ],
  },
  {
    category: 'Hematologic: CBC',
    values: [
      { name: 'Hematocrit (Male/Female)', normal: '41%-53% / 36%-46%' },
      { name: 'Hemoglobin (Male/Female)', normal: '13.5-17.5 g/dL / 12.0-16.0 g/dL' },
      { name: 'MCV', normal: '80-100 μm³' },
      { name: 'Leukocyte count (WBC)', normal: '4,500-11,000/mm³' },
      { name: 'Platelet count', normal: '150,000-400,000/mm³' },
      { name: 'Reticulocyte count', normal: '0.5%-1.5%' },
    ],
  },
  {
    category: 'Endocrine & Hormones',
    values: [
      { name: 'Glucose (Fasting)', normal: '70-100 mg/dL' },
      { name: 'Hemoglobin A1c', normal: '≤6%' },
      { name: 'TSH', normal: '0.4-4.0 μU/mL' },
      { name: 'Free T4', normal: '0.9-1.7 ng/dL' },
      { name: 'Intact PTH', normal: '10-60 pg/mL' },
      { name: 'Cortisol (0800 h)', normal: '5-23 µg/dL' },
    ],
  },
  {
    category: 'Coagulation',
    values: [
      { name: 'PTT/aPTT', normal: '25-40 seconds' },
      { name: 'Prothrombin time (PT)', normal: '11-15 seconds' },
      { name: 'D-dimer', normal: '≤250 ng/mL' },
    ],
  },
  {
    category: 'Lipids',
    values: [
      { name: 'Cholesterol (Total)', normal: '<200 mg/dL' },
      { name: 'HDL', normal: '40-60 mg/dL' },
      { name: 'LDL', normal: '<160 mg/dL' },
      { name: 'Triglycerides (Normal)', normal: '<150 mg/dL' },
    ],
  },
];
// --------------------------------------------------------

const TOOL_BUTTONS = [
  {
    icon: '🧪',
    label: 'Lab Values',
    svg: (
      <svg
        className="w-6 h-6 fill-current"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2ZM18 20H6V4H13V9H18V20ZM12 11C10.8954 11 10 11.8954 10 13C10 14.1046 10.8954 15 12 15C13.1046 15 14 14.1046 14 13C14 11.8954 13.1046 11 12 11ZM12 17C9.79086 17 8 15.2091 8 13C8 10.7909 9.79086 9 12 9C14.2091 9 16 10.7909 16 13C16 15.2091 14.2091 17 12 17Z" />
      </svg>
    ),
  },
  {
    icon: '📝',
    label: 'Notes',
    svg: (
      <svg
        className="w-6 h-6 fill-current"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM15.5 16H8.5V14H15.5V16ZM15.5 12H8.5V10H15.5V12ZM18 8H6V6H18V8Z" />
      </svg>
    ),
  },
  {
    icon: '',
    label: 'Calculator',
    svg: (
      <svg
        className="w-6 h-6 fill-current"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M19 3H5C3.89 3 3 3.9 3 5V19C3 20.1 3.89 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3ZM19 19H5V5H19V19Z" />
        <path d="M6 16.5H8V18.5H6V16.5Z" />
        <path d="M6 11.5H8V13.5H6V11.5Z" />
        <path d="M6 6.5H8V8.5H6V6.5Z" />
        <path d="M11 16.5H13V18.5H11V16.5Z" />
        <path d="M11 11.5H13V13.5H11V11.5Z" />
        <path d="M11 6.5H13V8.5H11V6.5Z" />
        <path d="M16 16.5H18V18.5H16V16.5Z" />
        <path d="M16 11.5H18V13.5H16V11.5Z" />
        <path d="M16 6.5H18V8.5H16V6.5Z" />
      </svg>
    ),
  },
  {
    icon: '👁️',
    label: 'Reverse Color',
    svg: (
      <svg
        className="w-6 h-6 fill-current"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M12 4C7.31 4 3.07 6.4 0 12C3.07 17.6 7.31 20 12 20C16.69 20 20.93 17.6 24 12C20.93 6.4 16.69 4 12 4ZM12 18C8.97 18 6.09 16.43 4.14 14.15C2.5 11.96 2.5 12.04 4.14 9.85C6.09 7.57 8.97 6 12 6C15.03 6 17.91 7.57 19.86 9.85C21.5 12.04 21.5 11.96 19.86 14.15C17.91 16.43 15.03 18 12 18ZM12 8C9.79 8 8 9.79 8 12C8 14.21 9.79 16 12 16C14.21 16 16 14.21 16 12C16 9.79 14.21 10 12 10C13.1 10 14 10.9 14 12C14 13.1 13.1 14 12 14Z" />
      </svg>
    ),
  },
];

export default function DemoPage() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isSessionPaused, setIsSessionPaused] = useState(false);
  
  // --- TIMER CHANGES ---
  const [timeElapsed, setTimeElapsed] = useState(0); // <-- NEW STATE (starts at 0)
  const [lastActivity, setLastActivity] = useState(Date.now()); // <-- NEW STATE for inactivity detection
  // const [timeRemaining, setTimeRemaining] = useState(TOTAL_TIME_SECONDS); // <-- REMOVED
  // ---------------------
  
  const [fontSize, setFontSize] = useState<'small' | 'medium' | 'large'>(
    'medium'
  );

  // State for question interaction and status
  const [questionStates, setQuestionStates] = useState<
    Record<number, QuestionState>
  >({});

  // State for Notes Sidebar
  const [isNotesOpen, setIsNotesOpen] = useState(false);

  // State for Lab Values Sidebar
  const [isLabValuesOpen, setIsLabValuesOpen] = useState(false);
  // NEW STATE for Lab Values Search
  const [searchTerm, setSearchTerm] = useState('');

  // NEW STATE for Calculator Sidebar
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);

  // --- NEW CALCULATOR STATE ---
  const [displayValue, setDisplayValue] = useState('0');
  const [firstOperand, setFirstOperand] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [waitingForSecondOperand, setWaitingForSecondOperand] = useState(false);
  // ----------------------------

  // State for Sentence Explanation Mode (Deep Dive)
  const [isExplaining, setIsExplaining] = useState(false);
  const [hoveredSegmentKey, setHoveredSegmentKey] = useState<string | null>(
    null
  );

  // Control the Block Exit Modal visibility
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);

  // Control the transition to the Summary Page
  const [showSummary, setShowSummary] = useState(false);

  const currentQuestion = DEMO_QUESTIONS[currentQuestionIndex];
  const totalQuestions = DEMO_QUESTIONS.length;
  const currentItem = currentQuestionIndex + 1;

  // Get current state or initialize it (UPDATED for highlighting)
  const state = questionStates[currentQuestion.id] || {
    selected: null,
    ruledOut: [],
    showAnswer: false,
    isMarked: false,
    notes: '',
    highlightedRanges: [], // <-- UPDATED: Initialize with empty ranges
  };

  // Map font size state to Tailwind classes
  const stemTextSize = {
    small: 'text-base',
    medium: 'text-lg',
    large: 'text-xl',
  }[fontSize];
  const contentTextSize = {
    small: 'text-sm',
    medium: 'text-base',
    large: 'text-lg',
  }[fontSize];

  // Helper for dynamically adjusting the main content width when notes/video/lab values/calculator is open
  const mainContentWidthClass = isNotesOpen
    ? state.showAnswer
      ? 'max-w-[calc(100%-600px)]' // Notes open (300) + Video (300) = 600px
      : 'max-w-[calc(100%-300px)]' // Notes open (300) only
    : isLabValuesOpen || isCalculatorOpen // Lab Values OR Calculator open (Video is hidden by sidebars)
    ? 'max-w-[calc(100%-300px)]' // Lab Values/Calculator (300) only
    : state.showAnswer
    ? 'max-w-[calc(100%-300px)]' // Video (300) only
    : 'w-full max-w-[calc(100%-12px)]'; // None open

  // FIX: Reset Deep Dive state when navigating to a new question.
  useEffect(() => {
    // This effect runs whenever the current question changes.
    setIsExplaining(false);
    setHoveredSegmentKey(null);
  }, [currentQuestionIndex]);
  
  // NEW: Filtering logic for lab values (Memoized)
  const filteredLabValues = useMemo(() => {
    const lowerCaseSearch = searchTerm.toLowerCase().trim();
    if (!lowerCaseSearch) {
      return MOCK_LAB_VALUES; // Return full list if no search term
    }

    const newLabValues: typeof MOCK_LAB_VALUES = [];

    MOCK_LAB_VALUES.forEach(categoryData => {
      const categoryMatches = categoryData.category.toLowerCase().includes(lowerCaseSearch);
      
      // Filter the individual lab tests by name or range
      const filteredValues = categoryData.values.filter(lab =>
        lab.name.toLowerCase().includes(lowerCaseSearch) ||
        lab.normal.toLowerCase().includes(lowerCaseSearch)
      );

      if (categoryMatches) {
        // Case 1: Category title matches (e.g., 'Hematology') -> show all tests in that category
        newLabValues.push(categoryData);
      } else if (filteredValues.length > 0) {
        // Case 2: Specific tests match, but not the category title (e.g., 'Sodium') -> show category and only matching tests
        newLabValues.push({
          ...categoryData,
          values: filteredValues,
        });
      }
    });

    return newLabValues;
  }, [searchTerm]);
  
  // NEW: Handler for search input
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  // =========================================================================
  // CALCULATOR LOGIC (NEW)
  // =========================================================================

  const formatNumber = (num: number | string): string => {
    if (typeof num === 'string') return num;
    // Limit to 10 significant digits to prevent overflow and excessive precision
    const str = num.toPrecision(10);
    // Remove trailing zeros and decimal point if it becomes an integer
    return parseFloat(str).toString();
  };

  const calculate = (a: number, b: number, op: string): number | string => {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '×': return a * b;
      case '÷':
        if (b === 0) return 'Error';
        return a / b;
      default: return b;
    }
  };

const handleCalculatorButtonClick = (label: string) => {
    if (isSessionPaused || displayValue === 'Error') {
      if (label === 'AC') {
        // Allow clearing even on error
        setDisplayValue('0');
        setFirstOperand(null);
        setOperator(null);
        setWaitingForSecondOperand(false);
      }
      return;
    }

    if (!isNaN(Number(label))) {
      // ----------------- NUMBER INPUT -----------------
      if (waitingForSecondOperand) {
        setDisplayValue(label);
        setWaitingForSecondOperand(false);
      } else {
        // Prevent leading zero if display is not just '0'
        setDisplayValue(prev => (prev === '0' ? label : prev + label));
      }
    } else if (label === '.') {
      // ----------------- DECIMAL INPUT -----------------
      if (waitingForSecondOperand) {
        setDisplayValue('0.');
        setWaitingForSecondOperand(false);
      } else if (!displayValue.includes('.')) {
        setDisplayValue(prev => prev + '.');
      }
    } else if (label === 'AC') {
      // ----------------- ALL CLEAR -----------------
      setDisplayValue('0');
      setFirstOperand(null);
      setOperator(null);
      setWaitingForSecondOperand(false);
    } else if (label === '+/-') {
      // ----------------- CHANGE SIGN -----------------
      const value = parseFloat(displayValue);
      if (!isNaN(value)) {
        setDisplayValue(formatNumber(value * -1));
      }
    } else if (label === '%') {
      // ----------------- PERCENTAGE -----------------
      const value = parseFloat(displayValue);
      if (!isNaN(value)) {
        setDisplayValue(formatNumber(value / 100));
      }
    } else if (['+', '-', '×', '÷'].includes(label)) {
      // ----------------- OPERATOR INPUT -----------------
      const inputValue = parseFloat(displayValue);

      if (firstOperand === null || waitingForSecondOperand) {
        // First operation or changing operator before second operand
        setFirstOperand(inputValue);
        setOperator(label);
        setWaitingForSecondOperand(true);
      } else if (operator) {
        // Chain operation (e.g., 2+2+2)
        const result = calculate(firstOperand, inputValue, operator);
        if (result === 'Error') {
          setDisplayValue('Error');
          setFirstOperand(null);
          setOperator(null);
          setWaitingForSecondOperand(false);
        } else {
          const resultNumber = result as number;
          setDisplayValue(formatNumber(resultNumber));
          setFirstOperand(resultNumber);
          setOperator(label);
          setWaitingForSecondOperand(true);
        }
      }
    } else if (label === '=') {
      // ----------------- EQUALS -----------------
      if (firstOperand !== null && operator) {
        const inputValue = parseFloat(displayValue);
        const result = calculate(firstOperand, inputValue, operator);

        if (result === 'Error') {
          setDisplayValue('Error');
          setFirstOperand(null); // Reset
          setOperator(null);
          setWaitingForSecondOperand(false);
        } else {
          const resultNumber = result as number;
          setDisplayValue(formatNumber(resultNumber));
          setFirstOperand(null); // Clear for a fresh start
          setOperator(null);
          setWaitingForSecondOperand(true); // Next number clears display
        }
      }
    }
  };

  const calculatorButtons = [
    'AC', '+/-', '%', '÷',
    '7', '8', '9', '×',
    '4', '5', '6', '-',
    '1', '2', '3', '+',
    '0', '.', '=',
  ];
  // =========================================================================

  // =========================================================================
  // HELPER: Sentence Parsing for Deep Dive Analysis
  // (RETAINS original sentence segmentation logic)
  // =========================================================================
  const getStemSegments = (
    stem: string
  ): { text: string; explanation: string }[] => {
    // Regex to split sentences while trying to preserve decimals (e.g., 2.0) and abbreviations (e.g., Dr.)
    const improvedStem = stem.replace(
      /([.!?])(?!\s*\d)(?!\s*[a-z])(\s+)/g,
      '$1\n'
    );
    const segments = improvedStem.split('\n').filter((s) => s.trim() !== '');

    // For demonstration, we'll assign a mock explanation to each segment.
    return segments.map((text, index) => {
      const trimmedText = text.trim();
      let explanation = '';

      if (currentQuestion.id === 1) {
        // Specific explanations for question 1 (Galactosemia)
        switch (index) {
          case 0:
            explanation =
              "This is the chief complaint. Poor feeding, vomiting, and jaundice in a neonate suggest a metabolic disorder affecting the liver.";
            break;
          case 1:
            explanation =
              "Lethargy and hepatomegaly indicate systemic involvement, pointing toward an inherited metabolic disorder such as galactosemia.";
            break;
          case 2:
            explanation =
              "Lab findings: elevated total and direct bilirubin with mild transaminase elevation suggest cholestasis and hepatocellular injury.";
            break;
          case 3:
            explanation =
              "Hypoglycemia reflects impaired gluconeogenesis or liver dysfunction, a common complication of classic galactosemia.";
            break;
          case 4:
            explanation =
              "Diarrhea and worsening irritability after formula feeding (lactose-containing) directly link symptoms to galactose ingestion.";
            break;
          case 5:
            explanation =
              "The lead-in asks for the most appropriate next step in management: immediate dietary removal of galactose (lactose-free formula) is first-line therapy.";
            break;
          default:
            explanation = `Segment ${index + 1}: This sentence highlights a key clinical data point or feature of neonatal galactosemia.`;
        }
      } else {
        // Generic explanation for other questions
        explanation = `[Deep Dive Analysis]: This sentence/chunk highlights the patient's key clinical finding/data point or background information. In an AI-powered system, this text would be linked to a specific concept like 'risk factors' or 'laboratory value'.`;
      }
      
      return { text: trimmedText, explanation: explanation };
    });
  };

  const stemSegments = getStemSegments(currentQuestion.stem);

  // =========================================================================
  // SELECTION API LOGIC (NEW: Arbitrary Text Highlighting)
  // =========================================================================

  const handleTextSelection = useCallback(() => {
  if (isSessionPaused || isExplaining || state.showAnswer) return;

  const selection = window.getSelection();
  if (!selection || selection.toString().length === 0) return;

  const selectedText = selection.toString();
  const range = selection.getRangeAt(0);
  const container = document.getElementById('question-stem-container');
  
  if (!container || !container.contains(range.commonAncestorContainer)) return;

  // FIX: Get the actual text content and find the selection position
  const fullText = container.textContent || '';
  const selectedString = selection.toString();
  
  // Create a range from start of container to start of selection
  const preRange = document.createRange();
  preRange.setStart(container, 0);
  preRange.setEnd(range.startContainer, range.startOffset);
  
  // Get the text before selection to calculate actual offset
  const textBeforeSelection = preRange.toString();
  const start = textBeforeSelection.length;
  const end = start + selectedString.length;

  if (end - start < 3) return;
  
  selection.removeAllRanges();

  setQuestionStates((prevStates) => {
    const currentState = prevStates[currentQuestion.id] || {
      selected: null,
      ruledOut: [],
      showAnswer: false,
      isMarked: false,
      notes: '',
      highlightedRanges: [],
    };
    
    let newRanges = [...currentState.highlightedRanges];
    const newRange = { start, end };

    const exactMatchIndex = newRanges.findIndex(
      r => r.start === newRange.start && r.end === newRange.end
    );

    if (exactMatchIndex > -1) {
      newRanges.splice(exactMatchIndex, 1);
    } else {
      newRanges.push(newRange);
      newRanges.sort((a, b) => a.start - b.start);
    }

    return {
      ...prevStates,
      [currentQuestion.id]: {
        ...currentState,
        highlightedRanges: newRanges,
      },
    };
  });
}, [isSessionPaused, isExplaining, state.showAnswer, currentQuestion.id]);
  
  // Effect to attach mouseup listener for text selection
  useEffect(() => {
    window.addEventListener('mouseup', handleTextSelection);
    return () => window.removeEventListener('mouseup', handleTextSelection);
  }, [handleTextSelection]);


  // =========================================================================
  // TIMER & CONTROLS (UPDATED FOR TIME ELAPSED, PAUSE ON EXPLANATION)
  // =========================================================================
  
  // 3.1 & 3.2: Timer logic (Start at 0, progress to infinity, pause on explanation)
  useEffect(() => {
    // Timer runs only if session is NOT paused, summary is NOT shown, AND answer is NOT shown
    if (!isSessionPaused && !showSummary && !state.showAnswer) {
      const timerId = setInterval(() => {
        setTimeElapsed((prevTime) => prevTime + 1); // <-- INCREMENT TIME ELAPSED
      }, 1000);
      return () => clearInterval(timerId);
    }
  }, [isSessionPaused, showSummary, state.showAnswer]); // <-- Added state.showAnswer dependency

  const formatTime = (elapsedSeconds: number) => { // <-- Changed to elapsedSeconds
    const hours = Math.floor(elapsedSeconds / 3600);
    const minutes = Math.floor((elapsedSeconds % 3600) / 60);
    const seconds = elapsedSeconds % 60;
    const pad = (num: number) => num.toString().padStart(2, '0');
    if (hours > 0) return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    return `${pad(minutes)}:${pad(seconds)}`;
  };
  
  // 3.3: Inactivity Timer Logic
  // Handler to update activity time on interaction (used in global listeners)
  const handleUserActivity = useCallback(() => {
    // Only update activity if we are not manually paused, and not in the exit modal.
    if (!isSessionPaused || isExitModalOpen) {
      setLastActivity(Date.now());
    }
  }, [isSessionPaused, isExitModalOpen]);
  
  // Effect to attach global activity listeners
  useEffect(() => {
    window.addEventListener('mousemove', handleUserActivity);
    window.addEventListener('keydown', handleUserActivity);
    window.addEventListener('click', handleUserActivity);

    // Clean up
    return () => {
      window.removeEventListener('mousemove', handleUserActivity);
      window.addEventListener('keydown', handleUserActivity);
      window.addEventListener('click', handleUserActivity);
    };
  }, [handleUserActivity]);

  // Effect to check for inactivity pause
  useEffect(() => {
    const checkInactivity = () => {
      // 4 minutes (4 * 60 * 1000 milliseconds)
      const INACTIVITY_THRESHOLD = 4 * 60 * 1000;
      const now = Date.now();
      
      // Pause if active (not paused, not showing summary, not in modal) AND idle for > threshold
      if (!isSessionPaused && !showSummary && !isExitModalOpen && (now - lastActivity > INACTIVITY_THRESHOLD)) {
        console.log('Inactivity detected. Pausing session.');
        setIsSessionPaused(true);
      }
    };

    const inactivityInterval = setInterval(checkInactivity, 15000); // Check every 15 seconds

    return () => clearInterval(inactivityInterval);
  }, [isSessionPaused, lastActivity, showSummary, isExitModalOpen]);
  // --------------------------------------------------------------------------

  const handlePauseToggle = () => {
    setIsSessionPaused((prev) => !prev);
  };
  const handleMarkToggle = () => {
    setQuestionStates((prevStates) => ({
      ...prevStates,
      [currentQuestion.id]: { ...state, isMarked: !state.isMarked },
    }));
  };

  const handleNotesToggle = () => {
    setIsNotesOpen((prev) => !prev);
    // Ensure Notes and other sidebars don't overlap awkwardly
    if (isLabValuesOpen) setIsLabValuesOpen(false);
    if (isCalculatorOpen) setIsCalculatorOpen(false);
  };

  // HANDLER FOR LAB VALUES
  const handleLabValuesToggle = () => {
    setIsLabValuesOpen((prev) => !prev);
    // Ensure Lab Values and other sidebars don't overlap awkwardly
    if (isNotesOpen) setIsNotesOpen(false);
    if (isCalculatorOpen) setIsCalculatorOpen(false);
  };

  // HANDLER FOR CALCULATOR
  const handleCalculatorClick = () => {
    setIsCalculatorOpen((prev) => !prev);
    // Ensure Calculator and other sidebars don't overlap awkwardly
    if (isNotesOpen) setIsNotesOpen(false);
    if (isLabValuesOpen) setIsLabValuesOpen(false);
  };

  const handleNoteChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newNote = e.target.value;
    setQuestionStates((prevStates) => ({
      ...prevStates,
      [currentQuestion.id]: { ...state, notes: newNote },
    }));
  };
  // ------------------------------------------------------------------

  // Toggle Deep Dive Explanation Mode
  const handleToggleExplaining = () => {
    // Logic: Only allow explaining mode if the answer is shown (state.showAnswer is true)
    if (state.showAnswer) {
      setIsExplaining((prev) => !prev);
      setHoveredSegmentKey(null); // Reset hover
    } else {
      // This should be disabled in the UI, but a fallback alert is fine for demonstration
      console.log('Deep Dive requires showing the answer first.');
    }
  };

  // =========================================================================
  // BLOCK EXIT LOGIC
  // =========================================================================

  // Helper to check if any questions are unanswered or unmarked
  const hasUnansweredOrUnmarked = () => {
    let answeredCount = 0;
    let markedCount = 0;

    DEMO_QUESTIONS.forEach((q) => {
      const qState = questionStates[q.id];
      if (qState && qState.selected !== null) {
        answeredCount++;
      }
      if (qState && qState.isMarked) {
        markedCount++;
      }
    });

    const totalItems = DEMO_QUESTIONS.length;

    // Unanswered is total - answered
    const unanswered = totalItems - answeredCount;

    // Unmarked is total - marked
    const unmarked = totalItems - markedCount;

    return {
      unanswered: unanswered,
      unmarked: unmarked,
    };
  };

  const handleExitClick = () => {
    setIsExitModalOpen(true);
    setIsSessionPaused(true); // Pause the timer when the modal appears
  };

  const handleRemainInBlock = () => {
    setIsExitModalOpen(false);
    setIsSessionPaused(false); // Resume the timer
  };

  const handleConfirmEndBlock = () => {
    setIsExitModalOpen(false);
    setShowSummary(true); // Transition to the Summary view
  };

  // This is the function that prepares the final summary data
  const calculateFinalSummary = () => {
    const totalItems = DEMO_QUESTIONS.length;
    let answeredCount = 0;
    let correctCount = 0;

    DEMO_QUESTIONS.forEach((q) => {
      const qState = questionStates[q.id];
      if (qState && qState.selected !== null) {
        answeredCount++;
        if (qState.selected === q.answer) {
          correctCount++;
        }
      }
    });

    return {
      totalItems,
      answeredCount,
      unansweredCount: totalItems - answeredCount,
      correctCount,
      percentageCorrect:
        totalItems > 0 ? ((correctCount / totalItems) * 100).toFixed(0) : '0',
    };
  };

  // =========================================================================
  // OPTION INTERACTION
  // =========================================================================
  const handleOptionChange = (option: string) => {
    if (state.showAnswer) return;
    setQuestionStates((prevStates) => {
      const currentState = prevStates[currentQuestion.id] || {
        selected: null,
        ruledOut: [],
        showAnswer: false,
        isMarked: false,
        notes: '',
        highlightedRanges: state.highlightedRanges,
      };
      let newSelected = currentState.selected === option ? null : option;
      let newRuledOut = currentState.ruledOut;
      if (newSelected === option) {
        newRuledOut = currentState.ruledOut.filter((o) => o !== option);
      }
      return {
        ...prevStates,
        [currentQuestion.id]: {
          ...currentState,
          selected: newSelected,
          ruledOut: newRuledOut,
          showAnswer: false,
        },
      };
    });
  };

  const handleRuleOutClick = (option: string) => {
    if (state.showAnswer) return;
    setQuestionStates((prevStates) => {
      const currentState = prevStates[currentQuestion.id] || {
        selected: null,
        ruledOut: [],
        showAnswer: false,
        isMarked: false,
        notes: '',
        highlightedRanges: state.highlightedRanges,
      };
      let newRuledOut = [...currentState.ruledOut];
      let newSelected = currentState.selected;
      if (newRuledOut.includes(option)) {
        newRuledOut = newRuledOut.filter((o) => o !== option);
      } else {
        newRuledOut.push(option);
        if (newSelected === option) {
          newSelected = null;
        }
      }
      return {
        ...prevStates,
        [currentQuestion.id]: {
          ...currentState,
          selected: newSelected,
          ruledOut: newRuledOut,
        },
      };
    });
  };

  const handleShowAnswer = () => {
    setQuestionStates((prevStates) => ({
      ...prevStates,
      [currentQuestion.id]: { ...state, showAnswer: true },
    }));
    // When showing the answer, automatically turn off the deep dive mode if it was on
    setIsExplaining(false);
  };

  const handleNext = () => {
    if (currentItem < totalQuestions) {
      setCurrentQuestionIndex((prev) => prev + 1);
      // Resetting isExplaining is now handled by the useEffect hook
    }
  };

  const handlePrevious = () => {
    if (currentItem > 1) {
      setCurrentQuestionIndex((prev) => prev - 1);
      // Resetting isExplaining is now handled by the useEffect hook
    }
  };

  const isLastQuestion = currentItem === totalQuestions;

  // Color Variables adjusted
  const PRIMARY_BAR_COLOR = 'bg-[#183a66]';
  const ACCENT_BORDER = 'border-[#4b6a9e]';
  const ARROW_COLOR = 'text-white';
  const SHOW_ANSWER_BUTTON_COLOR = 'bg-[#4b6a9e] hover:bg-[#3d5a86] text-white';
  const ACCENT_COLOR = 'bg-amber-700 hover:bg-amber-600';
  const LOGO_COLOR = 'text-[#ffffff]';
  
  // NEW COLOR VARIABLES FOR THEMED SIDEBARS
  const TOOL_HEADER_BG = 'bg-[#4b6a9e]'; // Medium Blue
  const TOOL_BORDER = 'border-[#4b6a9e]';
  const TOOL_TEXT_COLOR = 'text-white';
  const NOTES_BG = 'bg-amber-50'; // Light Amber (Dim Amber)
  const NOTES_HEADER_BG = 'bg-amber-200'; // Medium Amber
  const NOTES_BORDER = 'border-amber-300';
  const NOTES_TEXT = 'text-amber-900';
  const NOTES_FOCUS = 'focus:ring-amber-500 focus:border-amber-500';
  // ------------------------------------

  // --- Font Size Button Helper ---
  const FontSizeButton = ({
    size,
    label,
    current,
    onClick,
    disabled,
  }: {
    size: 'small' | 'medium' | 'large';
    label: string;
    current: string;
    onClick: (size: 'small' | 'medium' | 'large') => void;
    disabled: boolean;
  }) => {
    const sizeMap = {
      small: 'text-base',
      medium: 'text-xl',
      large: 'text-3xl',
    };
    const isCurrent = current === size;

    return (
      <button
        className={`px-1 h-full w-7 flex items-center justify-center font-bold transition-colors 
                ${sizeMap[size]}
                ${
                  isCurrent
                    ? 'bg-white text-stone-900'
                    : 'bg-gray-700 text-white hover:bg-gray-600'
                }`}
        onClick={() => onClick(size)}
        disabled={disabled}
      >
        {label}
      </button>
    );
  };
  // ------------------------------------

  // Component to render interactive text segments (Deep Dive) AND apply highlight ranges (Arbitrary Selection)
  const StemRenderer = ({
    segments,
    highlightedRanges, // <-- Highlight Ranges for arbitrary selection
  }: {
    segments: { text: string; explanation: string }[];
    highlightedRanges: { start: number; end: number }[];
  }) => {
    const isEnabled = isExplaining;
    const isDisabled = isSessionPaused;
    
    // Highlighting is enabled ONLY when not in deep dive, not paused, and answer not shown
    const isHighlightEnabled = !isEnabled && !isDisabled && !state.showAnswer; 
    
    // Strong highlight color as requested
    const highlightClass = 'bg-amber-300 rounded-sm'; 
    
    const segmentElements: React.ReactNode[] = [];
    let currentGlobalOffset = 0; // Tracks the starting character position of the current segment globally

    segments.forEach((segment, segmentIndex) => {
      const segmentText = segment.text;
      const segmentLength = segmentText.length;
      const segmentEndOffset = currentGlobalOffset + segmentLength;
      const key = `segment-${segmentIndex}`;
      const isHovered = isEnabled && hoveredSegmentKey === key;
      const displayExplanation = segment.explanation;

      // Inner rendering logic for the segment, applying highlights if they fall within this segment
      const segmentParts: React.ReactNode[] = [];
      let lastRenderedOffset = 0; // Tracks the character index within the current segment

      // Find all ranges that overlap with the current segment
      const overlappingRanges = highlightedRanges.filter(
        // Range must start before segment ends AND end after segment starts
        range => range.start < segmentEndOffset && range.end > currentGlobalOffset
      );
      
      // Ensure ranges are processed in order
      const sortedRanges = overlappingRanges.sort((a, b) => a.start - b.start);

      sortedRanges.forEach((range, index) => {
        // 1. Calculate boundaries relative to the segment text
        const highlightStart = Math.max(range.start, currentGlobalOffset);
        const highlightEnd = Math.min(range.end, segmentEndOffset);
        
        // Convert global offsets back to segment indices
        const segmentHighlightStart = highlightStart - currentGlobalOffset;
        const segmentHighlightEnd = highlightEnd - currentGlobalOffset;

        // 2. Add text before the highlight (Normal text). 
        // We check against lastRenderedOffset to handle overlaps correctly.
        if (segmentHighlightStart > lastRenderedOffset) {
          segmentParts.push(
            <span key={`${key}-n-${index}`}>
              {segmentText.substring(lastRenderedOffset, segmentHighlightStart)}
            </span>
          );
        }

        // 3. Add the highlighted portion. Use Math.max to prevent issues if ranges overlap or touch.
        if (segmentHighlightStart < segmentHighlightEnd) {
          // This is the actual highlighted span
          segmentParts.push(
            <span key={`${key}-h-${index}`} className={highlightClass}>
              {segmentText.substring(segmentHighlightStart, segmentHighlightEnd)}
            </span>
          );
          // Update the point from which the next text segment or highlight should start
          lastRenderedOffset = segmentHighlightEnd;
        }
      });
      
      // 4. Add any remaining text after the last highlight
      if (lastRenderedOffset < segmentLength) {
        segmentParts.push(
          <span key={`${key}-n-end`}>
            {segmentText.substring(lastRenderedOffset)}
          </span>
        );
      }

      // Wrap the segment parts in the interactive Deep Dive span
      segmentElements.push(
        <span
          key={key}
          className={`relative inline-block leading-normal transition-all duration-100 whitespace-pre-wrap
            ${
              isEnabled
                ? // Deep Dive Mode Styling (Blue)
                  `cursor-pointer ${
                    isHovered
                      ? 'bg-indigo-100 text-indigo-900 font-semibold rounded px-0.5'
                      : 'hover:bg-indigo-50/70'
                  }`
                : 'cursor-text' // Default cursor for arbitrary selection
            }`
          }
          onMouseEnter={() =>
            !isDisabled && isEnabled && setHoveredSegmentKey(key)
          }
          onMouseLeave={() =>
            !isDisabled && isEnabled && setHoveredSegmentKey(null)
          }
          onClick={
            isEnabled
              ? () => console.log('Deep Dive Segment Clicked (no action)') 
              : undefined 
          }
        >
          {/* Renders the text chunk with or without highlights */}
          {segmentParts} 
          {isHovered && isEnabled && (
            <div
              className={`absolute left-0 top-full mt-2 w-96 p-3 bg-indigo-700 text-white rounded-lg shadow-2xl z-50 text-sm whitespace-normal`}
            >
              <strong className="block mb-1 text-amber-300">
                Deep Dive Analysis (STEM Segment {segmentIndex + 1}):
              </strong>
              {displayExplanation}
            </div>
          )}
        </span>
      );

      // Update the global offset for the next segment
      currentGlobalOffset = segmentEndOffset;
    });

    return (
      // IMPORTANT: ID needed for the Selection API handler (handleTextSelection)
      <p
        id="question-stem-container" 
        className={`${stemTextSize} text-gray-800 mb-4 font-medium leading-normal whitespace-pre-wrap`}
      >
        {/* Render the full sequence of segment elements */}
        {segmentElements}
      </p>
    );
  };

// Component to render interactive OPTIONS
  const InteractiveOption = ({
    option,
    index,
    isCorrect,
    isSelected,
    isRuledOut,
  }: {
    option: string;
    index: number;
    isCorrect: boolean;
    isSelected: boolean;
    isRuledOut: boolean;
  }) => {
    // isEnabled strictly relies on isExplaining state
    const isEnabled = isExplaining;
    const isDisabled = isSessionPaused;

    const key = `option-${index}`;
    const isHovered = isEnabled && hoveredSegmentKey === key;

    // Mock explanation for options
    const displayExplanation = isCorrect
      ? `[Deep Dive Analysis]: This is the correct answer. The key concept is: ${
          currentQuestion.explanation.split('.')[0]
        }.`
      : `[Deep Dive Analysis]: This is an incorrect or distracter option. It may relate to conditions that cause (e.g., low-output HF, different type of renal failure, etc.) but is ruled out by the specifics of the case (e.g., wide pulse pressure, monoclonal spike, etc.).`;

    // Base classes for the option text
    const baseClasses = `${contentTextSize} p-0.5 transition-all flex-grow`;
    const ruleOutClasses = isRuledOut
      ? 'line-through text-gray-500 italic'
      : 'text-gray-800';
    const correctClasses = isCorrect ? 'font-bold text-green-700' : '';

    // Interactive styling
    const interactiveClasses = isEnabled
      ? `cursor-pointer relative ${
          isHovered
            ? 'bg-indigo-100 text-indigo-900 font-semibold rounded px-0.5'
            : 'hover:bg-indigo-50/70'
        }`
      : 'cursor-default';

    return (
      <span
        className={`${baseClasses} ${ruleOutClasses} ${correctClasses} ${interactiveClasses}`}
        onMouseEnter={() =>
          !isDisabled && isEnabled && setHoveredSegmentKey(key)
        }
        onMouseLeave={() =>
          !isDisabled && isEnabled && setHoveredSegmentKey(null)
        }
        onClick={(e) => {
          e.stopPropagation();
          handleRuleOutClick(option);
        }} // Retain rule-out click functionality
      >
        {option}
        {isHovered && isEnabled && (
          <div
            className={`absolute left-0 top-full mt-2 w-96 p-3 bg-indigo-700 text-white rounded-lg shadow-2xl z-50 text-sm whitespace-normal`}
          >
            <strong className="block mb-1 text-amber-300">
              Deep Dive Analysis (OPTION):
            </strong>
            {displayExplanation}
          </div>
        )}
      </span>
    );
  };

  // If the summary page is showing, render it instead of the test interface
  if (showSummary) {
    return <SummaryPage summaryData={calculateFinalSummary()} />;
  }

  return (
    // Global activity listeners are attached to the window via useEffect in Message 2
    <div className="flex flex-col min-h-screen bg-white">
      {/* 1. Header/Toolbar */}
      <header
        className={`fixed top-0 left-0 right-0 ${PRIMARY_BAR_COLOR} text-white shadow-lg z-30 h-16`}
      >
        <div className="max-w-full mx-auto flex justify-between items-center h-full px-4 sm:px-6 lg:px-8">
          {/* LEFT: Logo, Question Status and Mark */}
          <div className="flex items-center space-x-4 h-full">
            <div className={`text-xl font-bold ${LOGO_COLOR}`}>ZESAB</div>

            <div
              className={`p-1.5 border ${ACCENT_BORDER} rounded-md text-sm font-semibold`}
            >
              Item: {currentItem} of {totalQuestions}
            </div>

            <button
              className={`flex items-center transition-colors text-sm font-medium p-1 rounded 
              ${
                state.isMarked
                  ? 'text-yellow-400 bg-stone-800'
                  : 'text-white hover:text-amber-300'
              }`}
              onClick={handleMarkToggle}
              disabled={isSessionPaused}
            >
              <svg
                className={`w-5 h-5 mr-1 fill-current ${
                  state.isMarked ? 'text-yellow-400' : 'text-white'
                }`}
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M14.4 6L14 4H5V21H7V14H12.6L13 16H20V6H14.4Z" />
              </svg>
              {state.isMarked ? 'Marked' : 'Mark'}
            </button>
          </div>

          {/* CENTER: Navigation Arrows */}
          <div className="flex flex-col items-center justify-center space-y-0.5">
            <div className="flex space-x-12 items-center">
              <button
                className={`text-3xl font-bold ${ARROW_COLOR} ${
                  currentItem === 1 || isSessionPaused
                    ? 'opacity-30 cursor-not-allowed'
                    : 'hover:text-amber-300'
                }`}
                onClick={handlePrevious}
                disabled={currentItem === 1 || isSessionPaused}
              >
                &lsaquo;
              </button>
              <button
                className={`text-3xl font-bold ${ARROW_COLOR} ${
                  isLastQuestion || isSessionPaused
                    ? 'opacity-30 cursor-not-allowed'
                    : 'hover:text-amber-300'
                }`}
                onClick={handleNext}
                disabled={isLastQuestion || isSessionPaused}
              >
                &rsaquo;
              </button>
            </div>
            <div className="flex space-x-[3px] text-xs font-light mt-0.5">
              <span
                className={`w-14 text-center ${
                  currentItem === 1 ? 'text-transparent' : ''
                }`}
              >
                Previous
              </span>
              <span
                className={`w-14 text-center ${
                  isLastQuestion ? 'text-transparent' : ''
                }`}
              >
                Next
              </span>
            </div>
          </div>

          {/* RIGHT: Tools and Zoom */}
          <div className="flex space-x-4 h-full items-center">
            {TOOL_BUTTONS.map((tool) => (
              <button
                key={tool.label}
                className={`flex flex-col items-center justify-center p-1 text-xs transition-colors ${
                  // Logic to theme active tool buttons
                  tool.label === 'Notes' && isNotesOpen
                    ? 'bg-stone-800 text-amber-300' // Amber for Notes
                    : (tool.label === 'Lab Values' || tool.label === 'Calculator') && (isLabValuesOpen || isCalculatorOpen)
                    ? 'bg-stone-800 text-cyan-300' // Cyan/light-blue for data/calc tools
                    : 'hover:bg-stone-800'
                }`}
                onClick={
                  tool.label === 'Calculator'
                    ? handleCalculatorClick
                    : tool.label === 'Notes'
                    ? handleNotesToggle
                    : tool.label === 'Lab Values'
                    ? handleLabValuesToggle
                    : undefined // Placeholder for other tool actions
                }
                disabled={isSessionPaused}
              >
                <div className="w-6 h-6">{tool.svg || tool.icon}</div>
                <span className="mt-1 text-xs">{tool.label}</span>
              </button>
            ))}

            {/* Text Size buttons (A A A box) */}
            <div className="flex items-center space-x-0 border-l border-stone-800 pl-4 h-8">
              <div className="flex border border-white rounded-l-sm overflow-hidden h-8">
                <FontSizeButton
                  size="small"
                  label="A"
                  current={fontSize}
                  onClick={setFontSize}
                  disabled={isSessionPaused}
                />
                <FontSizeButton
                  size="medium"
                  label="A"
                  current={fontSize}
                  onClick={setFontSize}
                  disabled={isSessionPaused}
                />
                <FontSizeButton
                  size="large"
                  label="A"
                  current={fontSize}
                  onClick={setFontSize}
                  disabled={isSessionPaused}
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex flex-grow w-full pt-16 pb-12 relative">
        {/* Pause Overlay (Only for manual pause, not the exit modal pause) */}
        {isSessionPaused && !isExitModalOpen && (
  <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg shadow-2xl text-stone-900 text-center">
              <h2 className="text-2xl font-bold mb-2">Session Paused</h2>
              <p className="mb-4">
                Your timer has stopped. Click **Resume Session** to continue.
              </p>
            </div>
          </div>
        )}

        {/* Block Exit Warning Modal */}
        {isExitModalOpen && (
  <div className="fixed inset-0 bg-black bg-opacity-70 z-[60] flex items-center justify-center">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg overflow-hidden">
              {/* Header based on status */}
              <div
                className={`p-4 font-bold text-lg text-white ${
                  hasUnansweredOrUnmarked().unanswered > 0
                    ? 'bg-red-700'
                    : 'bg-blue-700'
                }`}
              >
                {hasUnansweredOrUnmarked().unanswered > 0 &&
                  'Warning - This block is incomplete!'}
                {hasUnansweredOrUnmarked().unanswered === 0 &&
                  hasUnansweredOrUnmarked().unmarked > 0 &&
                  'Warning - Some items are marked!'}
                {hasUnansweredOrUnmarked().unanswered === 0 &&
                  hasUnansweredOrUnmarked().unmarked === 0 &&
                  'Confirm End Block'}
              </div>

              <div className="p-8 text-stone-800">
                {/* Specific Warning Message */}
                {hasUnansweredOrUnmarked().unanswered > 0 && (
                  <div className="mb-4 text-center">
                    <p className="text-xl font-bold text-red-700">
                      Number of unanswered items in this block:{' '}
                      {hasUnansweredOrUnmarked().unanswered}
                    </p>
                    <p className="text-lg mt-2">
                      If you end this block you will not be able to return.
                    </p>
                  </div>
                )}
                {hasUnansweredOrUnmarked().unanswered === 0 &&
                  hasUnansweredOrUnmarked().unmarked > 0 && (
                    <div className="mb-4 text-center">
                      <p className="text-xl font-bold text-amber-700">
                        Warning: {hasUnansweredOrUnmarked().unmarked} item(s)
                        are not **Marked**.
                      </p>
                      <p className="text-lg mt-2">
                        Do you still want to end this block?
                      </p>
                    </div>
                  )}
                {hasUnansweredOrUnmarked().unanswered === 0 &&
                  hasUnansweredOrUnmarked().unmarked === 0 && (
                    <div className="mb-4 text-center">
                      <p className="text-xl font-bold text-stone-800">
                        Do you want to end this block?
                      </p>
                      <p className="text-lg mt-2">
                        You have answered all items.
                      </p>
                    </div>
                  )}

                <div className="flex justify-center space-x-8 mt-6">
                  <button
                    onClick={handleConfirmEndBlock}
                    className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-md shadow-lg transition-colors"
                  >
                    End Block
                  </button>
                  <button
                    onClick={handleRemainInBlock}
                    className="px-8 py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-md shadow-lg transition-colors"
                  >
                    Remain in Block
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. Sidebar Navigation */}
        <div
          className={`fixed left-0 top-16 bottom-12 w-12 ${PRIMARY_BAR_COLOR} text-white p-1 flex-shrink-0 overflow-y-auto border-r border-stone-800 z-20`}
        >
          <ul className="space-y-0">
            {DEMO_QUESTIONS.map((q, index) => {
              const qState = questionStates[q.id] || {
                selected: null,
                ruledOut: [],
                showAnswer: false,
                isMarked: false,
                notes: '',
                highlightedRanges: [],
              };
              return (
                <li
                  key={q.id}
                  className="border-t border-white/50 first:border-t-0"
                >
                  <button
                    className={`w-full flex items-center justify-between px-1 py-0.5 text-xs rounded-none transition-colors 
                                ${
                                  index === currentQuestionIndex
                                    ? 'bg-amber-700 text-white font-bold'
                                    : 'hover:bg-amber-700/50 text-stone-300'
                                }`}
                    onClick={() => {
                      setCurrentQuestionIndex(index);
                    }}
                    disabled={isSessionPaused}
                  >
                    <span className="flex-grow text-left">{q.id}</span>
                    {(qState.isMarked || qState.notes) && (
                      <span className="flex items-center">
                        {qState.isMarked && (
                          <svg
                            className="w-3 h-3 ml-1 fill-current text-yellow-400 flex-shrink-0"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M9 16.17L4.83 12L3.41 13.41L9 19L21 7L19.59 5.59L9 16.17Z"
                              fill="currentColor"
                            />
                          </svg>
                        )}
                        {qState.notes && (
                          <span className="ml-1 text-[8px]">📝</span>
                        )}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="border-t border-white/50 mt-0.5"></div>
        </div>

        {/* 3. Question Area (Content Area) */}
        <div
          className={`flex-grow ml-12 p-6 pr-4 overflow-y-auto bg-white flex justify-start ${
            isSessionPaused ? 'pointer-events-none opacity-50' : ''
          }`}
        >
          <div className={`w-full ${mainContentWidthClass} flex flex-col`}>
            <div className="flex-grow w-full">
              {/* Deep Dive Toggle and Question Stem */}
              <div className="flex items-start justify-between mb-4">
                {/* Interactive Question Stem (REPLACED WITH StemRenderer) */}
                <div className="flex-grow">
                  <StemRenderer 
                    segments={stemSegments} 
                    highlightedRanges={state.highlightedRanges} // <-- PASS HIGHLIGHT RANGES
                  />
                </div>

                {/* Toggle Button for Deep Dive Mode */}
                <button
                  onClick={handleToggleExplaining}
                  className={`flex items-center justify-center h-8 w-8 ml-4 flex-shrink-0 rounded transition-colors shadow-md ${
                    // Deep Dive button is enabled only when the answer is shown
                    state.showAnswer
                      ? isExplaining
                        ? 'bg-indigo-700 text-white hover:bg-indigo-600'
                        : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
                      : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                  }`}
                  disabled={isSessionPaused || !state.showAnswer}
                  title={
                    !state.showAnswer
                      ? "Click 'Show Answer' first to enable Deep Dive"
                      : isExplaining
                      ? 'Exit Deep Dive Mode (Shift+D)'
                      : 'Activate Deep Dive Mode (Shift+D)'
                  }
                >
                  {isExplaining ? '✖' : '🧠'}
                </button>
              </div>

              {/* Options Box Container */}
              <div className="border border-gray-300 p-4 rounded-md shadow-sm bg-white">
                <div className="space-y-1">
                  {currentQuestion.options.map((option, index) => {
                    const isSelected = state.selected === option;
                    const isRuledOut = state.ruledOut.includes(option);
                    const isCorrect =
                      state.showAnswer && option === currentQuestion.answer;
                    const isIncorrectSelected =
                      state.showAnswer && isSelected && !isCorrect;

                    return (
                      <div
                        key={index}
                        className={`flex items-start p-1 cursor-pointer transition-colors 
                                            ${
                                              isSelected && !state.showAnswer
                                                ? 'bg-gray-100 rounded-sm'
                                                : isRuledOut
                                                ? 'bg-gray-50 rounded-sm'
                                                : 'hover:bg-gray-100 rounded-sm'
                                            }`}
                      >
                        {/* Circle Button (Primary Selection) */}
                        <button
                          onClick={() => handleOptionChange(option)}
                          disabled={state.showAnswer || isSessionPaused}
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold mr-3 mt-0.5 flex-shrink-0 transition-colors ${
                            isCorrect
                              ? 'bg-green-600 text-white'
                              : isIncorrectSelected
                              ? 'bg-red-600 text-white'
                              : isSelected
                              ? 'bg-amber-700 text-white'
                              : 'bg-gray-200 text-gray-800'
                          }`}
                        >
                          {String.fromCharCode(65 + index)}
                        </button>

                        {/* Option Text (Rule Out/Rule In) */}
                        <InteractiveOption
                          option={option}
                          index={index}
                          isCorrect={isCorrect}
                          isSelected={isSelected}
                          isRuledOut={isRuledOut}
                        />
                      </div>
                    );
                  })}
                </div>
{/* Show Answer Button */}
                <div className="pt-6">
                  <button
                    className={`px-4 py-1 rounded-md text-sm font-semibold transition-colors shadow ${SHOW_ANSWER_BUTTON_COLOR}`}
                    onClick={handleShowAnswer}
                    disabled={state.showAnswer || isSessionPaused}
                  >
                    Show Answer
                  </button>
                </div>
              </div>

              {/* 4. Explanation Area (UPDATED STYLING) */}
              {state.showAnswer && (
                <div className="mt-8 p-6 bg-gray-50 border border-gray-300 rounded-md shadow-sm">
                  <h3 className="text-xl font-bold text-gray-800 mb-3 border-b pb-2 border-gray-200">
                    Explanation
                  </h3>
                  <p
                    className={`${contentTextSize} text-gray-700 leading-relaxed whitespace-pre-line mb-3`}
                  >
                    <span className="font-bold">
                      Correct Answer: {currentQuestion.answer}
                    </span>
                  </p>

                  {/* Standard Explanation Text - NO INTERACTIVITY HERE */}
                  <p
                    className={`${contentTextSize} text-gray-700 leading-relaxed whitespace-pre-line`}
                  >
                    {currentQuestion.explanation}
                  </p>

                  {/* Image Tags - Using the Image Retrieval Placeholder */}
                  {currentQuestion.id === 3 && (
                    <div className="mt-4">
                      <p className="text-sm text-gray-600 mb-2 font-semibold">
                        Wolff-Parkinson-White (WPW) Syndrome ECG and Conduction
                        Diagram:
                      </p>
                      


[Image of Wolff-Parkinson-White ECG and accessory pathway]


                    </div>
                  )}
                  {currentQuestion.id === 9 && (
                    <div className="mt-4">
                      <p className="text-sm text-gray-600 mb-2 font-semibold">
                        Rapidly Progressive Glomerulonephritis (RPGN)
                        Histopathology:
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Proceed Button */}
            <div className="mt-8 pt-4 flex justify-start">
              <button
                className={`px-6 py-2 rounded-lg text-base font-semibold transition-colors shadow-md
                            ${
                              currentItem < totalQuestions
                                ? `${ACCENT_COLOR} text-white`
                                : 'bg-stone-500 text-white cursor-not-allowed'
                            }`}
                onClick={handleNext}
                disabled={currentItem === totalQuestions || isSessionPaused}
              >
                {isLastQuestion ? 'End Block' : 'Proceed to Next Item'}
              </button>
            </div>
          </div>
        </div>

        {/* 6. Lab Values Sidebar */}
        <div
          className={`fixed right-0 top-16 bottom-12 w-[300px] bg-white border-l ${TOOL_BORDER} z-10 transition-transform duration-300 transform
                       ${
                         isLabValuesOpen
                           ? 'translate-x-0'
                           : 'translate-x-[300px]'
                       }
                       flex flex-col`}
        >
          {/* Header and Close Button */}
          <div className={`p-4 flex-shrink-0 ${TOOL_HEADER_BG} border-b ${TOOL_BORDER}`}>
            <h3 className={`text-lg font-bold ${TOOL_TEXT_COLOR} mb-2 flex justify-between items-center`}>
              🧪 USMLE Lab Values
              <button
                onClick={handleLabValuesToggle}
                className="text-xl text-red-300 hover:text-red-100"
              >
                &times;
              </button>
            </h3>

            {/* Search Input - Adjusted for theme colors */}
            <input
              type="text"
              placeholder="Search test name or range..."
              value={searchTerm}
              onChange={handleSearchChange}
              className={`w-full p-2 text-sm border border-gray-300 rounded-md focus:ring-[#183a66] focus:border-[#183a66] text-gray-900`}
              disabled={isSessionPaused}
            />
          </div>

          {/* Scrollable Content Area */}
          <div className="flex-grow overflow-y-auto p-4 space-y-4">
            {filteredLabValues.length > 0 ? (
              filteredLabValues.map((categoryData) => (
                <div
                  key={categoryData.category}
                  className="bg-gray-50 p-3 rounded-lg shadow-sm border border-gray-300"
                >
                  <h4 className="text-sm font-bold text-gray-700 mb-2 border-b border-gray-200 pb-1">
                    {categoryData.category}
                  </h4>
                  <table className="min-w-full">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-2 py-1 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/2">
                          Test
                        </th>
                        <th className="px-2 py-1 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/2">
                          Normal Range
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {categoryData.values.map((lab) => (
                        <tr key={lab.name} className="hover:bg-gray-50">
                          <td className="px-2 py-1 whitespace-normal text-xs font-medium text-gray-900">
                            {lab.name}
                          </td>
                          <td className="px-2 py-1 whitespace-normal text-xs text-gray-700">
                            {lab.normal}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 italic text-center pt-8">
                No lab values match "{searchTerm}".
              </p>
            )}
            <p className="text-xs text-gray-500 italic pt-2 text-center">
              Note: Lab values based on NBME reference intervals.
            </p>
          </div>
        </div>

        {/* 7. Calculator Sidebar (Functional) */}
        <div
          className={`fixed right-0 top-16 bottom-12 w-[300px] bg-white border-l ${TOOL_BORDER} z-10 transition-transform duration-300 transform
                       ${
                         isCalculatorOpen
                           ? 'translate-x-0'
                           : 'translate-x-[300px]'
                       }
                       flex flex-col`}
        >
          {/* Header and Close Button */}
          <div className={`p-4 flex-shrink-0 ${TOOL_HEADER_BG} border-b ${TOOL_BORDER}`}>
            <h3 className={`text-lg font-bold ${TOOL_TEXT_COLOR} flex justify-between items-center`}>
              🧮 Calculator
              <button
                onClick={handleCalculatorClick}
                className="text-xl text-red-300 hover:text-red-100"
                disabled={isSessionPaused}
              >
                &times;
              </button>
            </h3>
          </div>

          {/* Calculator Content Area (Functional UI) */}
          <div className="flex-grow p-4">
            <div className="bg-white border border-gray-300 rounded-lg shadow-xl overflow-hidden p-2">
              <input
                type="text"
                placeholder="0"
                value={displayValue}
                className={`w-full text-right text-3xl font-mono p-2 mb-2 bg-gray-100 border-b-2 ${
                  displayValue === 'Error'
                    ? 'border-red-500 text-red-700'
                    : 'border-gray-300 text-gray-900'
                }`}
                readOnly
              />
              <div className="grid grid-cols-4 gap-2">
                {calculatorButtons.map((label) => {
                  const isFunction = ['AC', '+/-', '%'].includes(label);
                  const isOperator = ['÷', '×', '-', '+'].includes(label);
                  const isEquals = label === '=';
                  const isZero = label === '0';

                  return (
                    <button
                      key={label}
                      onClick={() => handleCalculatorButtonClick(label)}
                      disabled={isSessionPaused}
                      className={`p-3 text-lg font-semibold rounded transition-colors 
                                   ${
                                     isZero
                                       ? 'col-span-2'
                                       : isEquals
                                       ? 'col-span-1'
                                       : ''
                                   }
                                   ${
                                     isFunction
                                       ? 'bg-gray-300 text-gray-800 hover:bg-gray-400'
                                       : isOperator
                                       ? 'bg-orange-500 text-white hover:bg-orange-600'
                                       : isEquals
                                       ? 'bg-orange-600 text-white hover:bg-orange-700'
                                       : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                                   }
                                   ${
                                     operator === label &&
                                     firstOperand !== null &&
                                     waitingForSecondOperand
                                       ? 'ring-2 ring-blue-500'
                                       : ''
                                   }
                                  `}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="text-xs text-center text-gray-500 mt-4 italic">
              Simple four-function calculator for numerical problems.
            </p>
          </div>
        </div>

        {/* 4. Notes Sidebar (Original block) - Themed with Amber Accent */}
        <div
          className={`fixed right-0 top-16 bottom-12 w-[300px] ${NOTES_BG} p-4 border-l ${NOTES_BORDER} z-10 transition-transform duration-300 transform 
                       ${
                         isNotesOpen
                           ? state.showAnswer
                             ? 'translate-x-[-300px]'
                             : 'translate-x-0'
                           : 'translate-x-[300px]'
                       }`}
        >
          <h3 className={`text-lg font-bold ${NOTES_TEXT} mb-3 border-b pb-2 ${NOTES_BORDER} flex justify-between items-center ${NOTES_HEADER_BG} -mx-4 px-4 pt-1 pb-2`}>
            📝 Your Notes for Item {currentItem}
            <button
              onClick={handleNotesToggle}
              className="text-xl text-red-600"
              disabled={isSessionPaused}
            >
              &times;
            </button>
          </h3>
          <textarea
            value={state.notes}
            onChange={handleNoteChange}
            placeholder="Type your personal notes, mnemonics, or key concepts here..."
            className={`w-full h-[calc(100%-80px)] p-2 border border-gray-300 rounded-md resize-none ${NOTES_FOCUS} text-sm text-gray-900`}
            disabled={isSessionPaused}
          />
          {state.notes && (
            <p className="text-xs text-right text-gray-500 mt-1">
              Note saved automatically.
            </p>
          )}
        </div>

        {/* 5. Video Explanation Section (Right Side) - ZESAB Illustration */}
        <div
          className={`fixed right-0 top-16 bottom-12 w-[300px] bg-gray-50 p-4 overflow-y-auto border-l border-gray-300 z-10 
                       ${
                         state.showAnswer
                           ? isNotesOpen
                             ? 'translate-x-0'
                             : isLabValuesOpen || isCalculatorOpen
                             ? 'translate-x-[300px]'
                             : 'translate-x-0'
                           : 'translate-x-[300px]'
                       }
                       transition-transform duration-300 transform`}
        >
          {state.showAnswer && (
            <div
              className={`${
                isNotesOpen ? 'border-l border-gray-300 pl-4' : ''
              }`}
            >
              <h3 className="text-lg font-bold text-stone-900 mb-3 border-b pb-2 border-gray-300">
                ZESAB Illustration
              </h3>
              {currentQuestion.videoUrl ? (
                <div className="w-full aspect-video bg-black flex items-center justify-center text-white text-center rounded-sm">
                  <p className="p-4">
                    Video Placeholder: Playing **{currentQuestion.id}.**
                    <br />
                    <span className="text-sm text-amber-500">
                      Source: {currentQuestion.videoUrl}
                    </span>
                  </p>
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic pt-2">
                  No illustration/video available for this question yet.
                </p>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Footer/Bottom Bar */}
      <footer
        className={`fixed bottom-0 left-0 right-0 h-12 ${PRIMARY_BAR_COLOR} text-white flex items-center justify-between px-4 sm:px-6 lg:px-8 z-50`}
      >
        {/* Pause/Resume Session Button */}
        <button
          onClick={handlePauseToggle}
          className={`text-sm font-semibold transition-colors px-3 py-1 rounded-md shadow-md
                ${
                  isSessionPaused && !isExitModalOpen
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-red-700 hover:bg-red-800'
                }`}
          disabled={isExitModalOpen}
        >
          {isSessionPaused && !isExitModalOpen
            ? 'Resume Session'
            : 'Pause Session'}
        </button>

        {/* Timer Display (UPDATED TO TIME ELAPSED) */}
        <div className="text-lg font-mono tracking-wider">
          Time Elapsed: **{formatTime(timeElapsed)}**{' '}
        </div>

        {/* Exit Session Button */}
        <button
          onClick={handleExitClick}
          className="text-sm font-semibold transition-colors px-3 py-1 rounded-md shadow-md bg-red-700 hover:bg-red-800"
          disabled={isSessionPaused && !isExitModalOpen}
        >
          End Block
        </button>
      </footer>
    </div>
  );
}