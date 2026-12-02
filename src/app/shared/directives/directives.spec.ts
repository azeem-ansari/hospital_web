import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ButtonDirective } from './button.directive';
import { CountUpDirective } from './count-up.directive';

@Component({
  imports: [ButtonDirective, CountUpDirective],
  template: `
    <button appButton type="button" id="default">Go</button>
    <a appButton variant="outline" size="lg" block href="#" id="custom">Go</a>
    <button appButton iconOnly variant="ghost" type="button" id="icon" aria-label="Search">
      x
    </button>
    <span id="count" [appCountUp]="15000"></span>
  `,
})
class HostComponent {}

describe('ButtonDirective and CountUpDirective', () => {
  async function render() {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    return (id: string) => (fixture.nativeElement as HTMLElement).querySelector(`#${id}`)!;
  }

  it('applies the primary medium style by default', async () => {
    const get = await render();
    expect(get('default').className).toBe('btn btn--primary');
  });

  it('applies variant, size and full-width classes', async () => {
    const get = await render();
    expect(get('custom').classList).toContain('btn--outline');
    expect(get('custom').classList).toContain('btn--lg');
    expect(get('custom').classList).toContain('btn--block');
    expect(get('icon').classList).toContain('btn--icon');
  });

  it('shows the final number, formatted for India, without waiting for animation', async () => {
    const get = await render();
    expect(get('count').textContent).toBe('15,000');
  });
});
