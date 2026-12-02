/**
 * Shape of public/content/site.config.json.
 * Everything a hospital changes when rebranding lives here; components read it
 * through SiteConfigService and never hard-code these values.
 */
export interface SiteConfig {
  brand: BrandConfig;
  theme: ThemeConfig;
  contact: ContactConfig;
  links: ExternalLinks;
  features: FeatureFlags;
  forms: FormsConfig;
  navigation: NavigationConfig;
  social: SocialLinks;
  seo: SeoConfig;
}

export interface BrandConfig {
  /** Full name, e.g. "Medora Hospitals". */
  name: string;
  /** Short name for tight spaces, e.g. "Medora". */
  shortName: string;
  tagline: string;
  /** Path to a logo image. Leave empty to use the built-in logo mark + name. */
  logo?: string;
  /** Logo variant for dark backgrounds (footer, dark mode). */
  logoDark?: string;
  /** One or two sentences used in the footer. */
  about: string;
  foundedYear?: number;
  /** Registered company name shown in the copyright line. */
  legalName?: string;
}

export interface ThemeConfig {
  /** Main brand colour (buttons, links, highlights), as a hex value. */
  primary: string;
  /** Deep supporting colour (footer, headings on dark). */
  secondary: string;
  /** Warm highlight colour used sparingly (badges, accents). */
  accent: string;
  /** Corner radius of cards and panels, e.g. "16px". */
  radius: string;
  /** Font family name for headings (must be loaded in angular.json styles). */
  fontHeading: string;
  /** Font family name for body text. */
  fontBody: string;
}

export interface ContactConfig {
  /** 24x7 emergency / ambulance number, as displayed. */
  emergency: string;
  /** Appointment desk number, as displayed. */
  appointments: string;
  /** WhatsApp number in international format, digits only (e.g. 919000000001). */
  whatsapp: string;
  email: string;
  /** Head office address shown in the footer. */
  address: string;
  /** Opening hours text for the OPD, e.g. "OPD: Mon–Sat, 9 am – 8 pm". */
  hours: string;
}

export interface ExternalLinks {
  /** Online lab report portal, if any. */
  labReports?: string;
  /** Downloadable brochure, if any. */
  brochure?: string;
}

export interface FeatureFlags {
  symptomFinder: boolean;
  blog: boolean;
  careers: boolean;
  whatsappButton: boolean;
  darkMode: boolean;
}

export type FormProvider = 'whatsapp' | 'web3forms' | 'email-link';

export interface FormsConfig {
  /** Where bookings and enquiries are delivered. */
  provider: FormProvider;
  /** Public access key for Web3Forms (free tier). Safe to expose; it only allows sending. */
  web3formsAccessKey?: string;
  /** Inbox that receives submissions when provider is "email-link". */
  email?: string;
}

/** A single link in a menu. Use `path` for pages on this site, `href` for external URLs. */
export interface NavLink {
  label: string;
  path?: string;
  href?: string;
  description?: string;
  /** Lucide icon name, e.g. "heart-pulse". */
  icon?: string;
}

/** Top-level menu item. Children come from `children`, or are filled from content by `source`. */
export interface NavItem extends NavLink {
  children?: NavLink[];
  /** Fill the dropdown automatically from a content collection. */
  source?: 'specialities' | 'branches';
}

export interface FooterColumn {
  title: string;
  links: NavLink[];
  source?: 'specialities' | 'branches';
}

export interface NavigationConfig {
  main: NavItem[];
  footer: FooterColumn[];
  legal: NavLink[];
}

export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  youtube?: string;
  linkedin?: string;
}

export interface SeoConfig {
  /** Public URL of the site without a trailing slash, used for canonical links and the sitemap. */
  siteUrl: string;
  /** Page title pattern; %s is replaced by the page title. */
  titleTemplate: string;
  defaultDescription: string;
  /** Image used when a page is shared on social media (1200 × 630). */
  defaultImage: string;
  /** Two-letter language code. */
  locale: string;
}
