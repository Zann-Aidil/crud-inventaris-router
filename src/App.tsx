import React, { useEffect, useMemo, useState } from 'react';
import { DATA_PERANGKAT_AWAL } from './data/perangkatAwal';
import type { InputPerangkat, PerangkatJaringan } from './types/inventaris';
import { susunIsiCsvInventaris } from './utils/kalkulatorCidr';
import { FormPerangkat } from './components/FormPerangkat';
import { TabelPerangkat } from './components/TabelPerangkat';
import { PanelKalkulatorSubnet } from './components/PanelKalkulatorSubnet';

const KUNCI_PENYIMPANAN = 'inventaris_router_lab_v1';
const KUNCI_TEMA = 'inventaris_router_tema';

export function App(): React.ReactElement {
  const [daftarPerangkat, setDaftarPerangkat] = useState<PerangkatJaringan[]>([]);
  const [statusData, setStatusData] = useState<'memuat' | 'siap' | 'galat'>('memuat');
  const [pesanGalatData, setPesanGalatData] = useState<string | null>(null);
  const [pesanStatus, setPesanStatus] = useState<string | null>(null);

  const [kataKunci, setKataKunci] = useState<string>('');
  const [filterKategori, setFilterKategori] = useState<string>('');
  const [filterKondisi, setFilterKondisi] = useState<string>('');
  const [dataEdit, setDataEdit] = useState<PerangkatJaringan | null>(null);
  const [cidrKalkulator, setCidrKalkulator] = useState<string>('10.20.99.1/24');
  const [modeGelap, setModeGelap] = useState<boolean>(false);

  useEffect(() => {
    try {
      const temaTersimpan = localStorage.getItem(KUNCI_TEMA);
      const pilihGelap =
        temaTersimpan === 'gelap' ||
        (!temaTersimpan &&
          typeof window !== 'undefined' &&
          window.matchMedia('(prefers-color-scheme: dark)').matches);
      setModeGelap(pilihGelap);
      document.documentElement.classList.toggle('dark', pilihGelap);
    } catch {
      setModeGelap(false);
    }
  }, []);

  useEffect(() => {
    try {
      const mentah = localStorage.getItem(KUNCI_PENYIMPANAN);
      if (!mentah) {
        setDaftarPerangkat(DATA_PERANGKAT_AWAL);
        localStorage.setItem(KUNCI_PENYIMPANAN, JSON.stringify(DATA_PERANGKAT_AWAL));
        setStatusData('siap');
        return;
      }
      const terurai = JSON.parse(mentah) as unknown;
      if (!Array.isArray(terurai)) {
        throw new Error('Struktur JSON inventaris bukan berupa array.');
      }
      setDaftarPerangkat(terurai as PerangkatJaringan[]);
      setStatusData('siap');
    } catch (err) {
      const rincian = err instanceof Error ? err.message : 'Format JSON tidak dikenali';
      setPesanGalatData(`Gagal membaca data localStorage (${rincian}).`);
      setStatusData('galat');
    }
  }, []);

  function simpanKePenyimpananLokal(dataBaru: PerangkatJaringan[]): void {
    setDaftarPerangkat(dataBaru);
    try {
      localStorage.setItem(KUNCI_PENYIMPANAN, JSON.stringify(dataBaru));
    } catch {
      setPesanStatus('Perubahan aktif di layar, tetapi penyimpanan lokal peramban penuh.');
    }
  }

  function alihkanTema(): void {
    const baru = !modeGelap;
    setModeGelap(baru);
    document.documentElement.classList.toggle('dark', baru);
    try {
      localStorage.setItem(KUNCI_TEMA, baru ? 'gelap' : 'terang');
    } catch {
      // Abaikan bila mode privat peramban menolak penulisan localStorage.
    }
  }

  const daftarTersaring = useMemo(() => {
    const cari = kataKunci.trim().toLowerCase();
    return daftarPerangkat.filter((item) => {
      if (filterKategori && item.kategori !== filterKategori) return false;
      if (filterKondisi && item.kondisi !== filterKondisi) return false;
      if (!cari) return true;
      return (
        item.kode_aset.toLowerCase().includes(cari) ||
        item.nama_perangkat.toLowerCase().includes(cari) ||
        item.alamat_ip_cidr.toLowerCase().includes(cari) ||
        item.kode_lokasi_rak.toLowerCase().includes(cari) ||
        String(item.vlan_id).includes(cari)
      );
    });
  }, [daftarPerangkat, kataKunci, filterKategori, filterKondisi]);

  const ringkasanKondisi = useMemo(() => {
    const aktif = daftarPerangkat.filter((p) => p.kondisi === 'aktif').length;
    const cadangan = daftarPerangkat.filter((p) => p.kondisi === 'cadangan').length;
    const perbaikan = daftarPerangkat.filter((p) => p.kondisi === 'perbaikan').length;
    return { aktif, cadangan, perbaikan };
  }, [daftarPerangkat]);

  function tanganiSimpanPerangkat(input: InputPerangkat, idEdit: string | null): void {
    const waktuSekarang = new Date().toISOString();
    if (idEdit) {
      const diperbarui = daftarPerangkat.map((item) =>
        item.id === idEdit
          ? { ...input, id: idEdit, diperbarui_pada: waktuSekarang }
          : item
      );
      simpanKePenyimpananLokal(diperbarui);
      setDataEdit(null);
      setPesanStatus(`Perangkat ${input.kode_aset} berhasil diperbarui.`);
      return;
    }

    const perangkatBaru: PerangkatJaringan = {
      ...input,
      id: `inv-${Date.now()}`,
      diperbarui_pada: waktuSekarang
    };
    simpanKePenyimpananLokal([perangkatBaru, ...daftarPerangkat]);
    setPesanStatus(`Perangkat ${input.kode_aset} berhasil ditambahkan ke inventaris.`);
  }

  function tanganiHapusPerangkat(item: PerangkatJaringan): void {
    const konfirmasi = window.confirm(
      `Hapus aset ${item.kode_aset} (${item.nama_perangkat}) dari daftar inventaris?`
    );
    if (!konfirmasi) return;

    const sisa = daftarPerangkat.filter((p) => p.id !== item.id);
    simpanKePenyimpananLokal(sisa);
    if (dataEdit && dataEdit.id === item.id) {
      setDataEdit(null);
    }
    setPesanStatus(`Aset ${item.kode_aset} telah dihapus.`);
  }

  function tanganiPulihkanDataAwal(): void {
    simpanKePenyimpananLokal(DATA_PERANGKAT_AWAL);
    setStatusData('siap');
    setPesanGalatData(null);
    setDataEdit(null);
    setPesanStatus('Data contoh inventaris laboratorium berhasil dimuat ulang.');
  }

  function tanganiPilihEdit(item: PerangkatJaringan): void {
    setDataEdit(item);
    document.getElementById('bagian-formulir')?.scrollIntoView({ behavior: 'smooth' });
  }

  function tanganiKirimKeKalkulator(cidr: string): void {
    setCidrKalkulator(cidr);
    document.getElementById('bagian-kalkulator')?.scrollIntoView({ behavior: 'smooth' });
  }

  function tanganiEksporCsv(): void {
    if (daftarTersaring.length === 0) return;
    const isiCsv = susunIsiCsvInventaris(daftarTersaring);
    const blob = new Blob([isiCsv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const tautan = document.createElement('a');
    const tanggal = new Date().toISOString().slice(0, 10);
    tautan.href = url;
    tautan.download = `inventaris-perangkat-lab-${tanggal}.csv`;
    document.body.appendChild(tautan);
    tautan.click();
    document.body.removeChild(tautan);
    URL.revokeObjectURL(url);
    setPesanStatus(`Berkas CSV berisi ${daftarTersaring.length} baris perangkat berhasil diunduh.`);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded focus:bg-orange-800 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
      >
        Loncat ke tabel inventaris
      </a>

      <header className="border-b border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
              Inventaris Perangkat Lab Jaringan
            </h1>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
              Pencatatan router, switch manageable, trunk VLAN 802.1Q, dan kalkulator subnet CIDR.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded border border-slate-400 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
              Aktif: {ringkasanKondisi.aktif} | Cadangan: {ringkasanKondisi.cadangan} | Perbaikan:{' '}
              {ringkasanKondisi.perbaikan}
            </span>

            <button
              type="button"
              onClick={alihkanTema}
              aria-pressed={modeGelap}
              className="min-h-[44px] rounded border border-slate-500 dark:border-slate-400 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800 dark:focus-visible:outline-orange-400"
            >
              {modeGelap ? 'Gunakan Mode Terang' : 'Gunakan Mode Gelap'}
            </button>
          </div>
        </div>

        <nav
          aria-label="Navigasi bagian aplikasi"
          className="border-t border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/80"
        >
          <div className="mx-auto flex max-w-6xl flex-wrap gap-2 px-4 py-2 sm:px-6">
            <a
              href="#bagian-tabel"
              className="inline-flex min-h-[44px] items-center rounded px-3.5 py-2 text-sm font-semibold text-slate-900 dark:text-slate-100 hover:bg-white dark:hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800 dark:focus-visible:outline-orange-400"
            >
              Tabel Aset Rak
            </a>
            <a
              href="#bagian-formulir"
              className="inline-flex min-h-[44px] items-center rounded px-3.5 py-2 text-sm font-semibold text-slate-900 dark:text-slate-100 hover:bg-white dark:hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800 dark:focus-visible:outline-orange-400"
            >
              Formulir Perangkat
            </a>
            <a
              href="#bagian-kalkulator"
              className="inline-flex min-h-[44px] items-center rounded px-3.5 py-2 text-sm font-semibold text-slate-900 dark:text-slate-100 hover:bg-white dark:hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800 dark:focus-visible:outline-orange-400"
            >
              Kalkulator CIDR
            </a>
          </div>
        </nav>
      </header>

      <main id="konten-utama" className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6">
        {pesanStatus && (
          <div
            role="status"
            aria-live="polite"
            className="flex flex-wrap items-center justify-between gap-3 rounded border border-emerald-700 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-4 py-3 text-sm font-semibold text-emerald-900 dark:text-emerald-200"
          >
            <span>{pesanStatus}</span>
            <button
              type="button"
              onClick={() => setPesanStatus(null)}
              className="min-h-[38px] rounded border border-emerald-700 dark:border-emerald-400 px-3 py-1 text-xs font-bold hover:bg-emerald-100 dark:hover:bg-emerald-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
            >
              Tutup Pesan
            </button>
          </div>
        )}

        <TabelPerangkat
          daftarPerangkat={daftarTersaring}
          totalKeseluruhan={daftarPerangkat.length}
          statusData={statusData}
          pesanGalatData={pesanGalatData}
          kataKunci={kataKunci}
          filterKategori={filterKategori}
          filterKondisi={filterKondisi}
          onUbahKataKunci={setKataKunci}
          onUbahFilterKategori={setFilterKategori}
          onUbahFilterKondisi={setFilterKondisi}
          onResetFilter={() => {
            setKataKunci('');
            setFilterKategori('');
            setFilterKondisi('');
          }}
          onPulihkanDataAwal={tanganiPulihkanDataAwal}
          onPilihEdit={tanganiPilihEdit}
          onHapus={tanganiHapusPerangkat}
          onKirimKeKalkulator={tanganiKirimKeKalkulator}
          onEksporCsv={tanganiEksporCsv}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <FormPerangkat
              dataEdit={dataEdit}
              daftarKodeAset={daftarPerangkat.map((p) => p.kode_aset)}
              onSimpan={tanganiSimpanPerangkat}
              onBatalEdit={() => setDataEdit(null)}
            />
          </div>

          <div className="lg:col-span-5">
            <PanelKalkulatorSubnet cidrTerpilih={cidrKalkulator} />
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900 py-4 text-xs text-slate-700 dark:text-slate-300">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>Data inventaris disimpan pada localStorage peramban dan dapat diekspor ke format CSV.</p>
          <p>Lisensi MIT, Fauzan Aidil Luthfi (2026).</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
