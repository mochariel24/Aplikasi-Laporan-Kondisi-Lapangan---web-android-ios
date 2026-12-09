import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ambilSemuaLaporan,
  hapusLaporan,
  initDatabase,
  LaporanLapangan,
  KondisiLapangan,
  OPSI_KONDISI,
  tambahLaporan,
  updateLaporan,
} from './database';

const WARNA_KONDISI: Record<KondisiLapangan, string> = {
  Aman: '#17845b',
  'Perlu Perbaikan': '#b66b13',
  Bahaya: '#c33d43',
};

export default function App() {
  const [daftarLaporan, setDaftarLaporan] = useState<LaporanLapangan[]>([]);
  const [lokasi, setLokasi] = useState('');
  const [kondisi, setKondisi] = useState<KondisiLapangan>('Aman');
  const [deskripsi, setDeskripsi] = useState('');
  const [editId, setEditId] = useState<number | null>(null);
  const [siap, setSiap] = useState(false);
  const [menyimpan, setMenyimpan] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const muatData = useCallback(async () => {
    setDaftarLaporan(await ambilSemuaLaporan());
  }, []);

  useEffect(() => {
    let aktif = true;
    const siapkan = async () => {
      try {
        await initDatabase();
        const data = await ambilSemuaLaporan();
        if (aktif) {
          setDaftarLaporan(data);
          setSiap(true);
        }
      } catch {
        if (aktif) setError('Database belum dapat dibuka. Tutup lalu buka kembali aplikasi.');
      }
    };
    void siapkan();
    return () => {
      aktif = false;
    };
  }, []);

  const hitung = useMemo(() => ({
    aman: daftarLaporan.filter((item) => item.kondisi === 'Aman').length,
    perhatian: daftarLaporan.filter((item) => item.kondisi !== 'Aman').length,
  }), [daftarLaporan]);

  const resetForm = () => {
    setLokasi('');
    setKondisi('Aman');
    setDeskripsi('');
    setEditId(null);
  };

  const handleSimpan = async () => {
    const lokasiBersih = lokasi.trim();
    if (!lokasiBersih) {
      Alert.alert('Lokasi belum diisi', 'Masukkan nama lokasi atau titik pantau terlebih dahulu.');
      return;
    }
    setMenyimpan(true);
    setError(null);
    try {
      if (editId === null) {
        await tambahLaporan(lokasiBersih, kondisi, deskripsi);
      } else {
        await updateLaporan(editId, lokasiBersih, kondisi, deskripsi);
      }
      await muatData();
      resetForm();
    } catch {
      setError('Laporan gagal disimpan. Silakan coba kembali.');
    } finally {
      setMenyimpan(false);
    }
  };

  const konfirmasiHapus = (id: number) => {
    Alert.alert('Hapus laporan?', 'Laporan yang dihapus tidak dapat dikembalikan.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            try {
              await hapusLaporan(id);
              await muatData();
              if (editId === id) resetForm();
            } catch {
              setError('Laporan gagal dihapus. Silakan coba kembali.');
            }
          })();
        },
      },
    ]);
  };

  const mulaiEdit = (item: LaporanLapangan) => {
    setEditId(item.id);
    setLokasi(item.lokasi);
    setKondisi(item.kondisi);
    setDeskripsi(item.deskripsi);
  };

  const renderLaporan = ({ item }: { item: LaporanLapangan }) => (
    <View style={styles.reportCard}>
      <View style={styles.reportTop}>
        <View style={styles.reportHeading}>
          <Text style={styles.reportLocation}>{item.lokasi}</Text>
          <Text style={styles.reportDate}>{item.tanggal}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: WARNA_KONDISI[item.kondisi] }]}>
          <Text style={styles.badgeText}>{item.kondisi}</Text>
        </View>
      </View>
      {item.deskripsi ? <Text style={styles.reportDescription}>{item.deskripsi}</Text> : null}
      <View style={styles.reportActions}>
        <TouchableOpacity accessibilityRole="button" onPress={() => mulaiEdit(item)}>
          <Text style={styles.editText}>Ubah</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" onPress={() => konfirmasiHapus(item.id)}>
          <Text style={styles.deleteText}>Hapus</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const header = (
    <View>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>PEMANTAUAN LAPANGAN</Text>
        <Text style={styles.title}>Laporan Kondisi Lapangan</Text>
        <Text style={styles.subtitle}>Catat temuan, pantau kondisi, dan tindak lanjuti dengan mudah.</Text>
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{daftarLaporan.length}</Text>
            <Text style={styles.summaryLabel}>Total laporan</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{hitung.aman}</Text>
            <Text style={styles.summaryLabel}>Kondisi aman</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{hitung.perhatian}</Text>
            <Text style={styles.summaryLabel}>Perlu perhatian</Text>
          </View>
        </View>
      </View>

      <View style={styles.sectionHeading}>
        <View>
          <Text style={styles.sectionTitle}>{editId === null ? 'Buat laporan' : 'Ubah laporan'}</Text>
          <Text style={styles.sectionCaption}>Isi detail kondisi yang ditemukan.</Text>
        </View>
        {editId !== null ? (
          <TouchableOpacity onPress={resetForm} accessibilityRole="button">
            <Text style={styles.cancelText}>Batal ubah</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.formCard}>
        <Text style={styles.label}>Lokasi / titik pantau <Text style={styles.required}>*</Text></Text>
        <TextInput
          accessibilityLabel="Lokasi atau titik pantau"
          style={styles.input}
          placeholder="Contoh: Gudang sektor B"
          placeholderTextColor="#9aa6a2"
          value={lokasi}
          onChangeText={setLokasi}
          maxLength={120}
          returnKeyType="next"
        />
        <Text style={styles.label}>Status kondisi</Text>
        <View style={styles.statusRow}>
          {OPSI_KONDISI.map((item) => {
            const dipilih = kondisi === item;
            return (
              <TouchableOpacity
                key={item}
                accessibilityRole="button"
                accessibilityState={{ selected: dipilih }}
                onPress={() => setKondisi(item)}
                style={[styles.statusButton, dipilih && { backgroundColor: WARNA_KONDISI[item], borderColor: WARNA_KONDISI[item] }]}
              >
                <Text style={[styles.statusText, dipilih && styles.statusTextSelected]}>{item}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <Text style={styles.label}>Catatan / deskripsi</Text>
        <TextInput
          accessibilityLabel="Catatan atau deskripsi temuan"
          style={[styles.input, styles.textArea]}
          placeholder="Jelaskan kondisi atau tindak lanjut yang diperlukan..."
          placeholderTextColor="#9aa6a2"
          value={deskripsi}
          onChangeText={setDeskripsi}
          multiline
          maxLength={1000}
          textAlignVertical="top"
        />
        <TouchableOpacity
          accessibilityRole="button"
          disabled={!siap || menyimpan}
          onPress={() => void handleSimpan()}
          style={[styles.saveButton, (!siap || menyimpan) && styles.disabledButton]}
        >
          {menyimpan ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveButtonText}>{editId === null ? 'Simpan laporan' : 'Perbarui laporan'}</Text>}
        </TouchableOpacity>
      </View>

      <View style={[styles.sectionHeading, styles.listHeading]}>
        <View>
          <Text style={styles.sectionTitle}>Laporan tersimpan</Text>
          <Text style={styles.sectionCaption}>Data tersimpan di perangkat ini.</Text>
        </View>
        <Text style={styles.countPill}>{daftarLaporan.length}</Text>
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );

  if (!siap && !error) {
    return (
      <SafeAreaView style={styles.loadingScreen}>
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color="#17845b" />
        <Text style={styles.loadingText}>Menyiapkan penyimpanan...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          data={daftarLaporan}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderLaporan}
          ListHeaderComponent={header}
          ListEmptyComponent={<Text style={styles.emptyText}>Belum ada laporan. Tambahkan laporan pertama di atas.</Text>}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: '#f3f6f4' },
  loadingScreen: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f3f6f4', gap: 12 },
  loadingText: { color: '#5d6a65', fontSize: 14 },
  listContent: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 36 },
  hero: { backgroundColor: '#123e35', borderRadius: 22, padding: 22, marginBottom: 25 },
  eyebrow: { color: '#9dd7b8', fontSize: 11, fontWeight: '800', letterSpacing: 1.4, marginBottom: 9 },
  title: { color: '#fff', fontSize: 27, fontWeight: '800', letterSpacing: -0.6 },
  subtitle: { color: '#d2e5dd', fontSize: 13, lineHeight: 19, marginTop: 7, maxWidth: 300 },
  summaryRow: { flexDirection: 'row', gap: 9, marginTop: 20 },
  summaryCard: { flex: 1, minHeight: 66, borderRadius: 13, padding: 10, backgroundColor: 'rgba(255,255,255,0.10)', justifyContent: 'center' },
  summaryNumber: { color: '#fff', fontSize: 20, fontWeight: '800' },
  summaryLabel: { color: '#d2e5dd', fontSize: 10, marginTop: 3 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  sectionTitle: { color: '#1d302a', fontSize: 18, fontWeight: '800' },
  sectionCaption: { color: '#78847f', fontSize: 12, marginTop: 3 },
  cancelText: { color: '#17845b', fontSize: 12, fontWeight: '700' },
  formCard: { backgroundColor: '#fff', borderRadius: 18, padding: 17, marginBottom: 24, borderWidth: 1, borderColor: '#e8eeea' },
  label: { color: '#33443d', fontSize: 12, fontWeight: '700', marginBottom: 7 },
  required: { color: '#c33d43' },
  input: { minHeight: 46, borderWidth: 1, borderColor: '#e1e8e3', borderRadius: 11, paddingHorizontal: 12, paddingVertical: 11, marginBottom: 15, color: '#1d302a', backgroundColor: '#fbfcfb', fontSize: 14 },
  textArea: { minHeight: 90, marginBottom: 16 },
  statusRow: { flexDirection: 'row', gap: 7, marginBottom: 16 },
  statusButton: { flex: 1, minHeight: 42, borderRadius: 10, borderWidth: 1, borderColor: '#dfe7e1', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  statusText: { color: '#596760', fontSize: 10, fontWeight: '700', textAlign: 'center' },
  statusTextSelected: { color: '#fff' },
  saveButton: { minHeight: 48, borderRadius: 12, backgroundColor: '#17845b', alignItems: 'center', justifyContent: 'center' },
  disabledButton: { opacity: 0.55 },
  saveButtonText: { color: '#fff', fontSize: 14, fontWeight: '800' },
  listHeading: { marginBottom: 12 },
  countPill: { color: '#17845b', backgroundColor: '#e1f2e9', borderRadius: 20, overflow: 'hidden', paddingHorizontal: 11, paddingVertical: 6, fontWeight: '800', fontSize: 12 },
  errorText: { color: '#a82e35', backgroundColor: '#fff0ef', padding: 11, borderRadius: 10, marginBottom: 10, fontSize: 12 },
  emptyText: { color: '#7a8780', textAlign: 'center', paddingHorizontal: 24, paddingVertical: 25, fontSize: 13, lineHeight: 20 },
  reportCard: { backgroundColor: '#fff', borderRadius: 16, borderWidth: 1, borderColor: '#e8eeea', padding: 15, marginBottom: 10 },
  reportTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  reportHeading: { flex: 1 },
  reportLocation: { color: '#20342d', fontSize: 15, fontWeight: '800' },
  reportDate: { color: '#89948e', fontSize: 11, marginTop: 4 },
  badge: { borderRadius: 7, paddingHorizontal: 9, paddingVertical: 6 },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  reportDescription: { color: '#58665f', fontSize: 13, lineHeight: 19, marginTop: 12 },
  reportActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 19, borderTopWidth: 1, borderTopColor: '#edf1ee', paddingTop: 11, marginTop: 12 },
  editText: { color: '#1677a7', fontSize: 12, fontWeight: '800' },
  deleteText: { color: '#bd3d42', fontSize: 12, fontWeight: '800' },
});
