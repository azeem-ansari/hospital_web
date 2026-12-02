import { Injector, Provider, inject, isDevMode } from '@angular/core';
import { SiteConfigService } from '@core/config/site-config.service';
import { FormGateway } from './form-gateway';
import { EmailLinkFormGateway, WhatsAppFormGateway, Web3FormsGateway } from './form-gateways';

/**
 * Picks where forms are delivered from site.config.json → forms.provider:
 *   "whatsapp"   — opens WhatsApp with the message ready (free)
 *   "web3forms"  — emails it via web3forms.com (free tier; needs web3formsAccessKey)
 *   "email-link" — opens the visitor's email app (free)
 * To add a provider: write a class extending FormGateway, add it below and to the
 * FormProvider type in site-config.model.ts.
 */
export function provideFormGateway(): Provider[] {
  return [
    WhatsAppFormGateway,
    EmailLinkFormGateway,
    Web3FormsGateway,
    {
      provide: FormGateway,
      useFactory: () => {
        const injector = inject(Injector);
        const forms = inject(SiteConfigService).forms();
        switch (forms.provider) {
          case 'web3forms':
            if (forms.web3formsAccessKey) return injector.get(Web3FormsGateway);
            if (isDevMode()) {
              console.warn(
                'forms.provider is "web3forms" but no web3formsAccessKey is set; using WhatsApp.',
              );
            }
            return injector.get(WhatsAppFormGateway);
          case 'email-link':
            return injector.get(EmailLinkFormGateway);
          default:
            return injector.get(WhatsAppFormGateway);
        }
      },
    },
  ];
}
