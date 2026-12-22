export interface ExperienceEntry {
  role: string;
  org: string;
  place: string;
  period: string;
  bullets: string[];
  highlight?: string;
}

export const experience: ExperienceEntry[] = [
  {
    role: 'Student Researcher',
    org: 'Fraunhofer IAIS',
    place: 'Germany',
    period: 'Sep 2025 – Present',
    bullets: [
      'Developed an automated evaluation framework for LLM agents using simulated users, LLM-as-judge and pytest, identifying regressions before release.',
      'Developed an agentic LLM search tool with an MCP server, compatible with any LLM client.',
      'Developed RAG and agent workflows with LangGraph on local LLMs, requiring no external API calls.',
      'Developed a containerised pipeline (Docker, LeRobot) for reproducible VLA training on a shared GPU cluster.',
      'Ran continual-learning experiments on SmolVLA, X-VLA and π0 across LIBERO task suites and built reproducible training and evaluation pipelines.',
      'Diagnosed and resolved a scheduler bug and an evaluation deadlock that were blocking experiments.',
    ],
  },
  {
    role: 'Student Researcher',
    org: 'Fraunhofer FKIE',
    place: 'Germany',
    period: 'Apr 2024 – Jul 2025',
    bullets: [
      'Designed an XAI pipeline mapping Whisper’s attributions to phonemes via the Montreal Forced Aligner.',
      'Applied LRP and SmoothGrad to Whisper Small (244M) on LibriSpeech, finding that vowels drew 1.4× more relevance than consonants.',
      'Grounded the work in a literature review of XAI for time series and speech; defended the project with a grade of 1.7 (1 = best).',
    ],
  },
  {
    role: 'Senior System Engineer',
    org: 'Infosys Ltd.',
    place: 'India',
    period: 'Feb 2018 – Apr 2021',
    bullets: [
      'Resolved 2+ customer-reported and 50+ internal issues daily across Dynamics 365 Customer Insights, spanning UI and Azure Data Lake layers.',
      'Handled 50+ live-site incidents per day (~13K/year) with under 5 minutes TTR, debugging multi-tenant Spark HDInsight clusters and internal logs.',
      'Wrote optimised SQL queries in Azure Data Studio, cutting log noise by 80%.',
      'Automated 3 recurring status emails with Power Automate (saving 10–20 minutes per team member) and built 2 Power BI dashboards that improved sprint response efficiency by 20%.',
      'Built 7 real-user end-to-end tests (Protractor) and 10+ Jasmine suites with auto-generated coverage reports.',
    ],
    highlight: 'Employee Excellence Award · Infosys, 2021',
  },
];

export interface EducationEntry {
  degree: string;
  school: string;
  period: string;
  detail?: string;
  thesis?: {
    title: string;
    institution: string;
  };
  modules?: string[];
}

export const education: EducationEntry[] = [
  {
    degree: 'M.Sc. Autonomous Systems',
    school: 'Hochschule Bonn-Rhein-Sieg (H-BRS)',
    period: 'Sep 2023 – expected Mar 2027',
    thesis: {
      title: 'Experience Replay against Catastrophic Forgetting in Pretrained VLA Models',
      institution: 'Fraunhofer IAIS',
    },
    modules: ['Robotics', 'Computer Vision', 'Deep Learning', 'NLP', 'Knowledge Graphs'],
  },
  {
    degree: 'B.Tech Computer Science & Engineering',
    school: 'DIT University, India',
    period: '2014 – 2018',
    detail: 'First Class, 74%.',
  },
];
