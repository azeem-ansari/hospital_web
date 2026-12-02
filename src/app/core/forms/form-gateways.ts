import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { SiteConfigService } from '@core/config/site-config.service';
import {
  FormGateway,
  FormSubmission,
  SubmitResult,
  createReference,
  formatSubmission,
} from './form-gateway';

/** Opens a link in a new tab (browser only), e.g. WhatsApp or the mail app. */
function openExternal(url: string): void {
  if (typeof window !== 'undefined') {
    window.open(url, '_blank', 'noopener');
  }
}

/**
 * Free: opens WhatsApp with the request typed out, addressed to the hospital's
 * WhatsApp number. The visitor taps Send in WhatsApp.
 */
@Injectable()
export class WhatsAppFormGateway extends FormGateway {
  private readonly siteConfig = inject(SiteConfigService);

  async submit(submission: FormSubmission): Promise<SubmitResult> {
    const reference = createReference(submission.kind);
    const number = this.siteConfig.contact().whatsapp.replace(/\D/g, '');
    const link = `https://wa.me/${number}?text=${encodeURIComponent(formatSubmission(submission, reference))}`;
    openExternal(link);
    return { status: 'handoff', reference, link };
  }
}

/**
 * Free fallback: opens the visitor's email app with the request filled in,
 * addressed to forms.email from the config.
 */
@Injectable()
export class EmailLinkFormGateway extends FormGateway {
  private readonly siteConfig = inject(SiteConfigService);

  async submit(submission: FormSubmission): Promise<SubmitResult> {
    const reference = createReference(submission.kind);
    const to = this.siteConfig.forms().email || this.siteConfig.contact().email;
    const link =
      `mailto:${to}?subject=${encodeURIComponent(`${submission.subject} (${reference})`)}` +
      `&body=${encodeURIComponent(formatSubmission(submission, reference))}`;
    openExternal(link);
    return { status: 'handoff', reference, link };
  }
}

interface Web3FormsResponse {
  success: boolean;
  message: string;
}

/**
 * Free tier: emails the request to the hospital through web3forms.com, with no server
 * of our own. The access key is public by design (it can only send to your inbox).
 * Create one at https://web3forms.com and put it in forms.web3formsAccessKey.
 */
@Injectable()
export class Web3FormsGateway extends FormGateway {
  private readonly http = inject(HttpClient);
  private readonly siteConfig = inject(SiteConfigService);

  async submit(submission: FormSubmission): Promise<SubmitResult> {
    const reference = createReference(submission.kind);
    const response = await firstValueFrom(
      this.http.post<Web3FormsResponse>('https://api.web3forms.com/submit', {
        access_key: this.siteConfig.forms().web3formsAccessKey,
        subject: `${submission.subject} (${reference})`,
        from_name: this.siteConfig.brand().name,
        reference,
        ...submission.fields,
      }),
    );
    if (!response.success) {
      throw new Error(response.message || 'The form could not be sent.');
    }
    return { status: 'sent', reference };
  }
}
