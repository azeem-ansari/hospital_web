/** What kind of form was sent; adapters can route each kind differently. */
export type FormKind = 'appointment' | 'enquiry' | 'career' | 'callback';

export interface FormSubmission {
  kind: FormKind;
  /** Short subject line, e.g. "Appointment request — Cardiology". */
  subject: string;
  /** Label → value pairs in display order. Empty values are left out of messages. */
  fields: Record<string, string>;
}

export interface SubmitResult {
  /**
   * sent    = delivered by the site (e.g. emailed through Web3Forms).
   * handoff = the visitor's own app was opened to finish sending (WhatsApp, email).
   */
  status: 'sent' | 'handoff';
  /** Reference shown to the visitor. */
  reference: string;
  /** For hand-offs: the link to open again if the app did not open. */
  link?: string;
}

/**
 * Sends a form somewhere. Every form on the site (booking, contact, careers) goes
 * through this one interface. The implementation is chosen in site.config.json
 * (forms.provider) — see provide-form-gateway.ts. To deliver to a real API
 * (e.g. OPDFlow), add a class that extends this one; no form changes needed.
 */
export abstract class FormGateway {
  abstract submit(submission: FormSubmission): Promise<SubmitResult>;
}

/** Plain-text version of a submission, used by the WhatsApp and email adapters. */
export function formatSubmission(submission: FormSubmission, reference: string): string {
  const lines = Object.entries(submission.fields)
    .filter(([, value]) => value?.trim())
    .map(([label, value]) => `${label}: ${value.trim()}`);
  return [`${submission.subject}`, `Reference: ${reference}`, '', ...lines].join('\n');
}

/** Short, readable reference such as "APT-7K3QX9". */
export function createReference(kind: FormKind): string {
  const prefix = { appointment: 'APT', enquiry: 'ENQ', career: 'CAR', callback: 'CB' }[kind];
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const random = Array.from(
    globalThis.crypto.getRandomValues(new Uint8Array(6)),
    (n) => alphabet[n % alphabet.length],
  ).join('');
  return `${prefix}-${random}`;
}
