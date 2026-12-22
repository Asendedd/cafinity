import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import {
  DataService,
  SPOT_CATEGORIES,
  SPOT_STATUSES,
  StudySpot,
} from '../data.service';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  standalone: false,
})
export class Tab2Page implements OnInit {
  spots: StudySpot[] = [];
  filteredSpots: StudySpot[] = [];
  searchQuery = '';
  selectedCategory = 'Semua';
  selectedStatus = 'Semua';
  categories = ['Semua', ...SPOT_CATEGORIES];
  statuses = ['Semua', ...SPOT_STATUSES];
  usingDemo = true;
  offline = false;
  loading = false;
  seeding = false;

  private dataService = inject(DataService);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);
  private alertCtrl = inject(AlertController);
  private toastCtrl = inject(ToastController);

  ngOnInit() {
    // Tampilkan data instan tanpa buffering
    const instant = this.dataService.getInstantSpots();
    this.spots = instant.spots;
    this.usingDemo = instant.usingDemo;
    this.offline = !!instant.offline;
    this.applyFilters();
  }

  ionViewWillEnter() {
    // Simpan data Firebase
    void this.loadSpots();
  }

  async loadSpots(event?: any) {
    try {
      const result = await this.dataService.getAllSpots(!!event);
      this.spots = result.spots;
      this.usingDemo = result.usingDemo;
      this.offline = !!result.offline;
      this.applyFilters();
    } finally {
      this.loading = false;
      // Data Firebase selesai dimuat di luar event Angular; jadwalkan render ulang.
      this.cdr.markForCheck();
      if (event) {
        event.target.complete();
      }
    }
  }

  applyFilters() {
    const query = this.searchQuery.trim().toLowerCase();
    this.filteredSpots = this.spots.filter((spot) => {
      const matchCategory =
        this.selectedCategory === 'Semua' || spot.category === this.selectedCategory;
      const matchStatus =
        this.selectedStatus === 'Semua' || spot.status === this.selectedStatus;
      const matchQuery =
        !query ||
        spot.name.toLowerCase().includes(query) ||
        spot.notes.toLowerCase().includes(query) ||
        (spot.address ?? '').toLowerCase().includes(query);
      return matchCategory && matchStatus && matchQuery;
    });
  }

  selectCategory(category: string) {
    this.selectedCategory = category;
    this.applyFilters();
  }

  selectStatus(status: string) {
    this.selectedStatus = status;
    this.applyFilters();
  }

  viewOnMap(spot: StudySpot) {
    void this.router.navigate(['/tabs/maps'], { queryParams: { focus: spot.key } });
  }

  editSpot(spot: StudySpot) {
    if (spot.isDemo || !spot.key) {
      return;
    }
    void this.router.navigate(['/editpoint', spot.key]);
  }

  async confirmDelete(spot: StudySpot) {
    if (spot.isDemo || !spot.key) {
      return;
    }
    const alert = await this.alertCtrl.create({
      header: 'Hapus Spot?',
      message: `Yakin ingin menghapus "${spot.name}" dari daftar?`,
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Hapus',
          role: 'destructive',
          handler: async () => {
            try {
              await this.dataService.deletePoint(spot.key!);
              const toast = await this.toastCtrl.create({
                message: `"${spot.name}" telah dihapus.`,
                duration: 2000,
                color: 'medium',
                position: 'top',
              });
              await toast.present();
              await this.loadSpots();
            } catch (error: any) {
              const errAlert = await this.alertCtrl.create({
                header: 'Gagal Menghapus',
                message: error?.message || 'Periksa koneksi atau rules Firebase.',
                buttons: ['OK'],
              });
              await errAlert.present();
            }
          },
        },
      ],
    });
    await alert.present();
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
      await this.loadSpots();
    } catch (error: any) {
      const alert = await this.alertCtrl.create({
        header: 'Gagal Menyimpan Data',
        message: error?.message || 'Periksa koneksi atau rules Firebase.',
        buttons: ['OK'],
      });
      await alert.present();
    } finally {
      this.seeding = false;
      this.cdr.markForCheck();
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
