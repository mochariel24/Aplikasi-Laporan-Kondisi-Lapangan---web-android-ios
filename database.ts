import * as SQLite from 'expo-sqlite';

export const OPSI_KONDISI = ['Aman', 'Perlu Perbaikan', 'Bahaya'] as const;
export type KondisiLapangan = (typeof OPSI_KONDISI)[number];

export interface LaporanLapangan {
  id: number;
  lokasi: string;
  kondisi: KondisiLapangan;
  deskripsi: string;
  tanggal: string;
}

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function getDBConnection(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync('laporan_lapangan.db').catch((error) => {
      databasePromise = null;
      throw error;
    });
  }
  return databasePromise;
}

export async function initDatabase(): Promise<void> {
  const db = await getDBConnection();
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS laporan (
      id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
      lokasi TEXT NOT NULL,
      kondisi TEXT NOT NULL CHECK (kondisi IN ('Aman', 'Perlu Perbaikan', 'Bahaya')),
      deskripsi TEXT NOT NULL DEFAULT '',
      tanggal TEXT NOT NULL
    );
  `);
}

export async function ambilSemuaLaporan(): Promise<LaporanLapangan[]> {
  const db = await getDBConnection();
  return db.getAllAsync<LaporanLapangan>(
    'SELECT id, lokasi, kondisi, deskripsi, tanggal FROM laporan ORDER BY id DESC',
  );
}

export async function tambahLaporan(
  lokasi: string,
  kondisi: KondisiLapangan,
  deskripsi: string,
): Promise<number> {
  const db = await getDBConnection();
  const tanggal = new Date().toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const result = await db.runAsync(
    'INSERT INTO laporan (lokasi, kondisi, deskripsi, tanggal) VALUES (?, ?, ?, ?)',
    [lokasi.trim(), kondisi, deskripsi.trim(), tanggal],
  );
  return result.lastInsertRowId;
}

export async function updateLaporan(
  id: number,
  lokasi: string,
  kondisi: KondisiLapangan,
  deskripsi: string,
): Promise<void> {
  const db = await getDBConnection();
  await db.runAsync(
    'UPDATE laporan SET lokasi = ?, kondisi = ?, deskripsi = ? WHERE id = ?',
    [lokasi.trim(), kondisi, deskripsi.trim(), id],
  );
}

export async function hapusLaporan(id: number): Promise<void> {
  const db = await getDBConnection();
  await db.runAsync('DELETE FROM laporan WHERE id = ?', [id]);
}
