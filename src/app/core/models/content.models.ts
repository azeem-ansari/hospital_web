/*
 * Shapes of the content files in public/content/.
 * Relations between files always use slugs (e.g. a doctor lists speciality slugs),
 * so pages can link everything together automatically.
 * scripts/content-schemas.ts checks every file against these shapes at build time.
 */

/**
 * A picture. `src` is either a name from the image pipeline (e.g. "doctors/asha-verma",
 * see assets-src/README.md) or a full https URL. `alt` describes the picture for screen readers.
 */
export interface ImageRef {
  src: string;
  alt: string;
  /** Photographer / source, listed in CREDITS.md. */
  credit?: string;
}

export interface Faq {
  question: string;
  answer: string;
}

export interface CallToAction {
  label: string;
  path: string;
}

// ---------- Specialities ----------

export type SpecialityCategory = 'medical' | 'surgical' | 'women-children' | 'diagnostics';

export interface Speciality {
  slug: string;
  name: string;
  category: SpecialityCategory;
  /** Icon name from core/icons/app-icons.ts. */
  icon: string;
  /** One sentence for cards and menus. */
  summary: string;
  /** Paragraphs for the detail page. */
  overview: string[];
  image?: ImageRef;
  conditions: string[];
  procedures: string[];
  /** Everyday words patients search for; powers the symptom finder. */
  symptoms: string[];
  faqs: Faq[];
  /** Shown on the homepage grid. */
  featured?: boolean;
  /** Lower numbers come first. */
  order?: number;
}

// ---------- Doctors ----------

export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export type Gender = 'female' | 'male';

/** When a doctor sees patients at one branch. Times are 24-hour "HH:mm". */
export interface OpdSchedule {
  branch: string;
  days: Weekday[];
  start: string;
  end: string;
}

export interface Doctor {
  slug: string;
  name: string;
  gender: Gender;
  photo?: ImageRef;
  /** e.g. "Senior Consultant & Head" */
  designation: string;
  qualifications: string[];
  experienceYears: number;
  languages: string[];
  /** Speciality slugs; the first one is the main speciality. */
  specialities: string[];
  /** Branch slugs where the doctor practises. */
  branches: string[];
  schedule: OpdSchedule[];
  bio: string[];
  expertise: string[];
  /** Consultation fee in rupees, if published. */
  consultationFee?: number;
  featured?: boolean;
}

// ---------- Branches (hospitals and clinics) ----------

export type BranchType = 'hospital' | 'clinic';

export interface Branch {
  slug: string;
  name: string;
  city: string;
  type: BranchType;
  summary: string;
  address: string;
  phone: string;
  email?: string;
  /** Has a 24 x 7 emergency department. */
  emergency: boolean;
  beds?: number;
  coordinates: { lat: number; lng: number };
  timings: string;
  image?: ImageRef;
  gallery?: ImageRef[];
  facilities: string[];
  /** Speciality slugs available at this branch. */
  specialities: string[];
  order?: number;
}

// ---------- Health packages ----------

export type PackageAudience = 'men' | 'women' | 'seniors' | 'children' | 'everyone';

export interface TestGroup {
  name: string;
  tests: string[];
}

export interface HealthPackage {
  slug: string;
  name: string;
  audience: PackageAudience;
  summary: string;
  /** Tests grouped by area, e.g. "Heart" → ["ECG", "Lipid profile"]. */
  testGroups: TestGroup[];
  /** Price before discount, in rupees. */
  mrp: number;
  /** Price paid, in rupees. */
  price: number;
  /** Offer end date, "YYYY-MM-DD". Leave out for no end date. */
  validUntil?: string;
  /** Branch slugs where it is offered; empty means all branches. */
  branches: string[];
  preparation?: string;
  featured?: boolean;
  /** Highlighted as the most popular choice. */
  popular?: boolean;
  image?: ImageRef;
}

// ---------- Testimonials ----------

export interface Testimonial {
  id: string;
  /** First name and initial only, with the patient's consent. */
  name: string;
  city: string;
  /** Speciality slug the story relates to. */
  speciality?: string;
  rating: 1 | 2 | 3 | 4 | 5;
  quote: string;
  /** Optional link to a video version of the story. */
  videoUrl?: string;
}

// ---------- Health library (blog) ----------
// Written as Markdown in public/content/blog/*.md and turned into JSON by
// scripts/build-markdown.ts (index.json + one <slug>.json per article).

export interface ArticleMeta {
  slug: string;
  title: string;
  excerpt: string;
  /** Publish date, "YYYY-MM-DD". */
  date: string;
  /** Slug of the doctor who wrote or reviewed the article. */
  author: string;
  tags: string[];
  cover?: ImageRef;
  readingMinutes: number;
}

export interface Article extends ArticleMeta {
  /** Article body as HTML (generated from Markdown at build time). */
  html: string;
}

/** Simple content pages such as the privacy policy (public/content/pages/*.md). */
export interface InfoPage {
  slug: string;
  title: string;
  description: string;
  /** Last updated, "YYYY-MM-DD". */
  updated: string;
  html: string;
}

// ---------- Careers ----------

export interface JobOpening {
  id: string;
  title: string;
  department: string;
  /** Branch slug where the role is based. */
  branch: string;
  type: 'Full-time' | 'Part-time' | 'Contract';
  experience: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  /** Date posted, "YYYY-MM-DD". */
  posted: string;
}

export interface CareersContent {
  intro: string;
  benefits: Highlight[];
  openings: JobOpening[];
}

// ---------- About page ----------

export interface Milestone {
  year: string;
  title: string;
  text: string;
}

export interface Leader {
  name: string;
  role: string;
  bio: string;
  photo?: ImageRef;
}

export interface AboutContent {
  /** Opening paragraphs of the story. */
  intro: string[];
  /** Picture beside the story. */
  image?: ImageRef;
  mission: string;
  vision: string;
  values: Highlight[];
  timeline: Milestone[];
  leadership: Leader[];
  accreditations: Highlight[];
}

// ---------- Homepage ----------

export interface HeroSlide {
  eyebrow?: string;
  title: string;
  /** Part of the title to highlight in the brand colour. */
  highlight?: string;
  subtitle: string;
  image?: ImageRef;
  /** Icon shown on the artwork when there is no photo. */
  icon?: string;
  primaryCta: CallToAction;
  secondaryCta?: CallToAction;
}

export interface Stat {
  value: number;
  suffix?: string;
  label: string;
  icon: string;
}

export interface Highlight {
  icon: string;
  title: string;
  text: string;
}

export type HomeSectionId =
  | 'hero'
  | 'quick-actions'
  | 'why-us'
  | 'specialities'
  | 'symptom-finder'
  | 'stats'
  | 'doctors'
  | 'branches'
  | 'packages'
  | 'testimonials'
  | 'articles'
  | 'booking-cta';

export interface HomeSection {
  id: HomeSectionId;
  enabled: boolean;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
}

export interface HomeContent {
  hero: HeroSlide[];
  stats: Stat[];
  highlights: Highlight[];
  /** Sections in display order; set enabled to false to hide one. */
  sections: HomeSection[];
}
