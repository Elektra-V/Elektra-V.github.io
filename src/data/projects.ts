export interface Metric {
  value: string;
  label: string;
}

export interface ProjectLink {
  label: string;
  href: string;
}

export interface BaseProject {
  title: string;
  /** Short category / role label shown above the title */
  context: string;
  period: string;
  summary: string;
  stack: string[];
  links?: ProjectLink[];
}

export interface FeaturedProject extends BaseProject {
  /** Slug of the case-study page under /projects/<slug>/ */
  slug: string;
  metrics: Metric[];
  /** Label for the card's call-to-action link (defaults to "Read case study") */
  cta?: string;
}

/** Flagship research projects with a case-study / overview page. */
export const featuredProjects: FeaturedProject[] = [
  {
    slug: 'vla-experience-replay',
    title: 'Experience Replay against Catastrophic Forgetting in Pretrained VLA Models',
    context: "Master's thesis at Fraunhofer IAIS · in progress",
    period: 'Expected 2027',
    cta: 'Research overview',
    summary:
      'My master’s thesis examines how much fine-tuning a pretrained vision-language-action model erases previously acquired skills, and how far Experience Replay mitigates this forgetting. I developed a controlled sequential-training and evaluation protocol for two open VLAs across three LIBERO task suites. Manuscript in preparation; available for discussion on request.',
    metrics: [
      { value: '2 VLAs', label: 'SmolVLA and X-VLA in a controlled sequential protocol' },
      { value: '3 LIBERO suites', label: 'Spatial → Object → Goal, evaluated at every checkpoint' },
      { value: 'Expected 2027', label: 'Manuscript in preparation — not yet defended' },
    ],
    stack: ['PyTorch', 'LeRobot', 'SmolVLA', 'X-VLA', 'LIBERO', 'Docker', 'GPU cluster'],
  },
  {
    slug: 'explainable-asr',
    title: 'Analysing and Adapting XAI Methods for Automatic Speech Recognition',
    context: 'R&D project · Fraunhofer FKIE & H-BRS',
    period: '2025',
    summary:
      'A phoneme-level interpretability pipeline for Whisper that combines Layer-wise Relevance Propagation and SmoothGrad with forced alignment. Across LibriSpeech dev-clean utterances, vowels drew roughly 1.4× more attribution relevance than consonants.',
    metrics: [
      { value: '1.4×', label: 'More relevance on vowels than consonants' },
      { value: '244M', label: 'Whisper Small parameters explained' },
      { value: '1.7', label: 'Final grade (German scale, 1 = best)' },
    ],
    stack: ['Python', 'Whisper', 'LRP', 'SmoothGrad', 'Montreal Forced Aligner', 'LibriSpeech'],
  },
];

/** Agent / retrieval engineering projects with public repositories. */
export const builtProjects: BaseProject[] = [
  {
    title: 'RAG arXiv Query',
    context: 'Agentic retrieval',
    period: '2025',
    summary:
      'An academic-paper search system that pairs a LangChain ReAct agent with a Qdrant vector store and live arXiv search, so answers are grounded in retrieved papers instead of model memory. Implemented as a containerised stack with separate ingestion, LangChain and LlamaIndex API services.',
    stack: ['Python', 'LangChain', 'ReAct', 'Qdrant', 'arXiv API', 'Docker Compose'],
    links: [{ label: 'Repository', href: 'https://github.com/Elektra-V/RAG-arxiv-query' }],
  },
  {
    title: 'Scenario-based Agent Testing',
    context: 'Agent evaluation',
    period: '2026',
    summary:
      'A pytest suite that exercises an LLM agent end-to-end through the Scenario framework, with support for both OpenAI and custom gateway backends. Designed to detect agent regressions before release, reflecting an evaluation-first approach to agent development.',
    stack: ['Python', 'Scenario', 'pytest', 'OpenAI', 'uv'],
    links: [{ label: 'Repository', href: 'https://github.com/Elektra-V/scenario-framework' }],
  },
  {
    title: 'Automatic Prompt Optimisation for a Tool-Using Agent',
    context: 'Prompt optimisation',
    period: '2025',
    summary:
      'A room-selection agent that identifies meeting rooms by capacity, whiteboard and projector requirements through OpenAI function calling, and improves its own prompt automatically via reinforcement-style Automatic Prompt Optimisation with the Agent-lightning framework.',
    stack: ['Python', 'Agent-lightning', 'OpenAI function calling', 'APO', 'uv'],
    links: [{ label: 'Repository', href: 'https://github.com/Elektra-V/agent-prompt-opti' }],
  },
];

/** Earlier / smaller coursework and team projects. */
export const moreProjects: BaseProject[] = [
  {
    title: 'Learning Semantic Grammar Rules from ASR Transcripts',
    context: 'Inductive Logic Programming',
    period: '2025',
    summary:
      'Transcribes LibriSpeech with Whisper, cleans the transcripts with spaCy and learns first-order logic grammar rules using the Popper ILP system.',
    stack: ['Python', 'Whisper', 'Popper (ILP)', 'spaCy'],
    links: [{ label: 'Repository', href: 'https://github.com/Elektra-V/EML_Project' }],
  },
  {
    title: 'Artist & Genre Classification from Song Lyrics',
    context: 'Deep learning · NLP',
    period: '2024',
    summary:
      'A multitask neural network with BERT embeddings and an LSTM baseline predicts artist and genre from lyrics; a FastText + LSTM generator writes new lyrics in an artist’s style. Course project with Tania Guerrero and Josue Martinez (H-BRS).',
    stack: ['PyTorch', 'BERT', 'LSTM', 'FastText', 'NLP'],
    links: [
      { label: 'Repository', href: 'https://github.com/TaniaGithub0401/NLP_project' },
    ],
  },
  {
    title: 'SARSA vs Monte Carlo on FrozenLake',
    context: 'Reinforcement learning',
    period: '2024',
    summary:
      'Implemented on-policy SARSA and episodic Monte Carlo control from scratch and compared value estimates, learning curves and learned policies on a 4×4 deterministic FrozenLake maze. Team project with Prachi Sheth and Amol Tatkari.',
    stack: ['Python', 'Jupyter', 'Reinforcement learning'],
    links: [
      {
        label: 'Repository',
        href: 'https://github.com/prachi0711/Reinforcement-Learning-Models',
      },
    ],
  },
  {
    title: 'HRI Physio Library',
    context: 'C++ library · Team software project',
    period: '2024',
    summary:
      'A C++ library for Human–Robot Interaction researchers: streams physiological signals over Lab Streaming Layer, exchanges data with ROS, and provides ring buffers, filtering and Hilbert-transform analysis. Built as an SS24 software-development project at H-BRS.',
    stack: ['C++', 'CMake', 'ROS', 'Lab Streaming Layer', 'YAML'],
    links: [
      {
        label: 'Repository',
        href: 'https://github.com/HBRS-SDP/ss24-physiological-computing',
      },
    ],
  },
  {
    title: 'Emergent Taxis',
    context: 'Swarm simulation',
    period: '2025',
    summary:
      'A stochastic cellular-automaton simulation of swarm taxis: ten robots follow connectivity, occlusion and beacon-attraction rules from Schweitzer et al. (2001), with animated trajectories and cohesion metrics over 20 independent runs.',
    stack: ['Python', 'Pillow', 'Cellular automata'],
    links: [
      { label: 'Repository', href: 'https://github.com/Elektra-V/self-organizing-systems' },
    ],
  },
];
