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
};

/**
 * §10.4 grid data — the single source for the Projects grid. The plan lists
 * this as 8 separate .mdx files with front matter; kept as one typed array
 * instead since only 3 entries need long-form prose (that prose lives in
 * content/projects/*.mdx, §10.5) — same content, less plumbing.
 */
export const PROJECTS: Project[] = [
  {
    slug: "cost-aware-llm-router",
    title: "Cost-Aware Multi-Agent LLM Router",
    oneLiner:
      "Calibrated router that cuts LLM API cost 93.9% at accuracy parity (96.0% vs 92.0%, overlapping CIs) versus always calling the most capable model.",
    tags: ["FastAPI", "scikit-learn", "PostgreSQL", "Redis", "Docker"],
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
      alt: "Transformer Pretrained From Scratch cover graphic, with the model's grid of attention heads and its two induction heads lit",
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
      alt: "Cover graphic for distilling a 70B LLM into a 23 MB CPU model: a large grid of cells funnels into a small bright block",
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
      alt: "OpenGrammar cover graphic: lines of text with red and blue squiggly underlines and a small suggestion badge",
    },
    hasCaseStudy: true,
  },
  {
    slug: "open-overleaf",
    title: "Open-OverLeaf",
    oneLiner:
      "Open-source alternative to Overleaf™ that you host yourself: live PDF, real-time co-editing, comments and history, and co-authors sync through GitHub commits and pushes.",
    tags: ["TypeScript", "Yjs", "CodeMirror", "TeX Live", "Docker"],
    links: [
      { label: "Case study", href: "/projects/open-overleaf/" },
      { label: "Code", href: "https://github.com/Hariprashad-Ravikumar/Open-OverLeaf", icon: "github" },
    ],
    cover: {
      mode: "generated",
      src: "/images/bundle/projects/open-overleaf-cover",
      alt: "Open-OverLeaf cover graphic: a page of LaTeX source and a typeset page with arrows between them, above a git branch that merges back",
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
    links: [{ label: "Case study", href: "/projects/tmd-pipeline/" }],
    cover: {
      mode: "generated",
      src: "/images/bundle/projects/tmd-pipeline-cover",
      alt: "Lattice QCD TMD pipeline cover graphic",
    },
    hasCaseStudy: true,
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
    oneLiner: "Two-layer network in pure NumPy: ReLU + softmax, ~80% accuracy in 60 iterations.",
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
      alt: "Neural network from scratch cover graphic",
    },
    hasCaseStudy: false,
  },
  {
    slug: "z2-lattice-monte-carlo",
    title: "Z₂ Lattice Gauge Monte Carlo",
    oneLiner:
      "Markov-chain Monte Carlo simulation of Z₂ lattice gauge theory, probing confinement via Wilson loops.",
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
      alt: "Z2 lattice gauge Monte Carlo cover graphic",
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
      alt: "Automated LaTeX CV CI/CD pipeline cover graphic",
    },
    hasCaseStudy: false,
  },
];
