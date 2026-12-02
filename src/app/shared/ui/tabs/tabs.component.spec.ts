import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TabComponent, TabsComponent } from './tabs.component';

@Component({
  imports: [TabsComponent, TabComponent],
  template: `
    <app-tabs label="Cities">
      <app-tab label="Lucknow">Lucknow panel</app-tab>
      <app-tab label="Kanpur">Kanpur panel</app-tab>
      <app-tab label="Noida">Noida panel</app-tab>
    </app-tabs>
  `,
})
class HostComponent {}

describe('TabsComponent', () => {
  async function render() {
    const fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const tabs = () => Array.from(host.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const panels = () => Array.from(host.querySelectorAll<HTMLElement>('[role="tabpanel"]'));
    return { fixture, tabs, panels };
  }

  it('shows the first panel by default', async () => {
    const { tabs, panels } = await render();
    expect(tabs()).toHaveLength(3);
    expect(tabs()[0].getAttribute('aria-selected')).toBe('true');
    expect(panels().map((p) => p.hidden)).toEqual([false, true, true]);
  });

  it('switches panels on click', async () => {
    const { fixture, tabs, panels } = await render();
    tabs()[1].click();
    await fixture.whenStable();
    expect(tabs()[1].getAttribute('aria-selected')).toBe('true');
    expect(panels().map((p) => p.hidden)).toEqual([true, false, true]);
  });

  it('moves with arrow keys and wraps around', async () => {
    const { fixture, tabs } = await render();
    tabs()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    await fixture.whenStable();
    expect(tabs()[2].getAttribute('aria-selected')).toBe('true');
    expect(tabs()[2].tabIndex).toBe(0);
    expect(tabs()[0].tabIndex).toBe(-1);
  });
});
