import { Injectable } from '@angular/core';
import { ref, push, remove, get, update } from 'firebase/database';
import { database } from './firebase.service';

export type SpotCategory = 'Kafe' | 'Warmindo' | 'Perpustakaan';
export type SpotStatus = 'Buka' | 'Sepi' | 'Ramai';

export interface StudySpot {
  key?: string;
  name: string;
  category: SpotCategory;
  status: SpotStatus;
  notes: string;
  address?: string;
  coordinates: string;
  isDemo?: boolean;
}

export interface SpotsResult {
  spots: StudySpot[];
  usingDemo: boolean;
  offline?: boolean;
}

export const SPOT_CATEGORIES: SpotCategory[] = ['Kafe', 'Warmindo', 'Perpustakaan'];
export const SPOT_STATUSES: SpotStatus[] = ['Buka', 'Sepi', 'Ramai'];

export const JOGJA_CENTER: [number, number] = [-7.7712, 110.3875];

export const JOGJA_AREA_PRESETS = [
  { label: 'UGM', coordinates: '-7.771200, 110.387500' },
  { label: 'Gejayan', coordinates: '-7.766100, 110.391900' },
  { label: 'Jakal', coordinates: '-7.757000, 110.383100' },
  { label: 'Seturan', coordinates: '-7.769000, 110.405000' },
  { label: 'Kotabaru', coordinates: '-7.786500, 110.373200' },
];

export const DUMMY_JOGJA_SPOTS: StudySpot[] = [
  {
    key: 'demo-ekologi',
    name: 'Ekologi Desk & Coffee',
    category: 'Kafe',
    status: 'Sepi',
    address: 'Jl. Gambir 4, Karang Gayam, Caturtunggal',
    notes: 'Co-working adem, WiFi kencang, banyak colokan di tiap meja.',
    coordinates: '-7.764022, 110.388984',
    isDemo: true,
  },
  {
    key: 'demo-cosan-kotabaru',
    name: 'Cosan Coffee Kotabaru',
    category: 'Kafe',
    status: 'Buka',
    address: 'Jl. Patimura No. 3, Kotabaru, Yogyakarta',
    notes: 'Ruang ber-AC cukup luas, enak buat diskusi kelompok & laptopan lama.',
    coordinates: '-7.786500, 110.373200',
    isDemo: true,
  },
  {
    key: 'demo-burjo-borneo',
    name: 'Burjo Borneo Seturan',
    category: 'Warmindo',
    status: 'Ramai',
    address: 'Jl. Seturan Raya, Depok, Sleman',
    notes: 'Harga ramah kantong, makan kenyang, WiFi tersedia buat nugas santai.',
    coordinates: '-7.763000, 110.411000',
    isDemo: true,
  },
  {
    key: 'demo-warmindo-solusi',
    name: 'Warmindo Kedai Solusi',
    category: 'Warmindo',
    status: 'Buka',
    address: 'Area Karangwuni / Karanggayam, Caturtunggal',
    notes: 'Dekat kawasan kampus, hemat buat nugas malam & pesan mi/minuman.',
    coordinates: '-7.762150, 110.382830',
    isDemo: true,
  },
  {
    key: 'demo-perpus-ugm',
    name: 'Perpustakaan Pusat UGM',
    category: 'Perpustakaan',
    status: 'Sepi',
    address: 'Bulaksumur, Caturtunggal, Sleman',
    notes: 'Super tenang, AC dingin, akses WiFi kampus cepat dan meja baca luas.',
    coordinates: '-7.771200, 110.387500',
    isDemo: true,
  },
];

const FIREBASE_TIMEOUT_MS = 2500;

@Injectable({
  providedIn: 'root',
})
export class DataService {
  private cachedResult: SpotsResult | null = null;
  private inflightFetch: Promise<SpotsResult> | null = null;

  getInstantSpots(): SpotsResult {
    if (this.cachedResult) {
      return this.cachedResult;
    }
    return { spots: [...DUMMY_JOGJA_SPOTS], usingDemo: true };
  }

  private withTimeout<T>(promise: PromiseLike<T>, ms = FIREBASE_TIMEOUT_MS): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error('Koneksi Firebase melebihi batas waktu.'));
      }, ms);

      promise.then(
        (value) => {
          clearTimeout(timer);
          resolve(value);
        },
        (err) => {
          clearTimeout(timer);
          reject(err);
        }
      );
    });
  }

  normalizeSpot(key: string, raw: any): StudySpot {
    const category: SpotCategory = SPOT_CATEGORIES.includes(raw?.category)
      ? raw.category
      : 'Kafe';
    const status: SpotStatus = SPOT_STATUSES.includes(raw?.status)
      ? raw.status
      : 'Buka';

    return {
      key,
      name: String(raw?.name ?? 'Tanpa Nama').trim(),
      category,
      status,
      notes: String(raw?.notes ?? '').trim(),
      address: String(raw?.address ?? '').trim(),
      coordinates: String(raw?.coordinates ?? '').trim(),
      isDemo: false,
    };
  }

  parseCoordinates(coordinates: string): [number, number] | null {
    if (!coordinates) {
      return null;
    }
    const parts = coordinates.split(',').map((c) => parseFloat(c.trim()));
    if (parts.length !== 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) {
      return null;
    }
    return [parts[0], parts[1]];
  }

  private clearCache() {
    this.cachedResult = null;
  }

  async savePoint(point: Omit<StudySpot, 'key' | 'isDemo'>) {
    const pointsRef = ref(database, 'points');
    const res = await this.withTimeout(
      push(pointsRef, {
        name: point.name.trim(),
        category: point.category,
        status: point.status,
        notes: point.notes.trim(),
        address: (point.address ?? '').trim(),
        coordinates: point.coordinates.trim(),
      }),
      5000
    );
    this.clearCache();
    return res;
  }

  async updatePoint(key: string, point: Omit<StudySpot, 'key' | 'isDemo'>) {
    const pointRef = ref(database, `points/${key}`);
    const res = await this.withTimeout(
      update(pointRef, {
        name: point.name.trim(),
        category: point.category,
        status: point.status,
        notes: point.notes.trim(),
        address: (point.address ?? '').trim(),
        coordinates: point.coordinates.trim(),
      }),
      5000
    );
    this.clearCache();
    return res;
  }

  getPoint(key: string) {
    const pointRef = ref(database, `points/${key}`);
    return this.withTimeout(
      get(pointRef).then((snapshot) => {
        const val = snapshot.val();
        return val ? this.normalizeSpot(key, val) : null;
      }),
      5000
    );
  }

  getPoints() {
    const pointsRef = ref(database, 'points');
    return this.withTimeout(
      get(pointsRef).then((snapshot) => snapshot.val()),
      FIREBASE_TIMEOUT_MS
    );
  }

  getAllSpots(forceRefresh = false): Promise<SpotsResult> {
    if (!forceRefresh && this.inflightFetch) {
      return this.inflightFetch;
    }

    this.inflightFetch = (async () => {
      try {
        const rawPoints = await this.getPoints();
        if (rawPoints && typeof rawPoints === 'object') {
          const list = Object.keys(rawPoints)
            .map((key) => this.normalizeSpot(key, rawPoints[key]))
            .filter((spot) => this.parseCoordinates(spot.coordinates) !== null);
          if (list.length > 0) {
            const result: SpotsResult = { spots: list, usingDemo: false };
            this.cachedResult = result;
            return result;
          }
        }
        const emptyResult: SpotsResult = { spots: [...DUMMY_JOGJA_SPOTS], usingDemo: true };
        this.cachedResult = emptyResult;
        return emptyResult;
      } catch {
        if (this.cachedResult && !this.cachedResult.usingDemo) {
          return this.cachedResult;
        }
        return { spots: [...DUMMY_JOGJA_SPOTS], usingDemo: true, offline: true };
      } finally {
        this.inflightFetch = null;
      }
    })();

    return this.inflightFetch;
  }

  async seedDummySpots(): Promise<number> {
    let existingRaw: any = null;
    try {
      existingRaw = await this.getPoints();
    } catch {
      existingRaw = null;
    }

    const existingNames = new Set<string>();
    if (existingRaw && typeof existingRaw === 'object') {
      Object.values(existingRaw).forEach((item: any) => {
        if (item?.name) {
          existingNames.add(String(item.name).trim().toLowerCase());
        }
      });
    }

    let added = 0;
    for (const spot of DUMMY_JOGJA_SPOTS) {
      if (!existingNames.has(spot.name.toLowerCase())) {
        await this.savePoint({
          name: spot.name,
          category: spot.category,
          status: spot.status,
          notes: spot.notes,
          address: spot.address ?? '',
          coordinates: spot.coordinates,
        });
        added++;
      }
    }
    this.clearCache();
    return added;
  }

  removePoint(key: string) {
    return this.deletePoint(key);
  }

  async deletePoint(key: string) {
    const pointRef = ref(database, `points/${key}`);
    await this.withTimeout(remove(pointRef), 5000);
    this.clearCache();
  }
}
