/*
 * Zod schemas for every content file. `satisfies z.ZodType<…>` keeps them in step with
 * the TypeScript models the app uses: if a model changes and a schema does not, this
 * file stops compiling in the editor and lint fails.
 */
import { z } from 'zod';
import type {
  AboutContent,
  Branch,
  CareersContent,
  Doctor,
  HealthPackage,
  HomeContent,
  Speciality,
  Testimonial,
} from '../src/app/core/models/content.models.ts';
import type { SiteConfig } from '../src/app/core/models/site-config.model.ts';

const slug = z
  .string()
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    'use lower-case words joined by hyphens, e.g. "dr-asha-verma"',
  );
const text = z.string().trim().min(1, 'must not be empty');
const hexColour = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'use a 6-digit hex colour, e.g. "#0E7C86"');
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'use 24-hour "HH:mm"');
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'use "YYYY-MM-DD"');
const path = z.string().regex(/^\//, 'site paths start with "/"');
const url = z.url();

const image = z.object({ src: text, alt: text, credit: z.string().optional() });
const faq = z.object({ question: text, answer: text });
const cta = z.object({ label: text, path });
const weekday = z.enum(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);

export const specialitySchema = z.object({
  slug,
  name: text,
  category: z.enum(['medical', 'surgical', 'women-children', 'diagnostics']),
  icon: text,
  summary: text,
  overview: z.array(text).min(1),
  image: image.optional(),
  conditions: z.array(text).min(1),
  procedures: z.array(text).min(1),
  symptoms: z.array(text),
  faqs: z.array(faq),
  featured: z.boolean().optional(),
  order: z.number().int().optional(),
}) satisfies z.ZodType<Speciality>;

export const doctorSchema = z.object({
  slug,
  name: text,
  gender: z.enum(['female', 'male']),
  photo: image.optional(),
  designation: text,
  qualifications: z.array(text).min(1),
  experienceYears: z.number().int().min(0).max(70),
  languages: z.array(text).min(1),
  specialities: z.array(slug).min(1),
  branches: z.array(slug).min(1),
  schedule: z.array(
    z.object({ branch: slug, days: z.array(weekday).min(1), start: time, end: time }),
  ),
  bio: z.array(text).min(1),
  expertise: z.array(text),
  consultationFee: z.number().int().positive().optional(),
  featured: z.boolean().optional(),
}) satisfies z.ZodType<Doctor>;

export const branchSchema = z.object({
  slug,
  name: text,
  city: text,
  type: z.enum(['hospital', 'clinic']),
  summary: text,
  address: text,
  phone: text,
  email: z.email().optional(),
  emergency: z.boolean(),
  beds: z.number().int().positive().optional(),
  coordinates: z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }),
  timings: text,
  image: image.optional(),
  gallery: z.array(image).optional(),
  facilities: z.array(text),
  specialities: z.array(slug),
  order: z.number().int().optional(),
}) satisfies z.ZodType<Branch>;

export const packageSchema = z
  .object({
    slug,
    name: text,
    audience: z.enum(['men', 'women', 'seniors', 'children', 'everyone']),
    summary: text,
    testGroups: z.array(z.object({ name: text, tests: z.array(text).min(1) })).min(1),
    mrp: z.number().positive(),
    price: z.number().positive(),
    validUntil: isoDate.optional(),
    branches: z.array(slug),
    preparation: z.string().optional(),
    featured: z.boolean().optional(),
    popular: z.boolean().optional(),
    image: image.optional(),
  })
  .refine((p) => p.price <= p.mrp, {
    message: 'price must not be more than mrp',
  }) satisfies z.ZodType<HealthPackage>;

export const testimonialSchema = z.object({
  id: text,
  name: text,
  city: text,
  speciality: slug.optional(),
  rating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  quote: text,
  videoUrl: url.optional(),
}) satisfies z.ZodType<Testimonial>;

const highlight = z.object({ icon: text, title: text, text });

export const aboutSchema = z.object({
  intro: z.array(text).min(1),
  image: image.optional(),
  mission: text,
  vision: text,
  values: z.array(highlight),
  timeline: z.array(z.object({ year: text, title: text, text })),
  leadership: z.array(z.object({ name: text, role: text, bio: text, photo: image.optional() })),
  accreditations: z.array(highlight),
}) satisfies z.ZodType<AboutContent>;

export const careersSchema = z.object({
  intro: text,
  benefits: z.array(highlight),
  openings: z.array(
    z.object({
      id: slug,
      title: text,
      department: text,
      branch: slug,
      type: z.enum(['Full-time', 'Part-time', 'Contract']),
      experience: text,
      summary: text,
      responsibilities: z.array(text),
      requirements: z.array(text),
      posted: isoDate,
    }),
  ),
}) satisfies z.ZodType<CareersContent>;

const sectionId = z.enum([
  'hero',
  'quick-actions',
  'why-us',
  'specialities',
  'symptom-finder',
  'stats',
  'doctors',
  'branches',
  'packages',
  'testimonials',
  'articles',
  'booking-cta',
]);

export const homeSchema = z.object({
  hero: z
    .array(
      z.object({
        eyebrow: z.string().optional(),
        title: text,
        highlight: z.string().optional(),
        subtitle: text,
        image: image.optional(),
        icon: z.string().optional(),
        primaryCta: cta,
        secondaryCta: cta.optional(),
      }),
    )
    .min(1),
  stats: z.array(
    z.object({ value: z.number(), suffix: z.string().optional(), label: text, icon: text }),
  ),
  highlights: z.array(z.object({ icon: text, title: text, text })),
  sections: z.array(
    z.object({
      id: sectionId,
      enabled: z.boolean(),
      eyebrow: z.string().optional(),
      title: z.string().optional(),
      subtitle: z.string().optional(),
    }),
  ),
}) satisfies z.ZodType<HomeContent>;

const navLink = z.object({
  label: text,
  path: path.optional(),
  href: url.optional(),
  description: z.string().optional(),
  icon: z.string().optional(),
});

export const siteConfigSchema = z.object({
  brand: z.object({
    name: text,
    shortName: text,
    tagline: z.string(),
    logo: z.string().optional(),
    logoDark: z.string().optional(),
    about: text,
    foundedYear: z.number().int().optional(),
    legalName: z.string().optional(),
  }),
  theme: z.object({
    primary: hexColour,
    secondary: hexColour,
    accent: hexColour,
    radius: z.string().regex(/^\d+px$/, 'use pixels, e.g. "16px"'),
    fontHeading: text,
    fontBody: text,
  }),
  contact: z.object({
    emergency: text,
    appointments: text,
    whatsapp: z.string().regex(/^\d{10,15}$/, 'digits only, with country code, e.g. 919000000001'),
    email: z.email(),
    address: text,
    hours: text,
  }),
  links: z.object({ labReports: z.string().optional(), brochure: z.string().optional() }),
  features: z.object({
    symptomFinder: z.boolean(),
    blog: z.boolean(),
    careers: z.boolean(),
    whatsappButton: z.boolean(),
    darkMode: z.boolean(),
  }),
  forms: z.object({
    provider: z.enum(['whatsapp', 'web3forms', 'email-link']),
    web3formsAccessKey: z.string().optional(),
    email: z.email().optional(),
  }),
  navigation: z.object({
    main: z.array(
      navLink.extend({
        children: z.array(navLink).optional(),
        source: z.enum(['specialities', 'branches']).optional(),
      }),
    ),
    footer: z.array(
      z.object({
        title: text,
        links: z.array(navLink),
        source: z.enum(['specialities', 'branches']).optional(),
      }),
    ),
    legal: z.array(navLink),
  }),
  social: z.object({
    facebook: z.string().optional(),
    instagram: z.string().optional(),
    youtube: z.string().optional(),
    linkedin: z.string().optional(),
  }),
  seo: z.object({
    siteUrl: url,
    titleTemplate: z.string().includes('%s'),
    defaultDescription: text,
    defaultImage: text,
    locale: text,
  }),
}) satisfies z.ZodType<SiteConfig>;
