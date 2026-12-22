import { ChangeDetectorRef, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import * as L from 'leaflet';
import {
  DataService,
  JOGJA_CENTER,
  SPOT_CATEGORIES,
  SpotCategory,
  StudySpot,
} from '../data.service';

@Component({
  selector: 'app-maps',
  templateUrl: './maps.page.html',
  styleUrls: ['./maps.page.scss'],
  standalone: false,
})
export class MapsPage implements OnInit, OnDestroy {
  map!: L.Map;
  private pointsLayer?: L.LayerGroup;
  private markersByKey = new Map<string, L.Marker>();

  allSpots: StudySpot[] = [];
  selectedCategory = 'Semua';
  categories = ['Semua', ...SPOT_CATEGORIES];
  usingDemo = false;
  offline = false;
  pendingFocusKey: string | null = null;

  private dataService = inject(DataService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private alertCtrl = inject(AlertController);
  private toastCtrl = inject(ToastController);

  ngOnInit() {
    this.route.queryParamMap.subscribe((params) => {
      const focusKey = params.get('focus');
      if (focusKey) {
        this.pendingFocusKey = focusKey;
        this.tryFocusMarker();
      }
    });

    setTimeout(() => {
      this.initMap();
    });
  }

  ionViewWillEnter() {
    if (this.map) {
      void this.loadPoints();
    }
  }

  ionViewDidEnter() {
    if (this.map) {
      setTimeout(() => {
        this.map.invalidateSize();
        this.tryFocusMarker();
      }, 150);
    }
  }

  ngOnDestroy() {
    if (this.map) {
      this.map.remove();
    }
  }

  private initMap() {
    if (this.map) {
      return;
    }

    this.map = L.map('map').setView(JOGJA_CENTER, 13);
    this.pointsLayer = L.layerGroup().addTo(this.map);

    const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    });
    const esri = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { attribution: 'ESRI World Imagery' }
    );
    osm.addTo(this.map);
    L.control.layers({ OpenStreetMap: osm, 'Esri Satelit': esri }).addTo(this.map);

    this.map.on('popupopen', (e) => {
      const popupEl = e.popup.getElement();
      if (!popupEl) {
        return;
      }

      const editLink = popupEl.querySelector('.edit-link');
      if (editLink) {
        editLink.addEventListener('click', (event) => {
          event.preventDefault();
          const key = (event.currentTarget as HTMLElement).dataset['key'];
          if (key) {
            void this.router.navigate(['/editpoint', key]);
          }
        });
      }

      const deleteLink = popupEl.querySelector('.delete-link');
      if (deleteLink) {
        deleteLink.addEventListener('click', (event) => {
          event.preventDefault();
          const key = (event.currentTarget as HTMLElement).dataset['key'];
          const name = (event.currentTarget as HTMLElement).dataset['name'] ?? 'spot ini';
          if (key) {
            void this.confirmDeletePoint(key, name);
          }
        });
      }
    });

    void this.loadPoints();
  }

  async loadPoints() {
    if (this.allSpots.length === 0) {
      const instant = this.dataService.getInstantSpots();
      this.allSpots = instant.spots;
      this.usingDemo = instant.usingDemo;
      this.offline = !!instant.offline;
      this.renderMarkers();
    }

    const result = await this.dataService.getAllSpots();
    this.allSpots = result.spots;
    this.usingDemo = result.usingDemo;
    this.offline = !!result.offline;
    this.renderMarkers();
    this.cdr.markForCheck();
  }

  selectCategory(category: string) {
    this.selectedCategory = category;
    this.renderMarkers();
  }

  recenterJogja() {
    if (this.map) {
      this.map.setView(JOGJA_CENTER, 13, { animate: true });
    }
  }

  private renderMarkers() {
    if (!this.map || !this.pointsLayer) {
      return;
    }

    this.pointsLayer.clearLayers();
    this.markersByKey.clear();

    const filtered = this.allSpots.filter(
      (spot) => this.selectedCategory === 'Semua' || spot.category === this.selectedCategory
    );

    for (const spot of filtered) {
      const coords = this.dataService.parseCoordinates(spot.coordinates);
      if (!coords) {
        continue;
      }

      const marker = L.marker(coords, {
        icon: this.createCategoryIcon(spot.category),
      }).addTo(this.pointsLayer);

      marker.bindPopup(this.buildPopupHtml(spot));
      if (spot.key) {
        this.markersByKey.set(spot.key, marker);
      }
    }

    this.tryFocusMarker();
  }

  private tryFocusMarker() {
    if (!this.map || !this.pendingFocusKey) {
      return;
    }
    const marker = this.markersByKey.get(this.pendingFocusKey);
    if (marker) {
      this.map.setView(marker.getLatLng(), 16, { animate: true });
      marker.openPopup();
      this.pendingFocusKey = null;
    }
  }

  private createCategoryIcon(category: SpotCategory): L.DivIcon {
    const lower = category.toLowerCase();
    const letter = category === 'Warmindo' ? 'W' : category === 'Perpustakaan' ? 'P' : 'K';

    return L.divIcon({
      className: 'spot-marker-wrapper',
      html: `<div class="spot-marker-pin spot-marker-${lower}"><span>${letter}</span></div>`,
      iconSize: [34, 42],
      iconAnchor: [17, 38],
      popupAnchor: [0, -34],
    });
  }

  private buildPopupHtml(spot: StudySpot): string {
    const safeName = this.escapeHtml(spot.name);
    const safeAddress = this.escapeHtml(spot.address || 'Yogyakarta');
    const safeNotes = this.escapeHtml(spot.notes || '');
    const catClass = spot.category.toLowerCase();
    const statusClass = spot.status.toLowerCase();
    const safeKey = this.escapeHtml(spot.key ?? '');

    const actionsHtml = spot.isDemo
      ? `<div class="spot-popup-demo-note">Data contoh Jogja — muat ke Firebase untuk edit/hapus.</div>`
      : `<div class="spot-popup-actions">
           <a href="#" class="edit-link" data-key="${safeKey}">Edit Spot</a>
           <a href="#" class="delete-link" data-key="${safeKey}" data-name="${safeName}">Hapus</a>
         </div>`;

    return `
      <div class="spot-popup-title">${safeName}</div>
      <div class="spot-popup-badges">
        <span class="spot-popup-badge spot-popup-cat-${catClass}">${this.escapeHtml(spot.category)}</span>
        <span class="spot-popup-badge spot-popup-status-${statusClass}">${this.escapeHtml(spot.status)}</span>
      </div>
      <div class="spot-popup-address">${safeAddress}</div>
      ${safeNotes ? `<div class="spot-popup-notes">${safeNotes}</div>` : ''}
      ${actionsHtml}
    `;
  }

  private async confirmDeletePoint(key: string, name: string) {
    const alert = await this.alertCtrl.create({
      header: 'Hapus Spot?',
      message: `Yakin ingin menghapus "${name}" dari peta?`,
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Hapus',
          role: 'destructive',
          handler: async () => {
            await this.dataService.deletePoint(key);
            this.map.closePopup();
            const toast = await this.toastCtrl.create({
              message: `"${name}" dihapus dari peta.`,
              duration: 2000,
              color: 'medium',
              position: 'top',
            });
            await toast.present();
            await this.loadPoints();
          },
        },
      ],
    });
    await alert.present();
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}
