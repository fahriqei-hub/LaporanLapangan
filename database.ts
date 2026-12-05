import * as SQLite from 'expo-sqlite';

export type Kondisi = 'Aman' | 'Perlu Perbaikan' | 'Bahaya';

export interface LaporanLapangan {
  id: number;
  lokasi: string;
  kondisi: Kondisi;
  deskripsi: string;
  tanggal: string;
}

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

// Membuka atau membuat database lokal (hanya sekali)
export const getDBConnection = () => {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync('laporan_lapangan.db');
  }
  return dbPromise;
};

// Membuat tabel jika belum ada
export const initDatabase = async () => {
  const db = await getDBConnection();
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS laporan (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lokasi TEXT NOT NULL,
      kondisi TEXT NOT NULL,
      deskripsi TEXT,
      tanggal TEXT NOT NULL
    );
  `);
};

// CREATE
export const tambahLaporan = async (
  lokasi: string,
  kondisi: string,
  deskripsi: string
) => {
  const db = await getDBConnection();
  const tanggal = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  const result = await db.runAsync(
    'INSERT INTO laporan (lokasi, kondisi, deskripsi, tanggal) VALUES (?, ?, ?, ?)',
    [lokasi, kondisi, deskripsi, tanggal]
  );
  return result.lastInsertRowId;
};

// READ
export const ambilSemuaLaporan = async (): Promise<LaporanLapangan[]> => {
  const db = await getDBConnection();
  return await db.getAllAsync<LaporanLapangan>(
    'SELECT * FROM laporan ORDER BY id DESC'
  );
};

// UPDATE
export const updateLaporan = async (
  id: number,
  lokasi: string,
  kondisi: string,
  deskripsi: string
) => {
  const db = await getDBConnection();
  await db.runAsync(
    'UPDATE laporan SET lokasi = ?, kondisi = ?, deskripsi = ? WHERE id = ?',
    [lokasi, kondisi, deskripsi, id]
  );
};

// DELETE
export const hapusLaporan = async (id: number) => {
  const db = await getDBConnection();
  await db.runAsync('DELETE FROM laporan WHERE id = ?', [id]);
};