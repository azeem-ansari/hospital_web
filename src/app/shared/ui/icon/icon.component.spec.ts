import { TestBed } from '@angular/core/testing';
import { APP_ICONS } from '@core/icons/app-icons';
import { IconComponent } from './icon.component';

describe('IconComponent', () => {
  async function render(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(IconComponent);
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('draws every shape of the icon', async () => {
    const host = await render({ name: 'instagram' });
    const svg = host.querySelector('svg');
    expect(svg?.children).toHaveLength(APP_ICONS['instagram'].length);
    expect(host.querySelector('rect')?.getAttribute('rx')).toBe('5');
  });

  it('is hidden from screen readers unless it has a label', async () => {
    expect((await render({ name: 'phone' })).getAttribute('aria-hidden')).toBe('true');

    const labelled = await render({ name: 'phone', label: 'Call us' });
    expect(labelled.getAttribute('aria-hidden')).toBeNull();
    expect(labelled.getAttribute('role')).toBe('img');
    expect(labelled.getAttribute('aria-label')).toBe('Call us');
  });

  it('applies the requested size', async () => {
    const host = await render({ name: 'phone', size: 32 });
    expect(host.querySelector('svg')?.getAttribute('width')).toBe('32');
  });

  it('renders nothing for an unknown name', async () => {
    const host = await render({ name: 'does-not-exist' });
    expect(host.querySelector('svg')?.children).toHaveLength(0);
  });
});
