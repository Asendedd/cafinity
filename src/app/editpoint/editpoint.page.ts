import { ChangeDetectorRef, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NavController, AlertController, ToastController } from '@ionic/angular';
import * as L from 'leaflet';
import {
  DataService,
  SPOT_CATEGORIES,
  SPOT_STATUSES,
  SpotCategory,
  SpotStatus,
} from '../data.service';

@Component({
  selector: 'app-editpoint',
  templateUrl: './editpoint.page.html',
  styleUrls: ['./editpoint.page.scss'],
  standalone: false,
})
export class EditpointPage implements OnInit, OnDestroy {
  map!: L.Map;
  private marker?: L.Marker;

  key = '';
  name = '';
  category: SpotCategory = 'Kafe';
  status: SpotStatus = 'Buka';
  address = '';
  notes = '';
  coordinates = '';
  saving = false;
  notFound = false;

  categories = SPOT_CATEGORIES;
  statuses = SPOT_STATUSES;

  private route = inject(ActivatedRoute);
  private navCtrl = inject(NavController);
  private alertCtrl = inject(AlertController);
  private toastCtrl = inject(ToastController);
  private dataService = inject(DataService);
  private cdr = inject(ChangeDetectorRef);

  async ngOnInit() {
    this.key = this.route.snapshot.paramMap.get('key') || '';
    let point = null;
    try {
      point = await this.dataService.getPoint(this.key);
    } catch {
      this.notFound = true;
      this.cdr.markForCheck();
      return;
    }
    if (!point) {
      this.notFound = true;
      this.cdr.markForCheck();
      return;
    }

    this.name = point.name;
    this.category = point.category;
    this.status = point.status;
    this.address = point.address ?? '';
    this.notes = point.notes;
    this.coordinates = point.coordinates;
    this.cdr.markForCheck();

    const parsed = this.dataService.parseCoordinates(point.coordinates);
    if (!parsed) {
      return;
    }

    setTimeout(() => {
      const mapContainer = document.getElementById('mapedit');
      if (!mapContainer) {
        return;
      }

      this.map = L.map(mapContainer).setView(parsed, 15);
      const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      });
      const esri = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        { attribution: 'ESRI World Imagery' }
      );
      osm.addTo(this.map);
      L.control.layers({ OpenStreetMap: osm, 'Esri Satelit': esri }).addTo(this.map);

      this.marker = L.marker(parsed, {
        draggable: true,
        icon: this.buildPinIcon(this.category),
      }).addTo(this.map);
      this.marker.bindPopup('Geser pin atau ketuk peta untuk mengubah lokasi').openPopup();

      this.marker.on('dragend', (event) => {
        const latLng = event.target.getLatLng();
        this.coordinates = `${latLng.lat.toFixed(6)}, ${latLng.lng.toFixed(6)}`;
        this.cdr.markForCheck();
      });

      this.map.on('click', (event: L.LeafletMouseEvent) => {
        this.marker?.setLatLng(event.latlng);
        this.coordinates = `${event.latlng.lat.toFixed(6)}, ${event.latlng.lng.toFixed(6)}`;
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
      await this.dataService.updatePoint(this.key, {
        name: this.name,
        category: this.category,
        status: this.status,
        address: this.address,
        notes: this.notes,
        coordinates: this.coordinates,
      });

      const toast = await this.toastCtrl.create({
        message: 'Perubahan spot berhasil disimpan!',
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

  async confirmDelete() {
    const alert = await this.alertCtrl.create({
      header: 'Hapus Spot?',
      message: `Yakin ingin menghapus "${this.name}" secara permanen?`,
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Hapus',
          role: 'destructive',
          handler: async () => {
            await this.dataService.deletePoint(this.key);
            const toast = await this.toastCtrl.create({
              message: `"${this.name}" telah dihapus.`,
              duration: 2000,
              color: 'medium',
              position: 'top',
            });
            await toast.present();
            this.navCtrl.back();
          },
        },
      ],
    });
    await alert.present();
  }

  private async showAlert(header: string, message: string) {
    const alert = await this.alertCtrl.create({ header, message, buttons: ['OK'] });
    await alert.present();
  }
}
