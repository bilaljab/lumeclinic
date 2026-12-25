/** Bilingual copy field — every content string that reaches the UI is one of these. */
export type LocalizedText = {
  en: string;
  ar: string;
};

/** Concerns Treatment Explorer filters by (PRD §6.4). */
export type Concern =
  | "glow"
  | "hydration"
  | "acne"
  | "pigmentation"
  | "fine-lines"
  | "contouring"
  | "rejuvenation";

export type Treatment = {
  slug: string;
  name: LocalizedText;
  shortDescription: LocalizedText;
  description: LocalizedText;
  /** Strongest first: the first one decides which concern the treatment is filed under. */
  concerns: Concern[];
  image: string;
  durationMinutes: number;
  recovery: LocalizedText;
  /** SAR, per session */
  priceFrom: number;
  course: LocalizedText;
  lasts: LocalizedText;
  notSuitable: LocalizedText;
};

export type Doctor = {
  slug: string;
  name: LocalizedText;
  specialty: LocalizedText;
  credential: LocalizedText;
  experienceYears: number;
  /** Treatments this doctor performs. The booking form recommends by it. */
  treatmentSlugs: string[];
  expertiseAreas: LocalizedText[];
  languages: string[];
  bio: LocalizedText;
  portrait: string;
};

export type Package = {
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  sessions: number;
  /** SAR, whole program */
  priceFrom: number;
  treatmentSlugs: string[];
  image: string;
};

export type Result = {
  slug: string;
  treatmentSlug: string;
  doctorSlug: string;
  beforeImage: string;
  afterImage: string;
  sessions: number;
  timeframe: LocalizedText;
};

export type Testimonial = {
  id: string;
  quote: LocalizedText;
  author: LocalizedText;
  age: number;
  treatmentSlug?: string;
};
