import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import {
  DataService,
  JOGJA_AREA_PRESETS,
  SPOT_CATEGORIES,
  SPOT_STATUSES,
  SpotCategory,
  SpotStatus,
} from '../data.service';

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  standalone: false,
})
export class Tab3Page {
  name = '';
  category: SpotCategory = 'Kafe';
  status: SpotStatus = 'Buka';
  address = '';
  notes = '';
  coordinates = '-7.771200, 110.387500';
  saving = false;

  categories = SPOT_CATEGORIES;
  statuses = SPOT_STATUSES;
  areaPresets = JOGJA_AREA_PRESETS;

  private dataService = inject(DataService);
  private router = inject(Router);
  private alertCtrl = inject(AlertController);
  private toastCtrl = inject(ToastController);
  private cdr = inject(ChangeDetectorRef);

  applyAreaPreset(preset: { label: string; coordinates: string }) {
    this.coordinates = preset.coordinates;
    if (!this.address.trim()) {
      this.address = `Area ${preset.label}, Yogyakarta`;
    }
  }

  async saveSpot() {
    if (!this.name.trim()) {
      await this.showAlert('Nama Wajib Diisi', 'Masukkan nama kafe, warmindo, atau perpustakaan.');
      return;
    }

    if (!this.dataService.parseCoordinates(this.coordinates)) {
      await this.showAlert(
        'Koordinat Tidak Valid',
        'Gunakan format latitude, longitude. Contoh: -7.771200, 110.387500'
      );
      return;
    }

    this.saving = true;
    try {
      await this.dataService.savePoint({
        name: this.name,
        category: this.category,
        status: this.status,
        address: this.address,
        notes: this.notes,
        coordinates: this.coordinates,
      });

      const toast = await this.toastCtrl.create({
        message: `Spot "${this.name.trim()}" berhasil ditambahkan!`,
        duration: 2400,
        color: 'success',
        position: 'top',
      });
      await toast.present();

      this.name = '';
      this.category = 'Kafe';
      this.status = 'Buka';
      this.address = '';
      this.notes = '';
      this.coordinates = '-7.771200, 110.387500';

      this.cdr.markForCheck();
      void this.router.navigate(['/tabs/maps']);
    } catch (error: any) {
      await this.showAlert(
        'Gagal Menyimpan',
        error?.message || 'Terjadi kesalahan saat menyimpan ke Firebase.'
      );
    } finally {
      this.saving = false;
      this.cdr.markForCheck();
    }
  }

  private async showAlert(header: string, message: string) {
    const alert = await this.alertCtrl.create({
      header,
      message,
      buttons: ['OK'],
    });
    await alert.present();
  }
}
