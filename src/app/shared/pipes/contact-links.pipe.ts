import { Pipe, PipeTransform } from '@angular/core';

/** Keeps a leading + and digits only: "+91 00000 10800" → "+910000010800". */
export function toDialable(phone: string): string {
  return phone.trim().replace(/(?!^\+)[^\d]/g, '');
}

/**
 * Turns a displayed phone number into a tel: link.
 *   <a [href]="contact().emergency | telHref">…</a>
 */
@Pipe({ name: 'telHref' })
export class TelHrefPipe implements PipeTransform {
  transform(phone: string | null | undefined): string {
    return phone ? `tel:${toDialable(phone)}` : '';
  }
}

/**
 * Builds a WhatsApp click-to-chat link, optionally with a pre-typed message.
 *   <a [href]="contact().whatsapp | whatsappHref: 'Hello'">…</a>
 */
@Pipe({ name: 'whatsappHref' })
export class WhatsappHrefPipe implements PipeTransform {
  transform(number: string | null | undefined, message?: string): string {
    if (!number) {
      return '';
    }
    const digits = number.replace(/\D/g, '');
    const text = message ? `?text=${encodeURIComponent(message)}` : '';
    return `https://wa.me/${digits}${text}`;
  }
}
