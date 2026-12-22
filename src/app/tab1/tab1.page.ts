import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { DataService, SpotsResult, StudySpot } from '../data.service';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: false,
})
export class Tab1Page implements OnInit {
  spots: StudySpot[] = [];
  recommendedSpots: StudySpot[] = [];
  usingDemo = true;
  offline = false;
  loading = false;
  seeding = false;

  totalSpots = 0;
  kafeCount = 0;
  warmindoCount = 0;
  perpusCount = 0;
  bukaCount = 0;
  sepiCount = 0;
  ramaiCount = 0;

  private dataService = inject(DataService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);
  private alertCtrl = inject(AlertController);
  private toastCtrl = inject(ToastController);

  ngOnInit() {
    // Tampilkan data instan tanpa buffering
    this.applyResult(this.dataService.getInstantSpots());
  }

  ionViewWillEnter() {
    // Segarkan data di belakang layar tanpa menyembunyikan tampilan
    void this.loadDashboard();
  }

  private applyResult(result: SpotsResult) {
    this.spots = result.spots;
    this.usingDemo = result.usingDemo;
    this.offline = !!result.offline;

    this.totalSpots = this.spots.length;
    this.kafeCount = this.spots.filter((s) => s.category === 'Kafe').length;
    this.warmindoCount = this.spots.filter((s) => s.category === 'Warmindo').length;
    this.perpusCount = this.spots.filter((s) => s.category === 'Perpustakaan').length;

    this.bukaCount = this.spots.filter((s) => s.status === 'Buka').length;
    this.sepiCount = this.spots.filter((s) => s.status === 'Sepi').length;
    this.ramaiCount = this.spots.filter((s) => s.status === 'Ramai').length;

    const sepiFirst = this.spots.filter((s) => s.status === 'Sepi');
    const bukaNext = this.spots.filter((s) => s.status === 'Buka');
    this.recommendedSpots = [...sepiFirst, ...bukaNext].slice(0, 3);
  }

  async loadDashboard(event?: any) {
    try {
      const result = await this.dataService.getAllSpots(!!event);
      this.applyResult(result);
    } finally {
      this.loading = false;
      this.cdr.markForCheck();
      if (event) {
        event.target.complete();
      }
    }
  }

  async seedJogjaData() {
    this.seeding = true;
    try {
      const added = await this.dataService.seedDummySpots();
      const toast = await this.toastCtrl.create({
        message:
          added > 0
            ? `${added} spot contoh Jogja berhasil disimpan ke Firebase.`
            : 'Semua spot contoh Jogja sudah ada di Firebase.',
        duration: 2500,
        color: 'success',
        position: 'top',
      });
      await toast.present();
      await this.loadDashboard();
    } catch (error: any) {
      const alert = await this.alertCtrl.create({
        header: 'Gagal Menyimpan Data',
        message: error?.message || 'Periksa koneksi atau rules Firebase Realtime Database.',
        buttons: ['OK'],
      });
      await alert.present();
    } finally {
      this.seeding = false;
      this.cdr.markForCheck();
    }
  }

  openOnMap(spot?: StudySpot) {
    if (spot?.key) {
      void this.router.navigate(['/tabs/maps'], { queryParams: { focus: spot.key } });
    } else {
      void this.router.navigate(['/tabs/maps']);
    }
  }

  getCategoryIcon(category: string): string {
    if (category === 'Warmindo') {
      return 'restaurant-outline';
    }
    if (category === 'Perpustakaan') {
      return 'library-outline';
    }
    return 'cafe-outline';
  }

  getCategoryColor(category: string): string {
    if (category === 'Warmindo') {
      return 'secondary';
    }
    if (category === 'Perpustakaan') {
      return 'tertiary';
    }
    return 'primary';
  }

  getStatusColor(status: string): string {
    if (status === 'Sepi') {
      return 'primary';
    }
    if (status === 'Ramai') {
      return 'warning';
    }
    return 'success';
  }
}
