/**
 * The data behind the Map (the three-linked-dots button in the header).
 *
 * WORK is the set of things on this site that can prove a skill. SKILLS is
 * the set of skills, and every proof is an edge between the two. An edge
 * needs a sentence that is really on the page it links to: lib/skill-map.ts
 * looks each one up at build time and leaves the edge out if the sentence is
 * gone, so the map can't claim something the pages no longer say.
 *
 * OUTSIDE holds things job postings ask for that this site doesn't show. They
 * are what lets job match report gaps instead of only good news.
 *
 * Alias rules (used by lib/skill-match.ts): matching ignores case, treats
 * spaces and hyphens alike and allows a plural s. A leading "=" makes an
 * alias case-sensitive, for names that are also ordinary words (React, Go), and
 * a trailing "!" turns the plural off (regression, but not "catch regressions").
 */

export type WorkKind = "project" | "research" | "writing" | "record";

export type WorkItem = {
  id: string;
  title: string;
  /** Shorter name for the drawing. */
  short: string;
  kind: WorkKind;
  /** The page that holds its sentences, unless a proof says otherwise. */
  page: string;
};

/** q: a sentence on the page. s: a name in the project's own stack or tag list. */
export type Proof = { w: string; q?: string; s?: string; page?: string };

export type SkillEntry = {
  id: string;
  label: string;
  aliases: string[];
  proofs: Proof[];
  /** On the résumé's skills list under this name, with no project here yet. */
  listed?: string;
  /** Names of one family can stand in for each other in "X, Y or similar". */
  family?: string;
  /** How much the skill counts when picking what to read first (1 if absent). */
  weight?: number;
};

export type SkillGroup = { id: string; label: string; side: "left" | "right"; skills: SkillEntry[] };

/** near: the closest thing the site does show. listed: on the résumé list only. */
export type OutsideTerm = { label: string; aliases: string[]; near?: string; listed?: string; family?: string };

export const WORK: WorkItem[] = [
  { id: "router", title: "Cost-Aware Multi-Agent LLM Router", short: "LLM router", kind: "project", page: "/projects/cost-aware-llm-router/" },
  { id: "transformer", title: "Transformer Pretrained From Scratch", short: "Transformer from scratch", kind: "project", page: "/projects/transformer-pretraining-from-scratch/" },
  { id: "auditor", title: "AI Research Auditor", short: "AI Research Auditor", kind: "project", page: "/projects/ai-research-auditor/" },
  { id: "distill", title: "Distilling a 70B LLM into a 23 MB CPU Model", short: "70B LLM distilled to CPU", kind: "project", page: "/projects/llm-distill-cpu/" },
  { id: "drives", title: "Ranking Hard Drives by Failure Risk", short: "Drive failure ranking", kind: "project", page: "/projects/drive-failure-ranking/" },
  { id: "hamr", title: "Enterprise HAMR Simulator, Western Digital", short: "HAMR simulator, WD", kind: "project", page: "/projects/wd-internship-2026/" },
  { id: "tmd", title: "Lattice QCD TMD Pipeline", short: "Lattice QCD pipeline", kind: "research", page: "/projects/tmd-pipeline/" },
  { id: "edm", title: "Nucleon EDMs with Los Alamos", short: "Nucleon EDMs, LANL", kind: "research", page: "/research/" },
  { id: "overleaf", title: "Open-OverLeaf", short: "Open-OverLeaf", kind: "project", page: "/projects/open-overleaf/" },
  { id: "grammar", title: "OpenGrammar", short: "OpenGrammar", kind: "project", page: "/projects/opengrammar/" },
  { id: "skyglass", title: "Skyglass", short: "Skyglass", kind: "project", page: "/projects/skyglass/" },
  { id: "forecast", title: "AI-DataScience-Lab", short: "AI-DataScience-Lab", kind: "project", page: "/projects/ai-datascience-lab/" },
  { id: "planskill", title: "plan-with-me, a Claude Skill", short: "plan-with-me skill", kind: "project", page: "/projects/" },
  { id: "scout", title: "n8n AI Job Scout", short: "n8n AI Job Scout", kind: "project", page: "/projects/" },
  { id: "haribot", title: "HariBot", short: "HariBot", kind: "project", page: "/projects/" },
  { id: "aquarius", title: "WD Aquarius", short: "WD Aquarius", kind: "project", page: "/projects/wd-internship-2026/" },
  { id: "numpynn", title: "Neural Network from Scratch", short: "NumPy neural network", kind: "project", page: "/projects/" },
  { id: "z2", title: "Z₂ Lattice Gauge Monte Carlo", short: "Z₂ gauge Monte Carlo", kind: "project", page: "/projects/" },
  { id: "cvci", title: "Automated LaTeX CV CI/CD", short: "LaTeX CV pipeline", kind: "project", page: "/projects/" },
  { id: "papers", title: "Conformal algebra papers", short: "Conformal algebra papers", kind: "writing", page: "/publications/" },
  { id: "thesis", title: "PhD dissertation", short: "PhD dissertation", kind: "writing", page: "/publications/" },
  { id: "talks", title: "Talks", short: "Talks", kind: "record", page: "/talks/" },
  { id: "resume", title: "Résumé", short: "Résumé", kind: "record", page: "/resume/" },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "ml",
    label: "Machine learning",
    side: "left",
    skills: [
      {
        id: "machine-learning",
        label: "Machine learning",
        weight: 0.5,
        aliases: ["machine learning", "=ML", "=AI/ML", "ML models", "ML engineer", "machine learning models", "data science", "ML algorithms"],
        proofs: [
          { w: "tmd", q: "then symbolic regression (PySR) recovers a closed-form analytical expression." },
          { w: "router", q: "A logistic regression, fit on real labeled outcomes" },
          { w: "distill", q: "I trained a 22M-parameter encoder to copy those scores, shrank it to int8 with ONNX Runtime, and measured what it gains and what it gives up." },
          { w: "transformer", q: "A ~57M-non-embedding-parameter decoder-only transformer, pretrained from scratch in PyTorch" },
          { w: "forecast", q: "The app supports CSV uploads, visualizes trends, fits a scikit-learn regression model" },
          { w: "numpynn", q: "Two-layer network in pure NumPy: ReLU + softmax, ~80% accuracy in 60 iterations." },
          { w: "resume", q: "Supervised Machine Learning: Regression and Classification" },
        ],
      },
      {
        id: "pytorch",
        label: "PyTorch",
        family: "framework",
        aliases: ["pytorch", "torch.compile", "=torch"],
        proofs: [
          { w: "transformer", q: "each written as a raw nn.Module class. No AutoModel, no fine-tune of an existing checkpoint." },
          { w: "distill", q: "With padding masks, PyTorch's fast attention path turns off when attention dropout is on." },
        ],
      },
      {
        id: "scikit-learn",
        label: "scikit-learn",
        family: "framework",
        aliases: ["scikit-learn", "scikit learn", "sklearn", "sci-kit learn", "scikit"],
        proofs: [
          { w: "router", s: "scikit-learn" },
          { w: "forecast", q: "fits a scikit-learn regression model" },
        ],
      },
      { id: "tensorflow", label: "TensorFlow", family: "framework", aliases: ["tensorflow", "tensor flow", "=TF"], proofs: [], listed: "TensorFlow" },
      {
        id: "hugging-face",
        label: "Hugging Face",
        aliases: ["hugging face", "huggingface", "sentence-transformers", "HF transformers"],
        proofs: [
          { w: "transformer", s: "Hugging Face" },
          { w: "distill", s: "Hugging Face" },
          { w: "router", q: "an embedding model that re-downloaded from HuggingFace on every cold start" },
        ],
      },
      {
        id: "deep-learning",
        label: "Deep learning",
        aliases: ["deep learning", "neural network", "neural net", "deep neural networks", "deep learning frameworks", "=DNN"],
        proofs: [
          { w: "transformer", q: "RMSNorm, rotary position embeddings, causal self-attention, SwiGLU MLP, and a weight-tied embedding/output head" },
          { w: "distill", q: "I trained a 22M-parameter encoder to copy those scores" },
          { w: "numpynn", q: "Two-layer network in pure NumPy: ReLU + softmax" },
        ],
      },
      {
        id: "model-training",
        label: "Model training",
        aliases: ["model training", "training models", "train models", "training pipelines", "training runs", "training infrastructure", "pretraining", "pre-training", "pretrain", "train ML models", "training of models", "model training pipelines", "training stack", "mixed precision", "gradient accumulation", "checkpointing"],
        proofs: [
          { w: "transformer", q: "Trained on ~1B tokens of FineWeb-Edu with a custom byte-level BPE tokenizer, also trained from scratch" },
          { w: "distill", q: "256 tokens, 2 epochs, all on CPU. Training took about 42 minutes." },
        ],
      },
      {
        id: "regression",
        label: "Regression, classification",
        aliases: ["regression!", "classification", "logistic regression", "linear regression", "supervised learning", "classifier", "regression models", "classification models"],
        proofs: [
          { w: "router", q: "turns those four numbers into a calibrated probability" },
          { w: "distill", q: "TF-IDF on words and word pairs, with ridge regression on top." },
          { w: "forecast", q: "Version 1.0.0 (Beta) currently supports linear regression" },
          { w: "resume", q: "Supervised Machine Learning: Regression and Classification" },
        ],
      },
      {
        id: "boosting",
        label: "LightGBM",
        family: "framework",
        aliases: ["lightgbm", "gradient boosting", "gradient boosted", "decision tree", "decision tree learning", "tree-based models"],
        proofs: [{ w: "drives", q: "The model is LightGBM with shallow trees and early stopping on a validation set." }],
      },
      {
        id: "features",
        label: "Feature engineering",
        aliases: ["feature engineering", "feature generation", "feature extraction"],
        proofs: [{ w: "drives", q: "For each of the three counters that matter on these drives, the features describe its history" },
          { w: "router", q: "For every prompt, a single draft call to the cheap tier produces four measurable features:" }],
      },
      {
        id: "symbolic-regression",
        label: "Symbolic regression",
        aliases: ["symbolic regression", "pysr", "equation discovery"],
        proofs: [
          { w: "tmd", q: "then symbolic regression (PySR) recovers a closed-form analytical expression." },
          { w: "thesis", q: "PySR symbolic regression and a global fit carry the results to the light-cone limit." },
        ],
      },
      {
        id: "model-evaluation",
        label: "Model evaluation",
        aliases: [
          "model evaluation", "evaluation pipelines", "evaluation harness", "evaluation harnesses", "evals", "=eval", "evaluation frameworks", "evaluation framework",
          "benchmarks", "benchmarking models", "evaluation metrics", "offline evaluation", "evaluating models", "evaluate models", "regression detection",
          "LLM evaluation", "ablations", "ablation studies", "measure agent quality", "model validation", "structured evaluation pipelines", "test harnesses",
        ],
        proofs: [
          { w: "auditor", q: "By then those questions had shaped the code, so the final test uses 40 new ones about passages drawn at random." },
          { w: "router", q: "The real test is a fully disjoint 50-prompt holdout set the calibrator never touched" },
          { w: "distill", q: "The build fails if keep/drop F1 drops below 0.60." },
          { w: "planskill", q: "It passed 28 of 28 checks on three test tasks, against 10 of 28 without it." },
          { w: "transformer", q: "A full causal ablation sweep, every head in every layer, zeroed one at a time" },
        ],
      },
      {
        id: "calibration",
        label: "Model calibration",
        aliases: ["model calibration", "confidence calibration", "calibrated probabilities", "expected calibration error", "calibration"],
        proofs: [
          { w: "router", q: "A model that says \"90% confident\" should be right about 90% of the time it says that." },
          { w: "transformer", q: "A single temperature scalar was fit on one half of a held-out split and measured on the other, disjoint half" },
        ],
      },
      {
        id: "model-deployment",
        label: "Model deployment",
        aliases: [
          "model deployment", "=MLOps", "ML ops", "=AI/ML Ops", "model serving", "deploy models", "deploying models", "deploying ML models", "ML pipelines", "ML infrastructure",
          "machine learning pipelines", "productionize models", "productionizing models", "model inference", "ML systems", "inference", "machine learning operations", "ML platform",
        ],
        proofs: [
          { w: "router", q: "fixed by baking the model into the Docker image at build time" },
          { w: "distill", q: "GitHub Actions runs the unit tests and a quick eval of the int8 model on every push." },
          { w: "transformer", q: "The live demo runs the model entirely client-side via ONNX Runtime Web" },
        ],
      },
    ],
  },
  {
    id: "llm",
    label: "Language models",
    side: "left",
    skills: [
      {
        id: "llms",
        label: "LLMs",
        aliases: ["large language model", "=LLM", "language model", "generative AI", "=GenAI", "=Gen AI", "=Gen-AI", "foundation models", "language modeling", "LLM applications", "generative models"],
        proofs: [
          { w: "router", q: "A router that sits in front of multiple LLMs of different price and quality tiers and decides, per prompt, which tier should answer it." },
          { w: "transformer", q: "Trained on ~1B tokens of FineWeb-Edu" },
          { w: "distill", q: "I took 50,000 web pages that Llama-3-70B had already scored for educational value." },
          { w: "grammar", q: "Rewrites and tone come from a small language model through Ollama." },
          { w: "forecast", q: "summarizes the dataset using OpenAI's GPT-3.5 API" },
          { w: "haribot", q: "Custom AI chatbot answering questions about my research and background, running on this site." },
        ],
      },
      {
        id: "llm-apis",
        label: "LLM APIs",
        family: "llm",
        aliases: ["openai", "anthropic", "=Claude", "=Gemini", "LLM API", "GPT-4", "GPT-4o", "GPT-5", "=GPT", "LLM API integrations", "LLM providers", "chatgpt", "groq"],
        proofs: [
          { w: "router", q: "Swapping the assignments (Gemini to mid, Claude Sonnet 5 to capable, which really is priced above Gemini) flipped the result completely." },
          { w: "forecast", q: "summarizes the dataset using OpenAI's GPT-3.5 API" },
          { w: "haribot", s: "OpenAI API" },
          { w: "scout", s: "Gemini API" },
          { w: "resume", q: "Claude with the Anthropic API" },
        ],
      },
      {
        id: "agents",
        label: "AI agents",
        aliases: ["AI agent", "agentic", "LLM agents", "agent workflows", "multi-agent", "autonomous agents", "language-model agents", "agent orchestration", "agentic frameworks", "agents and automations", "agent skills", "multi-agent systems"],
        proofs: [
          { w: "auditor", q: "If what is left doesn't answer the question, the agent says what is missing and does not guess." },
          { w: "router", q: "a planner splits a request, specialist agents answer the parts in parallel, and a synthesizer puts them together" },
          { w: "planskill", q: "Agent skill that makes Claude read the codebase and ask design questions before it plans." },
        ],
      },
      {
        id: "langgraph",
        label: "LangGraph",
        family: "agentlib",
        aliases: ["langgraph"],
        proofs: [{ w: "router", q: "It is a LangGraph state graph of AI agents that share the same three model tiers" }, { w: "auditor", q: "It is a LangGraph state machine with a fixed limit on every retry loop." }],
      },
      {
        id: "vector-search",
        label: "RAG, vector search",
        family: "vector",
        aliases: ["=RAG", "retrieval-augmented", "retrieval augmented generation", "vector database", "vector db", "vector store", "vector search", "pgvector", "semantic search", "similarity search"],
        proofs: [{ w: "router", q: "Long-term memory stores past questions and answers as embeddings in pgvector, on the same Postgres database, and carries facts across conversations." }, { w: "auditor", q: "Hybrid search merges BM25 keywords, vector embeddings and a third ranking for passages that state a value." }],
      },
      {
        id: "hybrid-search",
        label: "Hybrid search, re-ranking",
        aliases: ["retrieval systems", "retrieval pipelines", "hybrid search", "re-ranking", "reranking"],
        proofs: [{ w: "auditor", q: "Hybrid search merges BM25 keywords, vector embeddings and a third ranking for passages that state a value. A cross-encoder then does the re-ranking." }],
      },
      {
        id: "mcp",
        label: "MCP servers",
        aliases: ["=MCP", "model context protocol"],
        proofs: [{ w: "auditor", q: "The same search and number checks are available to other AI apps as an MCP server with five read-only tools." }],
      },
      {
        id: "prompting",
        label: "Prompt engineering",
        aliases: ["prompt engineering", "prompt design", "prompting", "context engineering", "context management", "structured outputs", "structured output"],
        proofs: [
          { w: "planskill", q: "It passed 28 of 28 checks on three test tasks, against 10 of 28 without it." },
          { w: "router", q: "The prompt asks for a JSON array and nothing else." },
        ],
      },
      {
        id: "transformers",
        label: "Transformer models",
        aliases: ["transformer", "transformer architecture", "attention mechanisms", "=BERT", "transformer models", "model architecture"],
        proofs: [
          { w: "transformer", q: "RMSNorm, rotary position embeddings, causal self-attention, SwiGLU MLP, and a weight-tied embedding/output head" },
          { w: "distill", q: "Fine-tune all-MiniLM-L6-v2 (6 layers, 22M parameters) to predict the 0 to 5 score." },
        ],
      },
      {
        id: "fine-tuning",
        label: "Fine-tuning, distillation",
        aliases: ["fine-tuning", "fine tuning", "finetuning", "fine-tune", "finetune", "fine-tuned", "distillation", "knowledge distillation", "model distillation", "post-training"],
        proofs: [{ w: "distill", q: "Fine-tune all-MiniLM-L6-v2 (6 layers, 22M parameters) to predict the 0 to 5 score." }],
      },
      {
        id: "quantization",
        label: "Quantization, ONNX",
        aliases: ["quantization", "=ONNX", "onnx runtime", "model compression", "int8", "inference optimization", "model optimization", "optimize inference", "efficient inference", "edge inference"],
        proofs: [
          { w: "distill", q: "Export to ONNX, let ONNX Runtime fuse the graph, then quantize the weights to int8." },
          { w: "transformer", q: "The live demo runs the model entirely client-side via ONNX Runtime Web" },
        ],
      },
      {
        id: "interpretability",
        label: "Interpretability",
        aliases: ["interpretability", "explainability", "explainable AI", "interpretable", "mechanistic interpretability", "interpretable ML", "model explainability"],
        proofs: [
          { w: "transformer", q: "Two heads in layer 6 stand out clearly (prefix-matching scores 0.79 and 0.74)" },
          { w: "tmd", q: "then symbolic regression (PySR) recovers a closed-form analytical expression." },
        ],
      },
      {
        id: "nlp",
        label: "NLP, embeddings",
        aliases: ["=NLP", "natural language processing", "text classification", "embeddings", "embedding models", "tokenization", "text data", "natural language"],
        proofs: [
          { w: "auditor", q: "An entailment model reads the sentences that have no measurement in them." },
          { w: "router", q: "Cosine distance between the prompt's embedding" },
          { w: "distill", q: "Score every model on the 10,000 test pages." },
          { w: "transformer", q: "with a custom byte-level BPE tokenizer" },
          { w: "grammar", q: "Grammar and spelling come from LanguageTool." },
        ],
      },
      {
        id: "cost-latency",
        label: "Cost and latency tuning",
        aliases: ["latency", "low latency", "low-latency", "cost optimization", "inference cost", "cost-efficient", "cost management", "latency optimization", "throughput"],
        proofs: [
          { w: "router", q: "93.9% cheaper, no measurable quality loss." },
          { w: "distill", q: "Then time each one in a fresh process for load time, memory, latency and throughput." },
        ],
      },
    ],
  },
  {
    id: "data",
    label: "Data and statistics",
    side: "left",
    skills: [
      {
        id: "statistics",
        label: "Statistics",
        aliases: [
          "statistics", "statistical analysis", "statistical modeling", "statistical modelling", "statistical models", "statistical methods", "statistical inference", "statistical tests",
          "hypothesis testing", "statistical", "advanced statistics", "applied statistics", "confidence intervals", "statistical techniques", "test hypotheses",
        ],
        proofs: [
          { w: "hamr", q: "I designed statistical models to identify causal relationships in storage media performance metrics." },
          { w: "tmd", q: "Jackknife/bootstrap resampling quantifies uncertainty at every stage." },
          { w: "router", q: "The confidence intervals overlap, so this is not a statistically distinguishable difference at n = 50." },
          { w: "resume", q: "Google Advanced Data Analytics Professional Certificate" },
        ],
      },
      {
        id: "uncertainty",
        label: "Uncertainty quantification",
        aliases: ["uncertainty quantification", "error analysis", "uncertainty", "bootstrap", "jackknife", "resampling", "error estimation", "=UQ"],
        proofs: [
          { w: "tmd", q: "Jackknife/bootstrap resampling quantifies uncertainty at every stage." },
          { w: "router", q: "It applies the same discipline as propagating measurement uncertainty in experimental physics" },
        ],
      },
      {
        id: "bayesian",
        label: "Bayesian inference",
        aliases: ["bayesian", "bayesian inference", "bayesian statistics", "bayesian modeling", "bayesian methods"],
        proofs: [{ w: "tmd", q: "I also fit non-linear, high-dimensional models to the same data with Bayesian inference in Python." }],
      },
      {
        id: "monte-carlo",
        label: "Monte Carlo",
        aliases: ["monte carlo", "=MCMC", "stochastic simulation", "stochastic modeling", "markov chain"],
        proofs: [
          { w: "tmd", q: "produce terabytes of noisy Monte Carlo data that has to be turned into physics" },
          { w: "hamr", q: "I validated the model against Monte Carlo stochastic simulations and experimental spin-stand data" },
          { w: "z2", q: "Markov-chain Monte Carlo simulation of Z₂ lattice gauge theory, probing confinement via Wilson loops." },
        ],
      },
      {
        id: "numpy-scipy",
        label: "NumPy, SciPy",
        aliases: ["numpy", "scipy"],
        proofs: [
          { w: "numpynn", q: "Two-layer network in pure NumPy" },
          { w: "hamr", s: "NumPy/SciPy" },
        ],
      },
      { id: "pandas", label: "pandas", aliases: ["pandas"], proofs: [{ w: "drives", s: "pandas" }, { w: "forecast", s: "pandas" }] },
      {
        id: "forecasting",
        label: "Predictive modeling",
        aliases: ["forecasting", "predictive modeling", "predictive models", "predictive analytics", "prediction models", "forecast", "predictive"],
        proofs: [
          { w: "drives", q: "I built a model that ranks the flagged drives by how likely each one is to fail in the next 90 days." },
          { w: "hamr", q: "Engineers can now predict and reduce erasure computationally." },
          { w: "forecast", q: "A full-stack forecasting tool built to explore the complete data science pipeline end to end" },
        ],
      },
      {
        id: "data-pipelines",
        label: "Data pipelines",
        aliases: [
          "data pipeline", "data processing", "data processing pipelines", "data ingestion", "data preprocessing", "data workflows", "data engineering", "data cleaning", "production data pipelines",
          "parallel data processing", "data transformation", "cleanse data", "data collection", "data preparation",
        ],
        proofs: [
          { w: "tmd", q: "An end-to-end ML pipeline. Monte Carlo lattice data goes through GPU-accelerated CUDA C++ preprocessing" },
          { w: "forecast", q: "the complete data science pipeline end to end, from preprocessing to model deployment" },
          { w: "skyglass", q: "The sky data is built from the source catalogues by a Python script in the repo." },
        ],
      },
      {
        id: "large-datasets",
        label: "Terabyte-scale data",
        aliases: ["large datasets", "large data sets", "big data", "large-scale data", "large scale data", "data at scale", "massive datasets", "terabyte", "petabyte", "complex datasets", "large-scale datasets", "big data stores"],
        proofs: [
          { w: "tmd", q: "produce terabytes of noisy Monte Carlo data that has to be turned into physics" },
          { w: "edm", q: "to speed up multi-terabyte calculations of nucleon electric dipole moments (EDMs)" },
        ],
      },
      {
        id: "postgres",
        label: "SQL, PostgreSQL",
        family: "store",
        aliases: ["=SQL", "sql queries", "postgresql", "postgres", "sqlite", "=RDBMS", "relational databases", "sqlalchemy", "databases"],
        proofs: [
          { w: "router", q: "with Postgres logging every routing decision" },
          { w: "drives", q: "I used SQL in DuckDB to turn several gigabytes of daily readings into one row per flagged drive per month" },
          { w: "overleaf", q: "SQLite through Node's built-in node:sqlite for accounts and sharing" },
        ],
      },
      {
        id: "visualization",
        label: "Data visualization",
        aliases: ["data visualization", "data visualisation", "dashboards", "interactive dashboards", "visualization", "visualizations", "visualisation", "data visualizations", "interactive data visualizations", "=GUI", "GUI design"],
        proofs: [
          { w: "hamr", q: "Plotly renders DC-SNR and other recording metrics interactively." },
          { w: "forecast", q: "The app supports CSV uploads, visualizes trends" },
        ],
      },
    ],
  },
  {
    id: "hpc",
    label: "GPU and HPC",
    side: "right",
    skills: [
      {
        id: "gpu",
        label: "CUDA, GPU computing",
        aliases: ["=CUDA", "GPU", "GPU computing", "GPU programming", "GPU acceleration", "GPU-accelerated", "graphics processing unit", "GPU kernels", "=Triton", "GPU clusters"],
        proofs: [
          { w: "edm", q: "I develop and optimize parallelized C++ CUDA kernels on HPC clusters" },
          { w: "tmd", q: "Monte Carlo lattice data goes through GPU-accelerated CUDA C++ preprocessing" },
          { w: "transformer", q: "A hand-written Triton kernel (forward and backward) for RMSNorm, correctness and gradient-verified against the PyTorch reference" },
          { w: "resume", q: "Fundamentals of Accelerated Computing with CUDA Python" },
        ],
      },
      {
        id: "hpc-slurm",
        label: "HPC clusters, Slurm",
        aliases: ["=HPC", "high performance computing", "high-performance computing", "slurm", "supercomputing", "supercomputer", "=NERSC", "compute clusters", "cluster computing"],
        proofs: [
          { w: "tmd", q: "They run on Perlmutter as Slurm job arrays, one job per gauge configuration, and write HDF5." },
          { w: "edm", q: "parallelized C++/CUDA kernels on NERSC Perlmutter with custom SLURM workflows", page: "/resume/" },
        ],
      },
      {
        id: "parallel",
        label: "Parallel computing",
        aliases: ["parallel computing", "parallel processing", "parallel programming", "parallelization", "parallelized", "multithreading", "multi-threading", "concurrency", "highly parallel"],
        proofs: [
          { w: "edm", q: "I develop and optimize parallelized C++ CUDA kernels on HPC clusters" },
          { w: "hamr", q: "with a parallel worker pool computing sweeps simultaneously" },
        ],
      },
      {
        id: "performance",
        label: "Performance tuning",
        aliases: [
          "performance optimization", "performance tuning", "performance engineering", "profiling", "optimize performance", "low-level optimization", "low-level optimizations", "code optimization",
          "performance tuning/optimization", "optimizing performance", "high-performance", "performance analysis",
        ],
        proofs: [
          { w: "tmd", q: "CUDA C++ preprocessing (10× faster than the CPU pipeline it replaced)" },
          { w: "distill", q: "Setting it to 0 took a step from about 2.7 s to 0.9 s." },
          { w: "transformer", q: "The Triton kernel measured 6.6% slower, not faster." },
        ],
      },
      { id: "mpi", label: "MPI, OpenMP", aliases: ["=MPI", "openmp"], proofs: [], listed: "MPI" },
    ],
  },
  {
    id: "languages",
    label: "Languages",
    side: "right",
    skills: [
      {
        id: "python",
        label: "Python",
        family: "lang",
        weight: 0.5,
        aliases: ["python", "python3"],
        proofs: [
          { w: "auditor", s: "Python" },
          { w: "hamr", q: "A modular Python physics and statistical library backs the frontend, calculating these metrics in parallel." },
          { w: "router", s: "Python" },
          { w: "transformer", s: "Python" },
          { w: "tmd", s: "Python" },
          { w: "skyglass", q: "The sky data is built from the source catalogues by a Python script in the repo." },
          { w: "numpynn", s: "Python" },
          { w: "z2", s: "Python" },
        ],
      },
      {
        id: "cpp",
        label: "C++",
        family: "lang",
        aliases: ["c++", "c/c++", "cpp", "modern c++"],
        proofs: [
          { w: "edm", q: "I develop and optimize parallelized C++ CUDA kernels on HPC clusters" },
          { w: "tmd", q: "GPU-accelerated CUDA C++ cutting processing time 10×" },
        ],
      },
      {
        id: "typescript",
        label: "TypeScript, JavaScript",
        family: "lang",
        aliases: ["typescript", "javascript", "=TypeScripts", "=JS", "=TS", "ES6", "=JavaScript/TypeScript"],
        proofs: [
          { w: "overleaf", q: "The server is TypeScript on Node.js 22" },
          { w: "grammar", q: "It's plain JavaScript modules on Manifest V3, with no build step and no runtime dependencies." },
          { w: "aquarius", q: "HTML / CSS / JavaScript / TypeScript for a custom sci-fi HUD" },
        ],
      },
      { id: "kotlin", label: "Kotlin", family: "lang", aliases: ["kotlin"], proofs: [{ w: "skyglass", q: "core is plain Kotlin with no Android code: catalogues, astronomy, the stereographic projection, the renderer, search and object details." }] },
      { id: "lua", label: "Lua", family: "lang", aliases: ["=Lua"], proofs: [{ w: "tmd", q: "The observables come from lattice measurements that I wrote as QLUA (Lua) scripts" }] },
      { id: "bash", label: "Bash", family: "lang", aliases: ["=Bash", "=bash", "shell scripting", "shell scripts", "bash scripting"], proofs: [{ w: "cvci", s: "Bash" }] },
      {
        id: "mathematica",
        label: "Mathematica",
        family: "lang",
        aliases: ["mathematica", "wolfram", "symbolic computation", "symbolic math", "computer algebra"],
        proofs: [{ w: "papers", q: "I use Mathematica symbolic computation on HPC clusters to analyze algebraic structures", page: "/research/" }],
      },
      {
        id: "latex",
        label: "LaTeX",
        aliases: ["=LaTeX", "=LATEX", "=Latex"],
        proofs: [
          { w: "overleaf", q: "a LaTeX editor that you run yourself" },
          { w: "cvci", q: "GitHub Actions pipeline compiling my LaTeX CV to PDF and deploying on every push." },
        ],
      },
    ],
  },
  {
    id: "web",
    label: "Backend and web",
    side: "right",
    skills: [
      {
        id: "flask-fastapi",
        label: "FastAPI, Flask",
        family: "backend",
        aliases: ["fastapi", "=Flask", "=flask", "python backend", "python web frameworks", "backend development", "backend services", "back-end development"],
        proofs: [
          { w: "auditor", q: "FastAPI serves the viewer" },
          { w: "router", q: "It runs as a FastAPI service" },
          { w: "forecast", q: "Backend (Flask) hosted on Microsoft Azure App Service" },
          { w: "haribot", s: "Flask" },
        ],
      },
      {
        id: "apis",
        label: "API design",
        aliases: ["REST API", "RESTful API", "=REST", "RESTful", "API design", "API development", "=APIs", "web services", "building APIs", "RESTful services"],
        proofs: [
          { w: "hamr", q: "We packaged the app as a PyPI-installable Python library with a clean API" },
          { w: "overleaf", q: "Express for the API, ws for websockets" },
          { w: "router", q: "against the live /route endpoint" },
        ],
      },
      {
        id: "react",
        label: "React",
        family: "frontend",
        aliases: ["=React", "react.js", "reactjs", "=React.JS"],
        proofs: [
          { w: "overleaf", q: "The browser app is React with Vite, CodeMirror 6 through y-codemirror.next, and pdf.js." },
                  ],
      },
      {
        id: "node",
        label: "Node.js, WebSockets",
        family: "backend",
        aliases: ["node.js", "nodejs", "=Node", "websocket", "=CRDT", "real-time collaboration", "express.js"],
        proofs: [{ w: "overleaf", q: "Each open text file is a Yjs document that the server keeps in step with the file on disk and with every connected browser, using the y-websocket protocol." }],
      },
      {
        id: "dash-plotly",
        label: "Plotly, Matplotlib",
        family: "charts",
        aliases: ["plotly", "=Dash", "plotly dash", "matplotlib"],
        proofs: [{ w: "forecast", s: "Matplotlib" }, { w: "hamr", q: "I shipped a full-stack enterprise physics engine using Dash and Plotly." }],
      },
      {
        id: "redis",
        label: "Redis",
        family: "store",
        aliases: ["redis", "caching"],
        proofs: [{ w: "router", q: "Redis caching repeated prompts" }],
      },
      {
        id: "n8n",
        label: "n8n, automation",
        aliases: ["=n8n", "=N8N", "workflow automation", "AI automation", "=Zapier or n8n"],
        proofs: [
          { w: "scout", q: "n8n workflow that pulls openings from company job boards every 12 hours, filters them with plain rules, and has Gemini score only the ones worth reading." },
          { w: "router", q: "workflow sent every prompt to a Groq-hosted classifier" },
        ],
      },
      {
        id: "full-stack",
        label: "Full-stack apps",
        aliases: ["full-stack", "full stack", "fullstack", "web applications", "web application", "web apps", "web development", "internal tools", "across the stack"],
        proofs: [
          { w: "hamr", q: "I built and deployed a full-stack enterprise physics simulator using Dash." },
          { w: "overleaf", q: "The browser app is React with Vite" },
          { w: "forecast", q: "A full-stack forecasting tool" },
        ],
      },
      {
        id: "production",
        label: "Production systems",
        weight: 0.5,
        aliases: [
          "production systems", "production environment", "production-ready", "production-grade", "production standards", "system reliability", "pipeline reliability", "reliability and", "efficiency and reliability", "fault tolerance", "fault-tolerant", "high availability", "production software",
          "production code", "production experience", "circuit breaker", "rate limiting", "retries", "shipping production", "robust systems", "reliable systems",
        ],
        proofs: [
          { w: "router", q: "Two bugs only showed up once this actually ran on Cloud Run, not in local testing" },
          { w: "hamr", q: "use the simulation app in daily production" },
        ],
      },
      {
        id: "android",
        label: "Android",
        aliases: ["=Android", "jetpack compose", "mobile development", "mobile apps", "mobile applications", "android sdk"],
        proofs: [{ w: "skyglass", q: "Jetpack Compose draws the controls, and the rotation sensor drives Point mode." }],
      },
      {
        id: "webgl",
        label: "Three.js, WebGL",
        aliases: ["three.js", "threejs", "webgl", "computer graphics", "3D rendering", "3D graphics"],
        proofs: [
          { w: "aquarius", q: "Three.js / WebGL for real-time 3D rendering" },
          { w: "skyglass", q: "The renderer draws through a small Painter interface, so the same code runs on the phone and on a desktop JVM." },
        ],
      },
    ],
  },
  {
    id: "devops",
    label: "Cloud and delivery",
    side: "right",
    skills: [
      {
        id: "docker",
        label: "Docker",
        aliases: ["docker", "containers", "containerization", "containerized", "containerised", "docker compose"],
        proofs: [
          { w: "auditor", q: "one Docker Compose command starts it with a local model" },
          { w: "router", q: "fixed by baking the model into the Docker image at build time" },
          { w: "overleaf", q: "CI also builds the Docker image and compiles every template inside it." },
          { w: "grammar", q: "Then start LanguageTool with Docker." },
        ],
      },
      {
        id: "kubernetes",
        label: "Kubernetes",
        aliases: ["kubernetes", "k8s", "=GKE", "=EKS", "=AKS"],
        proofs: [{ w: "hamr", q: "We packaged it as a modular Python library and deployed it on Kubernetes via Jenkins CI/CD." }],
      },
      {
        id: "ci-cd",
        label: "CI/CD",
        family: "ci",
        aliases: ["ci/cd", "=CI", "=CICD", "=CI / CD", "continuous integration", "continuous delivery", "continuous deployment", "github actions", "jenkins", "=DevOps", "ci/cd pipelines", "build pipelines"],
        proofs: [
          { w: "auditor", q: "GitHub Actions runs 123 tests on every push, starts the app from a fresh clone, and recomputes the published numbers from the raw model outputs." },
          { w: "hamr", q: "We packaged it as a modular Python library and deployed it on Kubernetes via Jenkins CI/CD." },
          { w: "distill", q: "GitHub Actions runs the unit tests and a quick eval of the int8 model on every push." },
          { w: "skyglass", q: "GitHub Actions runs the engine tests, builds the APK, starts the app on an Android 14 emulator and saves screenshots on every push." },
          { w: "grammar", q: "CI runs lint, a manifest check and the tests on Node 22 and 24." },
          { w: "overleaf", q: "1,322 tests passed on version 0.3.0, and they run on every push, on Node 22 and 24." },
          { w: "forecast", q: "GitHub Actions builds the backend and deploys it to Azure on every push." },
          { w: "cvci", q: "GitHub Actions pipeline compiling my LaTeX CV to PDF and deploying on every push." },
        ],
      },
      {
        id: "google-cloud",
        label: "Google Cloud",
        family: "cloud",
        aliases: ["google cloud", "=GCP", "cloud run", "google cloud platform"],
        proofs: [
          { w: "router", q: "Two bugs only showed up once this actually ran on Cloud Run, not in local testing" },
          { w: "transformer", q: "The GPU was a Google Cloud Spot VM, which can be taken away at any moment." },
        ],
      },
      {
        id: "azure",
        label: "Azure",
        family: "cloud",
        aliases: ["=Azure", "microsoft azure"],
        proofs: [{ w: "forecast", q: "Backend (Flask) hosted on Microsoft Azure App Service" }],
      },
      { id: "aws", label: "AWS", family: "cloud", aliases: ["=AWS", "amazon web services", "=EC2", "=S3", "aws lambda"], proofs: [], listed: "AWS" },
      {
        id: "monitoring",
        label: "Monitoring",
        family: "monitoring",
        aliases: ["observability", "prometheus", "grafana", "alerting", "logging", "telemetry", "monitoring stacks", "system monitoring", "monitoring systems", "monitoring tools", "application monitoring", "monitoring and alerting", "logging and monitoring"],
        proofs: [
          { w: "router", q: "Prometheus collects request counts, latency, cost and the tier chosen, and a Grafana dashboard plots them." },
        ],
      },
      {
        id: "testing",
        label: "Automated testing",
        aliases: ["unit testing", "unit tests", "automated testing", "automated tests", "integration testing", "integration tests", "test automation", "well-tested", "load testing", "performance testing", "testing frameworks", "software testing", "end-to-end testing", "regression testing", "regression tests"],
        proofs: [
          { w: "overleaf", q: "The sync tests start two separate Open-OverLeaf servers and pass a paper back and forth through one bare repository" },
          { w: "grammar", q: "74 unit tests cover the LanguageTool client, the style rules, citations, tone, the dictionary, settings and a jsdom run of the content script." },
          { w: "skyglass", q: "The engine's 85 tests check it against published events." },
          { w: "router", q: "A concurrency test (Locust, 8 concurrent users, 45 seconds, against the live /route endpoint) produced 86 requests with zero client-visible failures." },
        ],
      },
      {
        id: "git",
        label: "Git, open source",
        weight: 0.5,
        aliases: ["=Git", "=git", "github", "version control", "open source", "open-source", "source control", "gitlab"],
        proofs: [
          { w: "overleaf", q: "Every project is a git working tree on the server." },
          { w: "grammar", q: "OpenGrammar is a free, open-source writing assistant for Chrome that runs on your own computer." },
          { w: "skyglass", q: "Skyglass is a free, open-source planetarium for Android." },
        ],
      },
    ],
  },
  {
    id: "science",
    label: "Science and communication",
    side: "right",
    skills: [
      {
        id: "physics-modeling",
        label: "Physics-based modeling",
        weight: 0.6,
        aliases: ["physics", "physics-based", "physics-based simulation", "physics-based modeling", "mathematical modeling", "mathematical modelling", "first principles", "applied mathematics", "analytical modeling", "physical modeling"],
        proofs: [
          { w: "hamr", q: "I derived a closed-form analytical model of grain magnetization dynamics from first principles" },
          { w: "papers", q: "Interpolating conformal algebra in (1+1) dimensions between the instant form and the light-front form of relativistic dynamics." },
          { w: "skyglass", q: "Positions include light travel time, aberration, precession, nutation and parallax from your own spot on Earth" },
          { w: "thesis", q: "A lattice QCD calculation of how the isovector (u−d) Sivers shift depends on the quark momentum fraction x" },
        ],
      },
      {
        id: "simulation",
        label: "Scientific computing",
        aliases: ["scientific computing", "simulation", "numerical simulation", "numerical methods", "computational physics", "numerical modeling", "computational modeling", "numerical analysis", "computational science", "simulations"],
        proofs: [
          { w: "hamr", q: "Engineers use the tool to run real-time parameter sweeps, compare simulation runs side by side" },
          { w: "tmd", q: "produce terabytes of noisy Monte Carlo data that has to be turned into physics" },
          { w: "edm", q: "to speed up multi-terabyte calculations of nucleon electric dipole moments (EDMs)" },
          { w: "z2", q: "Markov-chain Monte Carlo simulation of Z₂ lattice gauge theory" },
        ],
      },
      {
        id: "recording",
        label: "Magnetic recording",
        aliases: ["=HAMR", "magnetic recording", "hard disk drive", "=HDD", "data storage devices", "storage media", "storage technology", "recording media", "magnetics"],
        proofs: [
          { w: "hamr", q: "The team needed to understand write behavior across multiple write cycles to reduce adjacent track erasure (ATI and xTI) in high-density storage" },
          { w: "talks", q: "Analytical Model for Log-Linearity of Write Temperature with Number of Writes" },
        ],
      },
      {
        id: "qft",
        label: "Quantum field theory",
        aliases: ["quantum field theory", "lattice QCD", "particle physics", "theoretical physics", "quantum mechanics", "high energy physics", "nuclear physics", "=QCD"],
        proofs: [
          { w: "thesis", q: "A lattice QCD calculation of how the isovector (u−d) Sivers shift depends on the quark momentum fraction x" },
          { w: "papers", q: "Physical Review D 113, 096018. American Physical Society." },
          { w: "tmd", q: "Lattice QCD calculations of Transverse Momentum Dependent parton distributions (TMDs)" },
          { w: "edm", q: "multi-terabyte calculations of nucleon electric dipole moments (EDMs)" },
          { w: "z2", q: "Markov-chain Monte Carlo simulation of Z₂ lattice gauge theory" },
          { w: "talks", q: "First Principles Lattice QCD Calculations of nEDMs" },
        ],
      },
      {
        id: "published-research",
        label: "Published research",
        aliases: [
          "peer-reviewed", "peer reviewed", "publications", "publication record", "published research", "published machine learning research", "research papers", "scientific publications", "scientific research", "research experience",
          "research projects", "conduct research", "scientific experiments", "research background", "publish", "whitepapers", "independent research", "methodology research",
        ],
        proofs: [
          { w: "papers", q: "Physical Review D 113, 096018. American Physical Society." },
          { w: "thesis", q: "PhD dissertation, Department of Physics, New Mexico State University." },
          { w: "hamr", q: "We are preparing the core models and research findings for a peer-reviewed publication." },
        ],
      },
      {
        id: "communication",
        label: "Presenting, teaching",
        weight: 0.2,
        aliases: [
          "communication skills", "written and verbal communication", "verbal and written communication", "oral and written communication", "presentation skills", "presentations", "presenting", "communicates", "communicate",
          "technical communication", "teaching", "tutoring", "communication", "explain complex", "public speaking",
        ],
        proofs: [
          { w: "talks", q: "Presented to 50+ senior technologists, subject matter experts, and PhD interns" },
          { w: "hamr", q: "I presented my results to the wider team and my simulation research at the PhD Expo." },
          { w: "resume", q: "Led undergraduate physics labs, discussion sections, and tutoring for physics courses (Electromagnetism and Mechanics)." },
        ],
      },
      {
        id: "cross-functional",
        label: "Cross-functional work",
        weight: 0.2,
        aliases: ["cross-functional", "cross functional", "cross-functional teams", "cross-functionally", "stakeholders", "collaborate with engineers", "multiple teams", "cross-functional collaboration"],
        proofs: [
          { w: "hamr", q: "I collaborated with material scientists and test engineers to optimize the design and fabrication of next-generation magnetic recording media." },
          { w: "talks", q: "Presented to 30+ sputtering engineers, material scientists, test engineers, and R&D engineers" },
        ],
      },
      {
        id: "phd",
        label: "PhD in physics",
        weight: 0.2,
        aliases: ["=PhD", "=Ph.D.", "=Ph.D", "=PHD", "doctorate", "doctoral degree", "advanced degree", "postgraduate degree", "graduate degree", "master's degree", "masters degree", "=Master's", "=Masters", "=MS or PhD", "=M.S.", "quantitative field", "scientific subject", "bachelor's degree", "bachelors degree", "=Bachelor's", "=Bachelors", "=BS/MS", "=BS in", "=B.S. in", "=BA/BS", "=BS or", "=MS in", "=MS or", "=M.S. in"],
        proofs: [
          { w: "resume", q: "PhD Physics" },
          { w: "thesis", q: "PhD dissertation, Department of Physics, New Mexico State University." },
        ],
      },
    ],
  },
];

/**
 * What postings ask for that this site doesn't show. "near" points at the
 * closest skill that is here; a posting that names the term gets it under
 * "Partly", worded as the closest thing and never as a match.
 */
export const OUTSIDE: OutsideTerm[] = [
  // On the résumé's skills list only
  { label: "Numba", aliases: ["=Numba", "=numba"], listed: "Numba" },
  { label: "Physics-informed ML", aliases: ["physics-informed", "physics informed", "=PINN", "=SciML", "scientific machine learning"], listed: "Physics-Informed ML" },
  { label: "Multi-GPU", aliases: ["multi-gpu", "multiple GPUs"], listed: "Multi-GPU" },

  // Databases and data platforms
  { label: "MySQL and SQL Server", aliases: ["=T-SQL", "=PL/SQL", "mysql", "mariadb", "sql server", "oracle database"], near: "postgres", family: "store" },
  { label: "Snowflake", aliases: ["=Snowflake", "snowpark", "snowpipe"], family: "store" },
  { label: "BigQuery", aliases: ["bigquery"], family: "store" },
  { label: "Redshift", aliases: ["redshift"], family: "store" },
  { label: "Databricks", aliases: ["databricks", "delta lake"], family: "store" },
  { label: "Spark", aliases: ["=Spark", "apache spark", "pyspark", "spark streaming"] },
  { label: "Hadoop", aliases: ["hadoop", "=HDFS", "mapreduce", "=Hive", "=Presto", "=Trino"] },
  { label: "Kafka", aliases: ["kafka", "=Pulsar", "=Kinesis", "=Flink", "apache flink", "=Pub/Sub"] },
  { label: "Stream processing", aliases: ["stream processing", "streaming data", "streaming patterns", "streaming pipelines", "real-time data", "streaming ingestion", "event-driven", "event driven"] },
  { label: "Airflow", aliases: ["airflow", "=Dagster", "=Prefect", "=Luigi", "workflow orchestration"] },
  { label: "dbt", aliases: ["=dbt", "=DBT"] },
  { label: "ETL", aliases: ["=ETL", "=ELT", "=ETL/ELT"], near: "data-pipelines" },
  { label: "Data warehousing", aliases: ["data warehouse", "data warehousing", "data lake", "lakehouse", "data marts", "data platforms", "data platform"] },
  { label: "Data modeling", aliases: ["data modeling", "data modelling", "data models", "dimensional modeling", "data vault", "star schema", "schema design", "database design", "schema evolution"] },
  { label: "Data governance", aliases: ["data governance", "data quality", "data lineage", "data contracts", "master data"] },
  { label: "MongoDB", aliases: ["mongodb", "nosql", "dynamodb", "cassandra", "firestore"], family: "store" },
  { label: "Elasticsearch", aliases: ["elasticsearch", "opensearch", "=ELK", "=Splunk"], family: "monitoring" },
  { label: "Neo4j", aliases: ["neo4j", "graph database", "knowledge graph"] },
  { label: "Data mining", aliases: ["data mining", "data-mining"], near: "statistics" },

  // Business intelligence
  { label: "Tableau", aliases: ["tableau"], near: "dash-plotly", family: "charts" },
  { label: "Power BI", aliases: ["power bi", "powerbi"], near: "dash-plotly", family: "charts" },
  { label: "Looker", aliases: ["=Looker", "looker studio", "=Superset", "=Metabase"], near: "dash-plotly", family: "charts" },
  { label: "Excel", aliases: ["=Excel", "microsoft excel", "ms excel", "=VBA", "google sheets"] },
  { label: "Business intelligence", aliases: ["business intelligence", "=BI tools", "=KPI", "=KPIs"], near: "visualization" },

  // LLM applications
  { label: "Pinecone and similar", aliases: ["=Pinecone", "=Weaviate", "=Milvus", "=Qdrant", "=Chroma", "=FAISS"], near: "vector-search", family: "vector" },
  { label: "Tool calling", aliases: ["tool use", "tool calling", "function calling"], near: "agents" },
  { label: "LangChain", aliases: ["langchain", "llamaindex", "crewai", "autogen", "semantic kernel", "claude agent sdk", "openai agents sdk"], near: "langgraph", family: "agentlib" },
  { label: "LLM observability", aliases: ["=Langfuse", "=LangSmith", "opentelemetry", "AI observability", "=Phoenix", "=Braintrust", "llm observability"] },
  { label: "RLHF", aliases: ["=RLHF", "=DPO", "=PPO", "=GRPO", "preference tuning"] },
  { label: "LoRA", aliases: ["=LoRA", "=QLoRA", "=PEFT"], near: "fine-tuning" },
  { label: "vLLM", aliases: ["=vLLM", "=TensorRT", "tensorrt-llm", "=TGI", "=SGLang", "triton inference server", "llm serving", "llm serving infrastructure"], near: "quantization" },

  // Machine learning
  { label: "JAX", aliases: ["=JAX", "=Jax", "=Flax"], near: "pytorch", family: "framework" },
  { label: "Keras", aliases: ["=Keras", "=keras"], near: "deep-learning", family: "framework" },
  { label: "XGBoost", aliases: ["xgboost", "catboost", "random forest"], near: "boosting", family: "framework" },
  { label: "Clustering", aliases: ["clustering", "unsupervised learning", "k-means", "dimensionality reduction"], near: "scikit-learn" },
  { label: "Reinforcement learning", aliases: ["reinforcement learning", "=RL"] },
  { label: "Computer vision", aliases: ["computer vision", "image processing", "opencv", "image classification", "object detection", "image segmentation"] },
  { label: "Recommender systems", aliases: ["recommender system", "recommendation system", "recommendation engine", "ranking models", "personalization"] },
  { label: "Speech", aliases: ["speech recognition", "text-to-speech", "=ASR", "=TTS", "audio models"] },
  { label: "Diffusion models", aliases: ["diffusion models", "stable diffusion", "image generation", "video generation", "=GANs"] },
  { label: "Time series", aliases: ["time series", "time-series", "=ARIMA", "anomaly detection"], near: "forecasting" },
  { label: "Causal inference", aliases: ["causal inference", "causal modeling", "=uplift modeling"], near: "statistics" },
  { label: "Experiment design, A/B tests", aliases: ["a/b test", "a/b testing", "ab testing", "online experiments", "experimentation", "experiment design", "design of experiments", "=DOE"], near: "statistics" },
  { label: "Feature stores", aliases: ["feature store", "feature serving", "=Feast"] },
  { label: "MLflow", aliases: ["mlflow", "weights & biases", "weights and biases", "=W&B", "experiment tracking", "model registry", "kubeflow", "=DVC", "=ClearML"] },
  { label: "SageMaker", aliases: ["sagemaker"] },
  { label: "Vertex AI", aliases: ["vertex ai"], near: "google-cloud" },
  { label: "Bedrock", aliases: ["=Bedrock", "amazon bedrock", "aws bedrock"], near: "llm-apis", family: "llm" },
  { label: "Data drift", aliases: ["data drift", "model drift", "drift detection", "model monitoring", "model performance monitoring"] },
  { label: "Optimization methods", aliases: ["operations research", "linear programming", "convex optimization", "=Gurobi", "=CPLEX"] },

  // Large-scale training and systems
  { label: "Distributed training", aliases: ["distributed training", "=DDP", "=FSDP", "deepspeed", "megatron", "model parallelism", "data parallelism", "model/data parallelism", "model parallelization", "distributed optimizers", "multi-node", "large-scale training", "=Horovod"], near: "model-training" },
  { label: "Distributed systems", aliases: ["distributed systems", "distributed computing", "distributed system", "=Ray", "=Dask"], near: "parallel" },
  { label: "Optimizer research", aliases: ["optimizer development", "optimizer ablations", "optimizer design"] },
  { label: "Compilers", aliases: ["compiler", "=LLVM", "=MLIR", "=XLA", "=TVM"] },
  { label: "ROCm", aliases: ["=ROCm", "=HIP", "=SYCL", "=OpenCL"] },
  { label: "OS internals", aliases: ["OS internals", "operating systems", "kernel development", "embedded systems", "firmware", "=RTOS", "device drivers"] },
  { label: "Computer architecture", aliases: ["computer architecture", "=FPGA", "=ASIC", "verilog", "systemverilog", "=RTL", "chip design", "=VLSI"] },

  // Languages
  { label: "R", aliases: ["=R", "=RStudio", "tidyverse"], family: "lang" },
  { label: "Java", aliases: ["=Java", "=java", "spring boot", "=JVM"], family: "lang" },
  { label: "Scala", aliases: ["=Scala", "=scala"], family: "lang" },
  { label: "Go", aliases: ["=Go", "golang"], family: "lang" },
  { label: "Rust", aliases: ["=Rust"], family: "lang" },
  { label: "Julia", aliases: ["=Julia"], family: "lang" },
  { label: "MATLAB", aliases: ["matlab", "simulink"], near: "numpy-scipy", family: "lang" },
  { label: "Fortran", aliases: ["fortran"], family: "lang" },
  { label: "C# and .NET", aliases: ["c#", ".net", "asp.net"], family: "lang" },
  { label: "Swift and iOS", aliases: ["=Swift", "swiftui", "=iOS", "uikit", "objective-c", "=Xcode", "core data", "app store"] },
  { label: "Ruby", aliases: ["=Ruby", "ruby on rails", "=Rails"], family: "lang" },
  { label: "PHP", aliases: ["=PHP", "laravel", "wordpress"], family: "lang" },
  { label: "SAS", aliases: ["=SAS", "=SPSS", "=Stata"] },
  { label: "Domain-specific languages", aliases: ["domain-specific language", "=DSL"] },

  // Web and backend
  { label: "Next.js", aliases: ["next.js", "nextjs", "=Next.JS"], near: "react" },
  { label: "Vue or Angular", aliases: ["=Vue", "vue.js", "=Angular", "angularjs", "=Svelte"], near: "react", family: "frontend" },
  { label: "React Native", aliases: ["react native", "=Flutter"] },
  { label: "Django", aliases: ["django"], near: "flask-fastapi", family: "backend" },
  { label: "GraphQL", aliases: ["graphql"], near: "apis" },
  { label: "gRPC", aliases: ["=gRPC", "protobuf", "protocol buffers"] },
  { label: "Microservices", aliases: ["microservice", "microservices architecture", "service-oriented"] },
  { label: "Message queues", aliases: ["rabbitmq", "message queue", "=SQS", "=Celery", "message broker"] },
  { label: "System design", aliases: ["system design", "software architecture", "systems architecture"], near: "production" },
  { label: "UI and UX design", aliases: ["=UX", "=UI/UX", "=Figma", "user research", "wireframes", "visual design", "user interface design"] },

  // Cloud and infrastructure
  { label: "Terraform", aliases: ["terraform", "infrastructure as code", "infrastructure-as-code", "=IaC", "cloudformation", "=Pulumi", "=Ansible", "=Helm"] },
  { label: "Spinnaker", aliases: ["=Spinnaker", "=ArgoCD", "=Argo", "=CircleCI", "=GitOps"], family: "ci" },
  { label: "Linux administration", aliases: ["linux administration", "system administration", "sysadmin"] },
  { label: "Networking", aliases: ["computer networking", "=TCP/IP", "=VPC", "network engineering"] },
  { label: "Security", aliases: ["cybersecurity", "information security", "penetration testing", "=SOC 2", "=SIEM", "threat modeling", "access controls"] },
  { label: "On-call operations", aliases: ["on-call", "on call", "incident response", "site reliability"] },

  // Hardware and manufacturing
  { label: "Semiconductors", aliases: ["semiconductor", "wafer", "yield analysis", "lithography", "metrology", "=EDA", "process engineering", "=SPC", "statistical process control"], near: "recording" },
  { label: "Lab hardware", aliases: ["oscilloscope", "=LabVIEW", "data acquisition system", "data acquisition systems", "test equipment", "instrumentation"] },
  { label: "CAD", aliases: ["=CAD", "solidworks", "autocad", "=Ansys", "=COMSOL", "finite element"] },
  { label: "Robotics", aliases: ["robotics", "=ROS", "motion planning", "=SLAM", "autonomous vehicles"] },
  { label: "Quantum computing", aliases: ["quantum computing", "=Qiskit", "quantum algorithms"], near: "qft" },
  { label: "Bioinformatics", aliases: ["bioinformatics", "genomics", "computational biology", "drug discovery", "=RNA-seq"] },

  // Ways of working
  { label: "Agile delivery", aliases: ["=Agile", "agile practices", "=Scrum", "=Jira", "sprint planning", "=Kanban"] },
  { label: "People management", aliases: ["people management", "manage a team", "direct reports", "hiring and", "managing engineers", "supervision of", "team management"] },
  { label: "Mentoring", aliases: ["mentor", "mentoring", "mentorship", "coaching"], near: "communication" },
  { label: "Product management", aliases: ["product management", "product roadmap", "product strategy", "=PRDs", "go-to-market"] },
  { label: "Project management", aliases: ["project management", "program management", "=PMP"] },
  { label: "Consulting", aliases: ["consulting", "client-facing", "pre-sales", "external customers"] },

  // Far from this site, so a poor fit reads as one
  { label: "Nursing license", aliases: ["registered nurse", "rn license", "=RN", "=BSN", "=ADN", "=NCLEX", "nursing"] },
  { label: "Life support certificates", aliases: ["=BLS", "=ACLS", "=PALS", "=CPR", "=EKG"] },
  { label: "Patient care", aliases: ["patient care", "acute care", "patients", "medical/surgical", "med/surg", "clinical experience"] },
  { label: "Health records", aliases: ["=EHR", "=EMR", "=HIPAA", "=Epic Systems"] },
  { label: "Accounting", aliases: ["accounting", "=GAAP", "=CPA", "quickbooks", "bookkeeping", "accounts payable", "financial reporting", "tax preparation", "=IFRS"] },
  { label: "Finance", aliases: ["financial modeling", "investment banking", "equity research", "portfolio management", "trading strategies"] },
  { label: "Supply chain", aliases: ["supply chain", "logistics", "procurement", "purchasing", "inventory management", "=SAP", "=ERP"] },
  { label: "Sales", aliases: ["=Salesforce", "=CRM", "cold calling", "sales quota", "account executive", "lead generation", "sales experience"] },
  { label: "Marketing", aliases: ["=SEO", "content marketing", "social media marketing", "google analytics", "brand strategy", "email marketing", "copywriting"] },
  { label: "Legal", aliases: ["paralegal", "juris doctor", "=J.D.", "bar admission", "contract law", "litigation"] },
  { label: "Commercial driving", aliases: ["=CDL", "driver's license", "forklift"] },
  { label: "Teaching credential", aliases: ["teaching credential", "classroom management", "lesson plans", "=K-12"] },
  { label: "Trades", aliases: ["electrician", "plumbing", "welding", "carpentry", "=HVAC"] },
  { label: "Food service", aliases: ["food handler", "food safety", "line cook", "barista", "culinary"] },
];
