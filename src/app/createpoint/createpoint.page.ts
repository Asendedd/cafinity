import { ChangeDetectorRef, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { NavController, AlertController, ToastController } from '@ionic/angular';
import { ActivatedRoute } from '@angular/router';
import * as L from 'leaflet';
import {
  DataService,
  JOGJA_CENTER,
  SPOT_CATEGORIES,
  SPOT_STATUSES,
  SpotCategory,
  SpotStatus,
} from '../data.service';

@Component({
  selector: 'app-createpoint',
  templateUrl: './createpoint.page.html',
  styleUrls: ['./createpoint.page.scss'],
  standalone: false,
})
export class CreatepointPage implements OnInit, OnDestroy {
  name = '';
  category: SpotCategory = 'Kafe';
  status: SpotStatus = 'Buka';
  address = '';
  notes = '';
  coordinates = `${JOGJA_CENTER[0].toFixed(6)}, ${JOGJA_CENTER[1].toFixed(6)}`;
  editMode = false;
  pointKey = '';
  saving = false;

  categories = SPOT_CATEGORIES;
  statuses = SPOT_STATUSES;
  map!: L.Map;
  private marker?: L.Marker;

  private navCtrl = inject(NavController);
  private alertCtrl = inject(AlertController);
  private toastCtrl = inject(ToastController);
  private dataService = inject(DataService);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit() {
    const pointKey = this.route.snapshot.queryParamMap.get('key');
    if (pointKey) {
      this.editMode = true;
      this.pointKey = pointKey;
    }

    setTimeout(async () => {
      let initialCoordinates: [number, number] = [...JOGJA_CENTER];
      if (this.editMode) {
        const point = await this.dataService.getPoint(this.pointKey);
        if (point) {
          this.name = point.name;
          this.category = point.category;
          this.status = point.status;
          this.address = point.address ?? '';
          this.notes = point.notes;
          this.coordinates = point.coordinates;
          const parsed = this.dataService.parseCoordinates(point.coordinates);
          if (parsed) {
            initialCoordinates = parsed;
          }
        }
      }

      this.cdr.markForCheck();
      const mapContainer = document.getElementById('mapcreate');
      if (!mapContainer) {
        return;
      }

      this.map = L.map(mapContainer).setView(initialCoordinates, 14);
      const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      });
      const esri = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        { attribution: 'ESRI World Imagery' }
      );
      osm.addTo(this.map);
      L.control.layers({ OpenStreetMap: osm, 'Esri Satelit': esri }).addTo(this.map);

      this.marker = L.marker(initialCoordinates, {
        draggable: true,
        icon: this.buildPinIcon(this.category),
      }).addTo(this.map);

      this.marker.bindPopup('Geser pin atau ketuk peta<br>untuk menentukan lokasi spot').openPopup();

      this.marker.on('dragend', (e) => {
        const latlng = e.target.getLatLng();
        this.coordinates = `${latlng.lat.toFixed(6)}, ${latlng.lng.toFixed(6)}`;
        this.cdr.markForCheck();
      });

      this.map.on('click', (e: L.LeafletMouseEvent) => {
        this.marker?.setLatLng(e.latlng);
        this.coordinates = `${e.latlng.lat.toFixed(6)}, ${e.latlng.lng.toFixed(6)}`;
        this.cdr.markForCheck();
      });
    });
  }

  ionViewDidEnter() {
    if (this.map) {
      setTimeout(() => this.map.invalidateSize(), 150);
    }
  }

  ngOnDestroy() {
    if (this.map) {
      this.map.remove();
    }
  }

  onCategoryChange() {
    if (this.marker) {
      this.marker.setIcon(this.buildPinIcon(this.category));
    }
  }

  private buildPinIcon(category: SpotCategory): L.DivIcon {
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

  async save() {
    if (!this.name.trim()) {
      await this.showAlert('Nama Wajib Diisi', 'Masukkan nama tempat terlebih dahulu.');
      return;
    }

    if (!this.dataService.parseCoordinates(this.coordinates)) {
      await this.showAlert('Koordinat Tidak Valid', 'Ketuk peta atau masukkan format latitude, longitude.');
      return;
    }

    this.saving = true;
    try {
      const pointData = {
        name: this.name,
        category: this.category,
        status: this.status,
        address: this.address,
        notes: this.notes,
        coordinates: this.coordinates,
      };
      if (this.editMode && this.pointKey) {
        await this.dataService.updatePoint(this.pointKey, pointData);
      } else {
        await this.dataService.savePoint(pointData);
      }

      const toast = await this.toastCtrl.create({
        message: this.editMode ? 'Spot berhasil diperbarui!' : 'Spot baru berhasil disimpan!',
        duration: 2200,
        color: 'success',
        position: 'top',
      });
      await toast.present();
      this.navCtrl.back();
    } catch (error: any) {
      await this.showAlert('Gagal Menyimpan', error?.message || 'Periksa koneksi Firebase Anda.');
    } finally {
      this.saving = false;
      this.cdr.markForCheck();
    }
  }

  private async showAlert(header: string, message: string) {
    const alert = await this.alertCtrl.create({ header, message, buttons: ['OK'] });
    await alert.present();
  }
}
