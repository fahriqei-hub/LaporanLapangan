// Copyright (c) 2026 Fahri Qeizal Sabil

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ambilSemuaLaporan,
  hapusLaporan,
  initDatabase,
  LaporanLapangan,
  tambahLaporan,
  updateLaporan,
} from './database'; // Ubah menjadi '../database' jika file ini ada di app/index.tsx

type Kondisi = 'Aman' | 'Perlu Perbaikan' | 'Bahaya';

const OPSI_KONDISI: Kondisi[] = ['Aman', 'Perlu Perbaikan', 'Bahaya'];

const WARNA = {
  ink: '#12303A',
  inkSoft: '#3D5A64',
  paper: '#ECF1F2',
  surface: '#FFFFFF',
  line: '#D5DEE1',
  muted: '#6F858D',
  primary: '#0E7490',
  aman: '#1F8A5B',
  perlu: '#E08A00',
  bahaya: '#D13B3B',
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Aman':
      return WARNA.aman;
    case 'Perlu Perbaikan':
      return WARNA.perlu;
    case 'Bahaya':
      return WARNA.bahaya;
    default:
      return WARNA.muted;
  }
};

export default function LaporanScreen() {
  const [daftarLaporan, setDaftarLaporan] = useState<LaporanLapangan[]>([]);
  const [lokasi, setLokasi] = useState('');
  const [kondisi, setKondisi] = useState<Kondisi>('Aman');
  const [deskripsi, setDeskripsi] = useState('');
  const [editId, setEditId] = useState<number | null>(null);
  const [filter, setFilter] = useState<Kondisi | null>(null);
  const listRef = useRef<FlatList<LaporanLapangan>>(null);

  useEffect(() => {
    const setup = async () => {
      try {
        await initDatabase();
        await muatData();
      } catch (e) {
        console.error(e);
        Alert.alert('Error', 'Database tidak dapat dibuka.');
      }
    };
    setup();
  }, []);

  const muatData = async () => {
    const data = await ambilSemuaLaporan();
    setDaftarLaporan(data);
  };

  const jumlah = useMemo(() => {
    const hasil: Record<Kondisi, number> = {
      Aman: 0,
      'Perlu Perbaikan': 0,
      Bahaya: 0,
    };
    daftarLaporan.forEach((l) => {
      if (hasil[l.kondisi] !== undefined) hasil[l.kondisi] += 1;
    });
    return hasil;
  }, [daftarLaporan]);

  const dataTampil = useMemo(
    () => (filter ? daftarLaporan.filter((l) => l.kondisi === filter) : daftarLaporan),
    [daftarLaporan, filter]
  );

  const resetForm = () => {
    setLokasi('');
    setKondisi('Aman');
    setDeskripsi('');
    setEditId(null);
  };

  const handleSimpan = async () => {
    if (!lokasi.trim()) {
      Alert.alert('Lokasi belum diisi', 'Isi nama lokasi atau titik pantau terlebih dahulu.');
      return;
    }

    try {
      if (editId !== null) {
        await updateLaporan(editId, lokasi.trim(), kondisi, deskripsi.trim());
        Alert.alert('Tersimpan', 'Laporan berhasil diperbarui.');
      } else {
        await tambahLaporan(lokasi.trim(), kondisi, deskripsi.trim());
        Alert.alert('Tersimpan', 'Laporan baru berhasil disimpan.');
      }
      resetForm();
      await muatData();
    } catch (e) {
      console.error(e);
      Alert.alert('Gagal menyimpan', 'Data tidak dapat disimpan. Coba lagi.');
    }
  };

  const handleEdit = (item: LaporanLapangan) => {
    setEditId(item.id);
    setLokasi(item.lokasi);
    setKondisi(item.kondisi);
    setDeskripsi(item.deskripsi ?? '');
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  };

  const handleHapus = (id: number) => {
    Alert.alert('Hapus laporan?', 'Laporan yang dihapus tidak bisa dikembalikan.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            await hapusLaporan(id);
            if (editId === id) resetForm();
            await muatData();
          } catch (e) {
            console.error(e);
            Alert.alert('Gagal menghapus', 'Laporan tidak dapat dihapus.');
          }
        },
      },
    ]);
  };

  const renderRingkasan = () => (
    <View style={styles.summaryRow}>
      {OPSI_KONDISI.map((k) => {
        const aktif = filter === k;
        const warna = getStatusColor(k);
        return (
          <TouchableOpacity
            key={k}
            activeOpacity={0.8}
            onPress={() => setFilter(aktif ? null : k)}
            style={[
              styles.summaryTile,
              aktif && { backgroundColor: warna, borderColor: warna },
            ]}
          >
            <Text style={[styles.summaryCount, { color: aktif ? '#fff' : warna }]}>
              {jumlah[k]}
            </Text>
            <Text style={[styles.summaryLabel, aktif && { color: '#fff' }]}>{k}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  const renderForm = () => (
    <View style={styles.formCard}>
      <View style={styles.formTitleRow}>
        <Text style={styles.formTitle}>
          {editId !== null ? 'Ubah laporan' : 'Laporan baru'}
        </Text>
        {editId !== null && (
          <TouchableOpacity onPress={resetForm} hitSlop={8}>
            <Text style={styles.cancelLink}>Batal</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.label}>Lokasi / titik pantau</Text>
      <TextInput
        style={styles.input}
        placeholder="Contoh: Gudang Sektor B / Tiang Listrik #12"
        placeholderTextColor={WARNA.muted}
        value={lokasi}
        onChangeText={setLokasi}
      />

      <Text style={styles.label}>Status kondisi</Text>
      <View style={styles.statusContainer}>
        {OPSI_KONDISI.map((item) => {
          const aktif = kondisi === item;
          const warna = getStatusColor(item);
          return (
            <TouchableOpacity
              key={item}
              activeOpacity={0.8}
              style={[
                styles.statusButton,
                aktif && { backgroundColor: warna, borderColor: warna },
              ]}
              onPress={() => setKondisi(item)}
            >
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: aktif ? '#fff' : warna },
                ]}
              />
              <Text style={[styles.statusText, aktif && { color: '#fff' }]}>{item}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={styles.label}>Catatan temuan</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Tulis detail temuan di lapangan..."
        placeholderTextColor={WARNA.muted}
        value={deskripsi}
        onChangeText={setDeskripsi}
        multiline
      />

      <TouchableOpacity style={styles.btnSimpan} onPress={handleSimpan} activeOpacity={0.85}>
        <Text style={styles.btnText}>
          {editId !== null ? 'Simpan perubahan' : 'Simpan laporan'}
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor={WARNA.ink} />

      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Laporan Kondisi Lapangan</Text>
        <Text style={styles.heroSub}>
          {daftarLaporan.length === 0
            ? 'Belum ada laporan tercatat'
            : `${daftarLaporan.length} laporan tersimpan di perangkat ini`}
        </Text>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: WARNA.paper }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlatList
          ref={listRef}
          data={dataTampil}
          keyExtractor={(item) => item.id.toString()}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View>
              {renderRingkasan()}
              {renderForm()}
              <View style={styles.listHeaderRow}>
                <Text style={styles.sectionTitle}>
                  {filter ? `Laporan: ${filter}` : 'Semua laporan'}
                </Text>
                {filter && (
                  <TouchableOpacity onPress={() => setFilter(null)} hitSlop={8}>
                    <Text style={styles.cancelLink}>Tampilkan semua</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>
                {filter ? `Tidak ada laporan "${filter}"` : 'Belum ada laporan'}
              </Text>
              <Text style={styles.emptyText}>
                {filter
                  ? 'Ketuk "Tampilkan semua" untuk melihat laporan lain.'
                  : 'Isi formulir di atas untuk mencatat kondisi lapangan pertama.'}
              </Text>
            </View>
          }
          ListFooterComponent={
            <Text style={styles.footer}>© 2026 Fahri Qeizal Sabil</Text>
          }
          renderItem={({ item }) => {
            const warna = getStatusColor(item.kondisi);
            const sedangDiedit = editId === item.id;
            return (
              <View
                style={[
                  styles.card,
                  { borderLeftColor: warna },
                  sedangDiedit && styles.cardEditing,
                ]}
              >
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>{item.lokasi}</Text>
                  <View style={[styles.badge, { backgroundColor: warna }]}>
                    <Text style={styles.badgeText}>{item.kondisi}</Text>
                  </View>
                </View>

                <Text style={styles.cardDate}>{item.tanggal}</Text>
                {item.deskripsi ? (
                  <Text style={styles.cardDesc}>{item.deskripsi}</Text>
                ) : null}

                <View style={styles.cardActions}>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => handleEdit(item)}
                  >
                    <Text style={styles.linkEdit}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => handleHapus(item.id)}
                  >
                    <Text style={styles.linkHapus}>Hapus</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: WARNA.ink },

  hero: {
    backgroundColor: WARNA.ink,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 18,
  },
  heroTitle: { fontSize: 24, fontWeight: '800', color: '#fff', letterSpacing: 0.2 },
  heroSub: { fontSize: 13, color: '#A9C2CA', marginTop: 4 },

  listContent: {
    backgroundColor: WARNA.paper,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
    flexGrow: 1,
  },

  summaryRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  summaryTile: {
    flex: 1,
    backgroundColor: WARNA.surface,
    borderWidth: 1.5,
    borderColor: WARNA.line,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    elevation: 3,
  },
  summaryCount: { fontSize: 24, fontWeight: '800' },
  summaryLabel: { fontSize: 11, fontWeight: '600', color: WARNA.inkSoft, marginTop: 2 },

  formCard: {
    backgroundColor: WARNA.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: WARNA.line,
  },
  formTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  formTitle: { fontSize: 17, fontWeight: '700', color: WARNA.ink },
  cancelLink: { color: WARNA.primary, fontWeight: '700', fontSize: 13 },
  label: { fontSize: 13, fontWeight: '600', color: WARNA.inkSoft, marginBottom: 6 },
  input: {
    borderWidth: 1.5,
    borderColor: WARNA.line,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
    backgroundColor: '#F7FAFA',
    color: WARNA.ink,
    fontSize: 15,
  },
  textArea: { height: 84, textAlignVertical: 'top' },

  statusContainer: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  statusButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderWidth: 1.5,
    borderColor: WARNA.line,
    borderRadius: 10,
    backgroundColor: '#F7FAFA',
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 12, fontWeight: '700', color: WARNA.inkSoft },

  btnSimpan: {
    backgroundColor: WARNA.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontWeight: '800', fontSize: 15 },

  listHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: WARNA.ink },

  card: {
    backgroundColor: WARNA.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderLeftWidth: 6,
    borderWidth: 1,
    borderColor: WARNA.line,
  },
  cardEditing: { borderColor: WARNA.primary, borderWidth: 2 },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: WARNA.ink, flex: 1 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  cardDate: { fontSize: 12, color: WARNA.muted, marginTop: 4, marginBottom: 8 },
  cardDesc: { fontSize: 14, lineHeight: 20, color: WARNA.inkSoft, marginBottom: 10 },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: WARNA.line,
    paddingTop: 8,
  },
  actionBtn: { paddingHorizontal: 12, paddingVertical: 4 },
  linkEdit: { color: WARNA.primary, fontWeight: '700' },
  linkHapus: { color: WARNA.bahaya, fontWeight: '700' },

  emptyBox: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 20,
    backgroundColor: WARNA.surface,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: WARNA.line,
    borderStyle: 'dashed',
  },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: WARNA.ink },
  emptyText: { fontSize: 13, color: WARNA.muted, textAlign: 'center', marginTop: 4 },

  footer: { textAlign: 'center', fontSize: 12, color: WARNA.muted, paddingTop: 16 },
});