/**
 * Lightweight spam protection without a CAPTCHA service:
 * - a hidden "honeypot" field that people never see but bots fill in;
 * - a minimum time between showing the form and submitting it.
 *
 *   private readonly guard = new FormGuard();
 *   if (this.guard.isLikelyBot(this.form.value.website)) return;
 */
export class FormGuard {
  private readonly startedAt = Date.now();

  constructor(private readonly minimumMs = 3000) {}

  isLikelyBot(honeypotValue: string | null | undefined): boolean {
    return !!honeypotValue || Date.now() - this.startedAt < this.minimumMs;
  }
}
