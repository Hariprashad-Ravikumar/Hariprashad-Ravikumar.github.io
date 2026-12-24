export type Publication = {
  authors: string;
  title: string;
  venue: string;
  links: { label: string; href: string }[];
  /** Journal chip (banner + publisher mark) shown under the entry. */
  credibility?: "prd";
  bibliographic?: {
    authorNames: string[];
    year: string;
    journal: string;
    volume: string;
    articleNumber: string;
    doi: string;
  };
};

/** §10.6. Fixes the biggest content error on the live site: the PRD paper
 * was listed as "Submitted" — it is published. */
export const PEER_REVIEWED: Publication[] = [
  {
    authors: "Ji, C.-R. & Ravikumar, H. (2026).",
    title:
      "Interpolating conformal algebra in (1+1) dimensions between the instant form and the light-front form of relativistic dynamics.",
    venue: "Physical Review D 113, 096018. American Physical Society.",
    credibility: "prd",
    bibliographic: {
      authorNames: ["Chueng-Ryong Ji", "Hariprashad Ravikumar"],
      year: "2026",
      journal: "Physical Review D",
      volume: "113",
      articleNumber: "096018",
      doi: "10.1103/prlq-4j1l",
    },
    links: [
      { label: "DOI", href: "https://journals.aps.org/prd/abstract/10.1103/prlq-4j1l" },
      { label: "arXiv", href: "https://arxiv.org/abs/2601.19251" },
    ],
  },
  {
    authors: "Ravikumar, H. & Ji, C.-R. (2026).",
    title:
      "Interpolating conformal algebra in (3+1) dimensions between the instant form and the light-front form of relativistic dynamics.",
    venue: "Foundations 6(4), 48. MDPI.",
    bibliographic: {
      authorNames: ["Hariprashad Ravikumar", "Chueng-Ryong Ji"],
      year: "2026",
      journal: "Foundations",
      volume: "6",
      articleNumber: "48",
      doi: "10.3390/foundations6040048",
    },
    links: [
      { label: "DOI", href: "https://www.mdpi.com/4259600" },
      { label: "arXiv", href: "https://arxiv.org/abs/2609.36297" },
    ],
  },
];

export const PRD_DOI_URL = "https://journals.aps.org/prd/abstract/10.1103/prlq-4j1l";

export const FOUNDATIONS_URL = "https://www.mdpi.com/4259600";

export const PREPRINTS: Publication[] = [];

export const IN_PREPARATION: string[] = [
  "Ravikumar, H., Engelhardt, M., et al. Dependence of the Sivers TMD Shift on Quark Longitudinal Momentum Fraction x from Lattice QCD. Manuscript in preparation for Physical Review D.",
  "Ravikumar, H. et al. Analytical modeling of grain magnetization dynamics in Heat-Assisted Magnetic Recording. Manuscript in preparation for IEEE Transactions on Magnetics.",
];

export const CONFERENCE: { citation: string; href?: string; linkLabel?: string }[] = [
  {
    citation:
      "Ji, C.-R., Dahiya, H., & Ravikumar, H. (2021). Interpolating conformal algebra between the instant form and the front form of relativistic dynamics. Light Cone 2021: Physics of Hadrons on the Light Front, Jeju Island, South Korea.",
    // The talk slides already hosted under public/talks/.
    href: "/talks/Interpolating_conformal_algebra_between_the_instant_form_and_the_front_form_of_relativistic_dynamics__Light_Cone_2021_PRESENTATION__HARI (2).pdf",
    linkLabel: "Slides",
  },
];

export type Thesis = {
  citation: string;
  /** Short plain-language summary shown under the citation. */
  summary?: string;
  /** Advisor or supervisor line. */
  advisor?: string;
  keywords?: string[];
  /** Note on where it will be available, when there is no link yet. */
  availability?: string;
  href?: string;
  linkLabel?: string;
};

export const PHD_THESIS: Thesis = {
  citation:
    "Ravikumar, H. (2026). Dependence of the Sivers TMD Shift on Quark Longitudinal Momentum Fraction x from Lattice QCD. PhD dissertation, Department of Physics, New Mexico State University. ProQuest Dissertations & Theses, Order No. 33030427.",
  summary:
    "A lattice QCD calculation of how the isovector (u−d) Sivers shift depends on the quark momentum fraction x, using 2+1 flavors of clover-improved Wilson fermions at a lattice spacing of 0.11403 fm and a pion mass of 317 MeV. PySR symbolic regression and a global fit carry the results to the light-cone limit. At |bT| = 0.34 fm, the x-weighted Sivers shift for SIDIS and Drell-Yan is about 0.006 to 0.011 GeV for 0.3 ≤ x ≤ 0.4. For 0.34 ≤ |bT| ≤ 0.94 fm, it is close to, but not exactly, a product of a function of x and a function of |bT|, 6 to 8% away from the best factorized form.",
  advisor: "Advisor: Michael G. Engelhardt.",
  keywords: [
    "Lattice QCD",
    "Sivers function",
    "TMDs",
    "Parton distribution functions",
    "Symbolic regression",
  ],
  href: "https://www.proquest.com/docview/3434597598",
  linkLabel: "ProQuest",
};

export const MASTERS_THESIS: Thesis = {
  citation:
    "Ravikumar, H. (2021). The Poincaré Algebra Interpolation between Instant Form Dynamics (IFD) and Light-Front Dynamics (LFD). Master's thesis, National Institute of Technology Jalandhar, August 2021.",
  advisor: "Supervisor: Prof. Harleen Dahiya, in collaboration with Prof. Chueng-Ryong Ji.",
  href: "https://inspirehep.net/literature/3113506",
  linkLabel: "PDF on INSPIRE",
};

export const GOOGLE_SCHOLAR_URL: string | null =
  "https://scholar.google.com/citations?user=o6cDFRwAAAAJ&hl=en";
