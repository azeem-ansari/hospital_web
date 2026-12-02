import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  effect,
  inject,
  input,
  numberAttribute,
  signal,
  viewChild,
} from '@angular/core';
import type { LatLngTuple, LayerGroup, Map as LeafletMap } from 'leaflet';

export interface MapMarker {
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  /** Site path for a "View details" link in the popup. */
  link?: string;
}

const escape = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );

/**
 * Interactive map using Leaflet + OpenStreetMap tiles (free, no API key).
 * Leaflet only runs in the browser and is downloaded when the map is first shown.
 * Always place a text list of the same locations nearby for screen-reader users.
 */
@Component({
  selector: 'app-map',
  template: `
    <div
      #canvas
      class="app-map__canvas"
      [style.height]="height()"
      role="region"
      [attr.aria-label]="label()"
    ></div>
    @if (!ready()) {
      <div class="app-map__loading" [style.height]="height()">Loading map…</div>
    }
  `,
  styleUrl: './map.component.scss',
  // Leaflet creates its own DOM, so its styles cannot be scoped to this component.
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'app-map' },
})
export class MapComponent {
  readonly markers = input.required<MapMarker[]>();
  readonly label = input('Map of our locations');
  readonly height = input('420px');
  /** Zoom used when there is only one marker. */
  readonly zoom = input(14, { transform: numberAttribute });

  private readonly canvas = viewChild.required<ElementRef<HTMLElement>>('canvas');
  protected readonly ready = signal(false);
  private map?: LeafletMap;
  private layer?: LayerGroup;
  private leaflet?: typeof import('leaflet');

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(async () => {
      const leaflet = await import('leaflet');
      this.leaflet = leaflet;
      this.map = leaflet.map(this.canvas().nativeElement, {
        scrollWheelZoom: false,
        attributionControl: true,
      });
      leaflet
        .tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        })
        .addTo(this.map);
      this.layer = leaflet.layerGroup().addTo(this.map);
      this.ready.set(true);
      this.draw();
    });

    // Redraw markers whenever the list changes (e.g. switching city tabs).
    effect(() => {
      this.markers();
      if (this.ready()) this.draw();
    });

    destroyRef.onDestroy(() => this.map?.remove());
  }

  private draw(): void {
    const L = this.leaflet;
    if (!L || !this.map || !this.layer) return;
    this.layer.clearLayers();

    const icon = L.divIcon({
      className: 'app-map__pin',
      html: '<span></span>',
      iconSize: [32, 40],
      iconAnchor: [16, 40],
      popupAnchor: [0, -36],
    });
    const points: LatLngTuple[] = [];
    for (const marker of this.markers()) {
      const point: LatLngTuple = [marker.lat, marker.lng];
      points.push(point);
      const popup =
        `<strong>${escape(marker.title)}</strong>` +
        (marker.subtitle ? `<br><span>${escape(marker.subtitle)}</span>` : '') +
        (marker.link ? `<br><a href="${escape(marker.link)}">View details</a>` : '');
      L.marker(point, { icon, title: marker.title, alt: marker.title })
        .bindPopup(popup)
        .addTo(this.layer);
    }

    if (points.length === 1) {
      this.map.setView(points[0], this.zoom());
    } else if (points.length > 1) {
      this.map.fitBounds(L.latLngBounds(points), { padding: [48, 48], maxZoom: 13 });
    }
  }
}
