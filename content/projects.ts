import type { CoverMode } from "@/components/media/ProjectCover";
import type { IconKey } from "@/components/ui/brand-icons";

export type ProjectLink = { label: string; href: string; icon?: IconKey };

export type Project = {
  slug: string;
  title: string;
  oneLiner: string;
  tags: string[];
  links: ProjectLink[];
  cover: CoverMode;
  /** Only these three get a full /projects/[slug] case-study page (§1, §10.4). */
  hasCaseStudy: boolean;
  /** Repository whose live star and fork counts to show. */
  repoStats?: string;
};

/**
 * §10.4 grid data — the single source for the Projects grid. The plan lists
 * this as 8 separate .mdx files with front matter; kept as one typed array
 * instead since only 3 entries need long-form prose (that prose lives in
 * content/projects/*.mdx, §10.5) — same content, less plumbing.
 */
export const PROJECTS: Project[] = [
  {
    slug: "open-overleaf",
    title: "Open-OverLeaf",
    oneLiner:
      "Free, open-source alternative to Overleaf™ that combines my two earlier projects in one product: OpenGrammar's writing rules and AI Research Auditor's number checks. Live co-editing, tracked changes and git sync.",
    tags: ["TypeScript", "Yjs", "CodeMirror", "WebAssembly", "TeX Live", "Docker"],
    links: [
      { label: "Case study", href: "/projects/open-overleaf/" },
      { label: "Live demo", href: "https://hariprashad-ravikumar.github.io/Open-OverLeaf/" },
      { label: "Code", href: "https://github.com/Hariprashad-Ravikumar/Open-OverLeaf", icon: "github" },
      { label: "Install on Unraid", href: "https://ca.unraid.net/apps/open-overleaf-1gyq8fh0e3fnzd" },
    ],
    cover: {
      mode: "generated",
      src: "/images/bundle/projects/open-overleaf-cover",
      alt: "Open-OverLeaf screenshot: the writing checker beside the LaTeX source and PDF, with the Claims check laid over it showing two different values of g",
    },
    hasCaseStudy: true,
    repoStats: "Open-OverLeaf",
  },
  {
    slug: "cost-aware-llm-router",
    title: "Cost-Aware Multi-Agent LLM Router",
    oneLiner:
      "Calibrated router that cuts LLM API cost 93.9% at accuracy parity (96.0% vs 92.0%, overlapping CIs) versus always calling the most capable model. A LangGraph multi-agent mode plans, answers in parallel and remembers.",
    tags: ["FastAPI", "LangGraph", "scikit-learn", "PostgreSQL", "pgvector", "Redis", "Docker"],
    links: [
      { label: "Case study", href: "/projects/cost-aware-llm-router/" },
      {
        label: "Live demo",
        href: "https://calibrated-router-768949786238.us-central1.run.app/",
        icon: "googlecloud",
      },
      {
        label: "Article",
        href: "https://www.linkedin.com/pulse/cost-aware-multi-agent-llm-router-hariprashad-ravikumar-wpklc",
        icon: "linkedin",
      },
      {
        label: "Code",
        href: "https://github.com/Hariprashad-Ravikumar/Cost-Aware-Multi-Agent-LLM-Router",
        icon: "github",
      },
    ],
    cover: {
      mode: "gif",
      src: "/video/cost-aware-llm-router.gif",
      alt: "Screen recording of the Calibrated Cost-Aware LLM Router live demo: a prompt routed to a model tier in real time, with the architecture diagram and cost-savings meter updating live",
      width: 800,
      height: 458,
    },
    hasCaseStudy: true,
  },
  {
    slug: "ai-research-auditor",
    title: "AI Research Auditor",
    oneLiner:
      "LangGraph agent that answers questions about physics papers and checks every sentence and number against its source. On 40 new questions with two open models it ties plain RAG on right answers and shows no wrong one.",
    tags: ["Python", "LangGraph", "MCP", "RAG", "FastAPI", "ONNX Runtime", "Docker"],
    links: [
      { label: "Case study", href: "/projects/ai-research-auditor/" },
      { label: "Browse the runs", href: "https://hariprashad-ravikumar.github.io/demos/research-auditor/" },
      { label: "Code", href: "https://github.com/Hariprashad-Ravikumar/AI-Research-Auditor", icon: "github" },
    ],
    cover: {
      mode: "generated",
      src: "/images/bundle/projects/ai-research-auditor-cover",
      alt: "The auditor's viewer: a checked answer with its source highlighted, and one removed sentence. Plain RAG gave 68.4(5), the audited answer 68.85(14)(42)",
    },
    hasCaseStudy: true,
  },
  {
    slug: "transformer-pretraining-from-scratch",
    title: "Transformer Pretrained From Scratch",
    oneLiner:
      "A ~57M-parameter decoder-only transformer trained from scratch in PyTorch: 1.057 BPB against Pythia-70M, 0.0071 ECE token-level calibration, causally-verified induction heads.",
    tags: ["PyTorch", "Triton", "Hugging Face", "ONNX Runtime Web"],
    links: [
      { label: "Case study", href: "/projects/transformer-pretraining-from-scratch/" },
      {
        label: "Live demo",
        href: "https://huggingface.co/spaces/hari-8/transformer-pretraining-demo",
        icon: "huggingface",
      },
      {
        label: "Code",
        href: "https://github.com/Hariprashad-Ravikumar/transformer-pretraining-from-scratch",
        icon: "github",
      },
    ],
    cover: {
      mode: "generated",
      src: "/images/bundle/projects/transformer-pretraining-cover",
      alt: "Induction-head prefix-matching score heatmap by layer and head, with two heads in layer 6 standing out (scores 0.79 and 0.74)",
    },
    hasCaseStudy: true,
  },
  {
    slug: "llm-distill-cpu",
    title: "Distilling a 70B LLM into a 23 MB CPU Model",
    oneLiner:
      "A 23 MB int8 model that copies Llama-3-70B's page labels on a plain CPU: F1 0.645 vs 0.478 for TF-IDF, about 10 ms a page, about 300x cheaper than a hosted 70B.",
    tags: ["PyTorch", "ONNX Runtime", "Hugging Face", "GitHub Actions"],
    links: [
      { label: "Case study", href: "/projects/llm-distill-cpu/" },
      { label: "Code", href: "https://github.com/Hariprashad-Ravikumar/llm-distill-cpu", icon: "github" },
    ],
    cover: {
      mode: "generated",
      src: "/images/bundle/projects/llm-distill-cpu-cover",
      alt: "Bar chart of test F1 against Llama-3-70B labels on 10,000 pages: TF-IDF 0.478, MiniLM fp32 0.642, shipped int8 MiniLM 0.645 at 23 MB and about 10 ms a page",
    },
    hasCaseStudy: true,
  },
  {
    slug: "drive-failure-ranking",
    title: "Ranking Hard Drives by Failure Risk",
    oneLiner:
      "LightGBM model that ranks flagged hard drives by 90-day failure risk, on public Backblaze data: 182 failures averted in 950 simulated replacements, against 148 for the raw counter.",
    tags: ["LightGBM", "DuckDB", "SQL", "pandas", "pytest"],
    links: [
      { label: "Case study", href: "/projects/drive-failure-ranking/" },
      { label: "Code", href: "https://github.com/Hariprashad-Ravikumar/smart-drive-failure-ranking", icon: "github" },
    ],
    cover: {
      mode: "generated",
      src: "/images/bundle/projects/drive-failure-ranking-cover",
      alt: "Failing drives averted over 19 months: LightGBM model 182, logistic regression 162, sorting by raw SMART 197 148",
    },
    hasCaseStudy: true,
  },
  {
    slug: "opengrammar",
    title: "OpenGrammar",
    oneLiner:
      "Free, open-source writing assistant for Chrome. Grammar and spelling from LanguageTool, rewrites and tone from a local Ollama model, and your text stays on localhost.",
    tags: ["JavaScript", "Chrome MV3", "LanguageTool", "Ollama"],
    links: [
      { label: "Case study", href: "/projects/opengrammar/" },
      { label: "Code", href: "https://github.com/Hariprashad-Ravikumar/OpenGrammar", icon: "github" },
    ],
    cover: {
      mode: "generated",
      src: "/images/bundle/projects/opengrammar-cover",
      alt: "OpenGrammar screenshot: a text box with underlined mistakes next to the review panel listing a word repetition, a spelling mistake and a wordy phrase",
    },
    hasCaseStudy: true,
  },
  {
    slug: "skyglass",
    title: "Skyglass",
    oneLiner:
      "Free, offline night sky app for Android: 41,487 stars, all 88 constellations, planets, eclipses and meteor showers, tested against USNO, NASA and IMO published times.",
    tags: ["Kotlin", "Jetpack Compose", "Android", "GitHub Actions"],
    links: [
      { label: "Case study", href: "/projects/skyglass/" },
      { label: "Code", href: "https://github.com/Hariprashad-Ravikumar/Skyglass", icon: "github" },
    ],
    cover: {
      mode: "generated",
      src: "/images/bundle/projects/skyglass-cover",
      alt: "Four Skyglass screenshots from an Android 14 emulator: Orion over San Jose, the summer Milky Way, red night mode, and the Moon with its details card",
    },
    hasCaseStudy: true,
  },
  {
    slug: "wd-internship-2026",
    title: "Enterprise HAMR Simulator",
    oneLiner:
      "Simulator for heat-assisted magnetic recording at Western Digital, used daily by 40+ R&D engineers.",
    tags: ["Python", "Dash", "Plotly", "Kubernetes", "Jenkins"],
    links: [{ label: "Case study", href: "/projects/wd-internship-2026/" }],
    cover: {
      mode: "photo",
      src: "/images/wd/simulator-demo",
      alt: "The HAMR DCSNR simulator running on a monitor at the Western Digital PhD Expo, blurred for confidentiality",
      position: "50% 28%",
    },
    hasCaseStudy: true,
  },
  {
    slug: "ai-datascience-lab",
    title: "AI-DataScience-Lab",
    oneLiner:
      "Forecasting web app. Upload a CSV and get regression forecasts with a GPT-3.5 summary.",
    tags: ["Flask", "Azure", "React", "scikit-learn"],
    links: [
      { label: "Case study", href: "/projects/ai-datascience-lab/" },
      { label: "Live demo", href: "https://hariprashad-ravikumar.github.io/AI-DataScience-Lab/" },
      { label: "Code", href: "https://github.com/Hariprashad-Ravikumar/AI-DataScience-Lab", icon: "github" },
    ],
    cover: {
      mode: "youtube",
      id: "SXjqiuK8Lfk",
      alt: "Demo of the AI-DataScience-Lab forecasting app: CSV upload, regression model selection, and results",
    },
    hasCaseStudy: true,
  },
  {
    slug: "tmd-pipeline",
    title: "Lattice QCD TMD Pipeline",
    oneLiner:
      "CUDA and symbolic-regression pipeline that recovers formulas from 30,000+ lattice QCD observables.",
    tags: ["CUDA C++", "PySR", "SLURM", "Python"],
    links: [
      { label: "Case study", href: "/projects/tmd-pipeline/" },
      { label: "Code", href: "https://github.com/Hariprashad-Ravikumar/QLUA_codes_for_TMD", icon: "github" },
      { label: "PySR notebooks", href: "https://github.com/Hariprashad-Ravikumar/PySR_Machine_learning_TMD_Lattice", icon: "github" },
    ],
    cover: {
      mode: "generated",
      src: "/images/bundle/projects/tmd-pipeline-cover",
      alt: "Lattice QCD data for A2B against b_T at several b_L values, with error bars and the PySR symbolic-regression fit drawn through them",
    },
    hasCaseStudy: true,
  },
  {
    slug: "plan-with-me",
    title: "plan-with-me, a Claude Skill",
    oneLiner:
      "Agent skill that makes Claude read the codebase and ask design questions before it plans. It passed 28 of 28 checks on three test tasks, against 10 of 28 without it.",
    tags: ["Claude", "Agent skills", "Prompt engineering", "Evals"],
    links: [
      { label: "Code", href: "https://github.com/Hariprashad-Ravikumar/claude-plan-with-me-skill", icon: "github" },
    ],
    cover: {
      mode: "generated",
      src: "/images/bundle/projects/plan-with-me-cover",
      alt: "Bar chart of checks passed on three planning tasks: 28 of 28 with the skill, 10 of 28 without it",
    },
    hasCaseStudy: false,
  },
  {
    slug: "n8n-job-scout",
    title: "n8n AI Job Scout",
    oneLiner:
      "n8n workflow that pulls openings from company job boards every 12 hours, filters them with plain rules, and has Gemini score only the ones worth reading.",
    tags: ["n8n", "Gemini API", "JavaScript", "Python"],
    links: [
      { label: "Code", href: "https://github.com/Hariprashad-Ravikumar/n8n-ai-job-scout", icon: "github" },
    ],
    cover: {
      mode: "generated",
      src: "/images/bundle/projects/n8n-job-scout-cover",
      alt: "The workflow's 12 steps in order, from the schedule trigger through three filters to the Gemini scoring steps and the tracker",
    },
    hasCaseStudy: false,
  },
  {
    slug: "haribot",
    title: "HariBot",
    oneLiner:
      "Custom AI chatbot answering questions about my research and background, running on this site.",
    tags: ["OpenAI API", "Flask", "Render"],
    links: [
      { label: "Live demo", href: "https://hari-chatbot.onrender.com" },
      { label: "Code", href: "https://github.com/Hariprashad-Ravikumar/Hari-ChatBot", icon: "github" },
    ],
    cover: {
      mode: "video",
      mp4: "/video/haribot.mp4",
      webm: "/video/haribot.webm",
      poster: "/video/haribot-poster.jpg",
      alt: "Screen recording of the HariBot chat widget answering a question about Hariprashad Ravikumar",
      portrait: { width: 464, height: 720 },
    },
    hasCaseStudy: false,
  },
  {
    slug: "wd-aquarius",
    title: "WD Aquarius",
    oneLiner:
      '"Wildest Ideas" award, WD Intern Summit 2026 Hackathon: a browser-based 3D exploration game built with no game engine.',
    tags: ["Three.js", "WebGL", "TypeScript", "Vite"],
    links: [],
    cover: {
      mode: "photo",
      src: "/images/wd/hackathon-award",
      alt: '"Wildest Ideas" award poster from the Western Digital Intern Summit 2026 Hackathon',
      position: "30% 62%",
    },
    hasCaseStudy: false,
  },
  {
    slug: "neural-network-from-scratch",
    title: "Neural Network from Scratch",
    oneLiner: "Two-layer network in pure NumPy: ReLU + softmax, ~80% accuracy in 60 iterations. Reads handwritten digits, with backpropagation written by hand.",
    tags: ["NumPy", "Python"],
    links: [
      {
        label: "Code",
        href: "https://github.com/Hariprashad-Ravikumar/Neural-Network-from-Scratch-with-NumPy",
        icon: "github",
      },
    ],
    cover: {
      mode: "generated",
      src: "/images/bundle/projects/neural-network-cover",
      alt: "Five handwritten digits with the NumPy network's predictions: three correct and two wrong (a 7 read as 9, an 8 read as 5)",
    },
    hasCaseStudy: false,
  },
  {
    slug: "z2-lattice-monte-carlo",
    title: "Z₂ Lattice Gauge Monte Carlo",
    oneLiner:
      "Markov-chain Monte Carlo simulation of Z₂ lattice gauge theory, probing confinement via Wilson loops. Uses the Metropolis algorithm in several dimensions.",
    tags: ["Python", "Monte Carlo"],
    links: [
      {
        label: "Code",
        href: "https://github.com/Hariprashad-Ravikumar/Z2_LatticeGauge_Monte_Carlo_Simulation",
        icon: "github",
      },
    ],
    cover: {
      mode: "generated",
      src: "/images/bundle/projects/z2-lattice-cover",
      alt: "Wilson loop expectation value against loop area from the Z2 Monte Carlo, with an exponential area-law fit, f = 1.2334 plus or minus 0.0049",
    },
    hasCaseStudy: false,
  },
  {
    slug: "latex-cv-cicd",
    title: "Automated LaTeX CV CI/CD",
    oneLiner: "GitHub Actions pipeline compiling my LaTeX CV to PDF and deploying on every push.",
    tags: ["GitHub Actions", "LaTeX", "Bash"],
    links: [
      { label: "Code", href: "https://github.com/Hariprashad-Ravikumar/CV-GitHub-Actions-LaTeX-ci-cd", icon: "github" },
    ],
    cover: {
      mode: "generated",
      src: "/images/bundle/projects/latex-cv-cicd-cover",
      alt: "First page of the LaTeX CV next to the repository's list of successful GitHub Actions runs that build the PDF and deploy it to Pages",
    },
    hasCaseStudy: false,
  },
];
