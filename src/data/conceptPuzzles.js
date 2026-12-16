export const PUZZLE_TYPES = {
  FIND_THE_CLUE: 'find_the_clue',
  MATCH_THE_CONCEPT: 'match_the_concept',
  SPOT_THE_MISTAKE: 'spot_the_mistake',
  COMPLETE_THE_SEQUENCE: 'complete_the_sequence',
};

export const CONCEPT_PUZZLES = [
  // A. Find the Clue
  {
    id: 'cd-clue-01',
    type: PUZZLE_TYPES.FIND_THE_CLUE,
    typeLabel: 'Find the Clue',
    title: 'Identify the Clinical Condition',
    estimatedMinutes: 2,
    prompt: 'Reveal the clues one by one and identify the nursing emergency.',
    clues: [
      'A post-operative patient suddenly develops acute chest pain and dyspnea.',
      'Oxygen saturation drops rapidly despite nasal cannula support.',
      'The patient has been immobilized for 5 days after hip surgery.',
      'ECG shows sinus tachycardia and S1Q3T3 pattern may be seen.',
    ],
    options: [
      'Pulmonary Embolism',
      'Tension Pneumothorax',
      'Acute Pancreatitis',
      'Pericardial Effusion',
    ],
    correctIndex: 0,
    explanation:
      'Prolonged immobilization after orthopedic surgery increases deep vein thrombosis (DVT) risk, which can dislodge and cause a Pulmonary Embolism (sudden dyspnea, chest pain, hypoxemia, tachycardia).',
  },
  {
    id: 'cd-clue-02',
    type: PUZZLE_TYPES.FIND_THE_CLUE,
    typeLabel: 'Find the Clue',
    title: 'Name the Electrolyte Disorder',
    estimatedMinutes: 2,
    prompt: 'Use the bedside clues to pinpoint the electrolyte imbalance.',
    clues: [
      'The patient has chronic kidney disease and missed two dialysis sessions.',
      'Muscular weakness and paresthesia are noted.',
      'ECG monitor shows tall, peaked T waves.',
    ],
    options: ['Hypokalemia', 'Hyperkalemia', 'Hyponatremia', 'Hypercalcemia'],
    correctIndex: 1,
    explanation:
      'Impaired renal potassium excretion in missed dialysis leads to Hyperkalemia, classically producing tall peaked T waves and muscle weakness.',
  },

  // B. Match the Concept
  {
    id: 'cd-match-01',
    type: PUZZLE_TYPES.MATCH_THE_CONCEPT,
    typeLabel: 'Match the Concept',
    title: 'Antidotes & Drug Toxicities',
    estimatedMinutes: 2,
    prompt: 'Tap a drug toxicity on the left, then tap its matching antidote on the right.',
    pairs: [
      { id: 'p1', left: 'Warfarin', right: 'Vitamin K' },
      { id: 'p2', left: 'Heparin', right: 'Protamine sulfate' },
      { id: 'p3', left: 'Morphine', right: 'Naloxone' },
      { id: 'p4', left: 'Paracetamol', right: 'N-acetylcysteine' },
    ],
    explanation:
      'Knowing high-yield drug-antidote pairs is essential for NORCET/AIIMS emergencies: Warfarin → Vitamin K, Heparin → Protamine sulfate, Morphine → Naloxone, and Paracetamol → N-acetylcysteine.',
  },
  {
    id: 'cd-match-02',
    type: PUZZLE_TYPES.MATCH_THE_CONCEPT,
    typeLabel: 'Match the Concept',
    title: 'Biomedical Waste Bins (India)',
    estimatedMinutes: 2,
    prompt: 'Match each waste item to its correct biomedical waste color bin.',
    pairs: [
      { id: 'b1', left: 'Human anatomical waste', right: 'Yellow bin' },
      { id: 'b2', left: 'Contaminated IV tubing', right: 'Red bin' },
      { id: 'b3', left: 'Needles & scalpels', right: 'White puncture-proof' },
      { id: 'b4', left: 'Broken glass ampoules', right: 'Blue cardboard box' },
    ],
    explanation:
      'Under Biomedical Waste Management Rules: Yellow = anatomical/soiled waste, Red = contaminated recyclables (tubing/catheters), White = metal sharps, Blue = glassware.',
  },

  // C. Spot the Mistake
  {
    id: 'cd-mistake-01',
    type: PUZZLE_TYPES.SPOT_THE_MISTAKE,
    typeLabel: 'Spot the Mistake',
    title: 'Check the Nursing Note',
    estimatedMinutes: 1,
    prompt: 'Tap the segment of this clinical statement that contains an incorrect fact.',
    segments: [
      { id: 's1', text: 'Before giving Digoxin,' },
      { id: 's2', text: 'the nurse checks the apical pulse for 1 full minute' },
      { id: 's3', text: 'and administers the dose if the pulse is below 60 bpm' },
      { id: 's4', text: 'while monitoring for signs of toxicity.' },
    ],
    incorrectSegmentId: 's3',
    explanation:
      'Digoxin must be WITHHELD (not administered) if an adult’s apical pulse is below 60 bpm, and the physician should be notified.',
  },
  {
    id: 'cd-mistake-02',
    type: PUZZLE_TYPES.SPOT_THE_MISTAKE,
    typeLabel: 'Spot the Mistake',
    title: 'Verify the Immunization Fact',
    estimatedMinutes: 1,
    prompt: 'Tap the incorrect part of this UIP immunization statement.',
    segments: [
      { id: 's1', text: 'At birth, a newborn receives BCG,' },
      { id: 's2', text: 'OPV zero dose, and Hepatitis B birth dose,' },
      { id: 's3', text: 'while the first Measles-Rubella (MR) dose is given at 6 weeks' },
      { id: 's4', text: 'under the Universal Immunization Programme.' },
    ],
    incorrectSegmentId: 's3',
    explanation:
      'Under India’s UIP, the first dose of Measles-Rubella (MR) is given at 9 completed months (not 6 weeks).',
  },

  // D. Complete the Sequence
  {
    id: 'cd-seq-01',
    type: PUZZLE_TYPES.COMPLETE_THE_SEQUENCE,
    typeLabel: 'Complete the Sequence',
    title: 'Adult BLS Emergency Order',
    estimatedMinutes: 2,
    prompt: 'Select the missing step to complete the Basic Life Support sequence.',
    steps: [
      { label: '1. Check scene safety & responsiveness', isMissing: false },
      { label: '2. Call for help / activate emergency response', isMissing: false },
      { label: '3. [ Missing Step ]', isMissing: true },
      { label: '4. Deliver 2 rescue breaths (30:2 cycle)', isMissing: false },
    ],
    options: [
      'Begin 30 high-quality chest compressions immediately',
      'Place patient in recovery position first',
      'Administer IV epinephrine before compressions',
      'Wait 2 minutes before touching the chest',
    ],
    correctIndex: 0,
    explanation:
      'Adult BLS follows C-A-B (Compressions-Airway-Breathing): after checking responsiveness and calling for help/AED, begin 30 chest compressions immediately.',
  },
  {
    id: 'cd-seq-02',
    type: PUZZLE_TYPES.COMPLETE_THE_SEQUENCE,
    typeLabel: 'Complete the Sequence',
    title: 'Blood Transfusion Protocol',
    estimatedMinutes: 2,
    prompt: 'Choose the missing safety step before starting a blood transfusion.',
    steps: [
      { label: '1. Verify physician order & informed consent', isMissing: false },
      { label: '2. [ Missing Step ]', isMissing: true },
      { label: '3. Record baseline vital signs', isMissing: false },
      { label: '4. Start transfusion slowly and observe for 15 minutes', isMissing: false },
    ],
    options: [
      'Two nurses double-check patient ID, blood group, and bag expiry',
      'Warm the blood bag in hot water for 10 minutes',
      'Add 5% dextrose directly into the blood bag',
      'Infuse at maximum flow rate for the first 15 minutes',
    ],
    correctIndex: 0,
    explanation:
      'Two-person verification of patient identity, ABO/Rh compatibility, and expiry date is mandatory before transfusion to prevent fatal hemolytic reactions.',
  },
];

export function getDailyPuzzle(dateStr) {
  // Deterministic daily selection based on date string
  let hash = 0;
  for (let i = 0; i < dateStr.length; i += 1) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) % CONCEPT_PUZZLES.length;
  }
  return CONCEPT_PUZZLES[hash];
}
