export interface SkillGroup {
  label: string;
  items: string[];
}

export const skillGroups: SkillGroup[] = [
  {
    label: 'LLMs & Agents',
    items: ['Agentic AI', 'RAG', 'ReAct', 'LangGraph', 'MCP', 'Ollama', 'Hugging Face Transformers'],
  },
  {
    label: 'ML, Robotics & Research',
    items: [
      'PyTorch',
      'TensorFlow',
      'scikit-learn',
      'ROS',
      'LeRobot',
      'VLA models (SmolVLA, X-VLA, π0)',
      'Continual learning (Experience Replay)',
      'XAI (LRP, SmoothGrad)',
      'Qdrant',
    ],
  },
  {
    label: 'MLOps & Infrastructure',
    items: [
      'Docker',
      'Kubernetes',
      'GitLab CI/CD',
      'Weights & Biases',
      'Hugging Face Hub',
      'FastAPI',
      'Azure',
      'Linux GPU clusters',
      'Bash',
      'SSH',
      'Git',
      'Apache Spark',
    ],
  },
  {
    label: 'Languages & Frameworks',
    items: ['Python', 'C++', 'Java', 'JavaScript', 'SQL', 'Flask', 'Angular', 'Selenium'],
  },
];

export const spokenLanguages = 'English (C2) · Hindi (native) · German (B1/B2)';
