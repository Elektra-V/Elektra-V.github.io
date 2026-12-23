export interface ResearchFocus {
  title: string;
  description: string;
}

export const researchFocus: ResearchFocus[] = [
  {
    title: 'Continual learning & forgetting in robot foundation models',
    description:
      'How sequential fine-tuning affects pretrained vision-language-action models, and which simple interventions preserve earlier skills.',
  },
  {
    title: 'Explainable AI for speech',
    description:
      'Phoneme-level attribution methods for inspecting end-to-end automatic speech recognition models without retraining them.',
  },
  {
    title: 'Evaluation of LLM agents',
    description:
      'Simulated users, LLM-as-judge and regression testing to evaluate agent behaviour before and after changes.',
  },
];

export interface Manuscript {
  title: string;
  kind: string;
  venue: string;
  year: string;
  status: string;
  href?: string;
  cta?: string;
}

export const manuscripts: Manuscript[] = [
  {
    title: 'Experience Replay against Catastrophic Forgetting in Pretrained VLA Models',
    kind: "Master's thesis",
    venue: 'Fraunhofer IAIS · H-BRS',
    year: 'Expected 2027',
    status: 'Manuscript in preparation; not yet defended or published.',
    href: '/projects/vla-experience-replay/',
    cta: 'Read overview',
  },
  {
    title: 'Analysing and Adapting XAI Methods for Automatic Speech Recognition',
    kind: 'R&D report',
    venue: 'Fraunhofer FKIE · H-BRS',
    year: '2025 · Grade 1.7',
    status: 'Phoneme-level LRP and SmoothGrad attribution pipeline for Whisper.',
    href: '/projects/explainable-asr/',
    cta: 'Read case study',
  },
];

export interface Reference {
  name: string;
  affiliation: string;
}

export const references: Reference[] = [
  { name: 'Youssef Mahmoud Youssef', affiliation: 'H-BRS' },
  { name: 'Dr. Benny Stein', affiliation: 'Fraunhofer IAIS' },
  { name: 'Prof. Dr. Sebastian Houben', affiliation: 'H-BRS / Fraunhofer IAIS' },
  { name: 'Prof. Dr. Martin E. Müller', affiliation: 'H-BRS' },
  { name: 'Roman Bartolosch', affiliation: 'Fraunhofer FKIE' },
];
