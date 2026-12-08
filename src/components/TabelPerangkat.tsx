import React from 'react';
import type {
  KategoriPerangkat,
  KondisiPerangkat,
  PerangkatJaringan
} from '../types/inventaris';
import { terjemahkanKodeRakDanVlan } from '../utils/polaKodeRak';

interface PropsTabelPerangkat {
  daftarPerangkat: PerangkatJaringan[];
  totalKeseluruhan: number;
  statusData: 'memuat' | 'siap' | 'galat';
  pesanGalatData: string | null;
  kataKunci: string;
  filterKategori: string;
  filterKondisi: string;
  onUbahKataKunci: (nilai: string) => void;
  onUbahFilterKategori: (nilai: string) => void;
  onUbahFilterKondisi: (nilai: string) => void;
  onResetFilter: () => void;
  onPulihkanDataAwal: () => void;
  onPilihEdit: (item: PerangkatJaringan) => void;
  onHapus: (item: PerangkatJaringan) => void;
  onKirimKeKalkulator: (cidr: string) => void;
  onEksporCsv: () => void;
}

const LABEL_KATEGORI: Record<KategoriPerangkat, string> = {
  router: 'Router',
  switch_manageable: 'Switch Manageable',
  access_point: 'Access Point',
  kabel_trunk: 'Kabel Trunk'
};

function gayaLencanaKondisi(kondisi: KondisiPerangkat): { teks: string; kelas: string } {
  if (kondisi === 'aktif') {
    return {
      teks: 'AKTIF',
      kelas:
        'border-emerald-700 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-200'
    };
  }
  if (kondisi === 'cadangan') {
    return {
      teks: 'CADANGAN',
      kelas:
        'border-amber-700 dark:border-amber-400 bg-amber-50 dark:bg-amber-950 text-amber-950 dark:text-amber-200'
    };
  }
  return {
    teks: 'PERBAIKAN',
    kelas:
      'border-red-700 dark:border-red-400 bg-red-50 dark:bg-red-950 text-red-900 dark:text-red-200'
  };
}

export function TabelPerangkat({
  daftarPerangkat,
  totalKeseluruhan,
  statusData,
  pesanGalatData,
  kataKunci,
  filterKategori,
  filterKondisi,
  onUbahKataKunci,
  onUbahFilterKategori,
  onUbahFilterKondisi,
  onResetFilter,
  onPulihkanDataAwal,
  onPilihEdit,
  onHapus,
  onKirimKeKalkulator,
  onEksporCsv
}: PropsTabelPerangkat): React.ReactElement {
  const kelasKontrol =
    'w-full min-h-[44px] rounded border border-slate-500 dark:border-slate-400 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800 dark:focus-visible:outline-orange-400';

  const kelasTombolSekunder =
    'min-h-[44px] rounded border border-slate-500 dark:border-slate-400 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800 dark:focus-visible:outline-orange-400';

  return (
    <section
      id="bagian-tabel"
      aria-labelledby="judul-tabel-inventaris"
      className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-5"
    >
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="judul-tabel-inventaris" className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Daftar Inventaris Perangkat Rak
          </h2>
          <p className="mt-0.5 text-sm text-slate-700 dark:text-slate-300">
            Menampilkan {daftarPerangkat.length} dari {totalKeseluruhan} unit perangkat tercatat.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onEksporCsv}
            disabled={daftarPerangkat.length === 0}
            className="min-h-[44px] rounded bg-orange-800 dark:bg-orange-400 px-4 py-2 text-sm font-semibold text-white dark:text-slate-950 hover:bg-orange-900 dark:hover:bg-orange-300 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800 dark:focus-visible:outline-orange-400"
          >
            Unduh CSV ({daftarPerangkat.length} Baris)
          </button>
          <button
            type="button"
            onClick={onPulihkanDataAwal}
            className={kelasTombolSekunder}
          >
            Muat Ulang Data Contoh Lab
          </button>
        </div>
      </div>

      <div
        role="group"
        aria-label="Penyaring daftar perangkat"
        className="mb-4 grid grid-cols-1 gap-3 rounded bg-slate-100 dark:bg-slate-900 p-3.5 sm:grid-cols-2 lg:grid-cols-3"
      >
        <div>
          <label htmlFor="cari-aset" className="mb-1 block text-xs font-semibold text-slate-900 dark:text-slate-100">
            Cari Kode Aset, Nama, IP, atau Rak
          </label>
          <input
            id="cari-aset"
            type="search"
            placeholder="Contoh: CCR2004, 10.20, atau FT-L2"
            value={kataKunci}
            onChange={(e) => onUbahKataKunci(e.target.value)}
            className={kelasKontrol}
          />
        </div>

        <div>
          <label htmlFor="saring-kategori" className="mb-1 block text-xs font-semibold text-slate-900 dark:text-slate-100">
            Filter Kategori
          </label>
          <select
            id="saring-kategori"
            value={filterKategori}
            onChange={(e) => onUbahFilterKategori(e.target.value)}
            className={kelasKontrol}
          >
            <option value="">Semua Kategori</option>
            <option value="router">Router</option>
            <option value="switch_manageable">Switch Manageable</option>
            <option value="access_point">Access Point</option>
            <option value="kabel_trunk">Kabel Trunk / DAC</option>
          </select>
        </div>

        <div className="sm:col-span-2 lg:col-span-1">
          <label htmlFor="saring-kondisi" className="mb-1 block text-xs font-semibold text-slate-900 dark:text-slate-100">
            Filter Kondisi Fisik
          </label>
          <select
            id="saring-kondisi"
            value={filterKondisi}
            onChange={(e) => onUbahFilterKondisi(e.target.value)}
            className={kelasKontrol}
          >
            <option value="">Semua Kondisi</option>
            <option value="aktif">Aktif Beroperasi</option>
            <option value="cadangan">Unit Cadangan</option>
            <option value="perbaikan">Dalam Perbaikan</option>
          </select>
        </div>
      </div>

      {statusData === 'memuat' && (
        <div
          role="status"
          aria-live="polite"
          className="rounded border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-900 p-5 text-sm text-slate-800 dark:text-slate-200"
        >
          Memeriksa data inventaris tersimpan pada penyimpanan lokal peramban...
        </div>
      )}

      {statusData === 'galat' && (
        <div
          role="alert"
          className="rounded border border-red-700 dark:border-red-400 bg-red-50 dark:bg-red-950 p-5 text-sm text-red-900 dark:text-red-200"
        >
          <p className="font-semibold">
            {pesanGalatData || 'Data penyimpanan lokal rusak atau tidak dapat dibaca.'}
          </p>
          <button
            type="button"
            onClick={onPulihkanDataAwal}
            className={`mt-3 ${kelasTombolSekunder}`}
          >
            Pulihkan dengan Data Contoh Laboratorium
          </button>
        </div>
      )}

      {statusData === 'siap' && daftarPerangkat.length === 0 && (
        <div
          role="status"
          className="rounded border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-900 p-5 text-sm text-slate-800 dark:text-slate-200"
        >
          {totalKeseluruhan === 0 ? (
            <>
              <p className="font-semibold">Tabel inventaris masih kosong.</p>
              <p className="mt-1">
                Tambahkan perangkat melalui formulir di bawah atau klik Muat Ulang Data Contoh Lab.
              </p>
            </>
          ) : (
            <>
              <p className="font-semibold">Tidak ada perangkat yang sesuai dengan filter pencarian saat ini.</p>
              <button
                type="button"
                onClick={onResetFilter}
                className={`mt-3 ${kelasTombolSekunder}`}
              >
                Hapus Semua Filter
              </button>
            </>
          )}
        </div>
      )}

      {statusData === 'siap' && daftarPerangkat.length > 0 && (
        <div className="overflow-x-auto rounded border border-slate-300 dark:border-slate-700">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-xs font-bold text-slate-900 dark:text-slate-100">
                <th scope="col" className="px-3.5 py-3">Kode &amp; Perangkat</th>
                <th scope="col" className="px-3.5 py-3">IP CIDR &amp; Segmen VLAN</th>
                <th scope="col" className="px-3.5 py-3">Posisi Rak Fisik</th>
                <th scope="col" className="px-3.5 py-3">Kondisi</th>
                <th scope="col" className="px-3.5 py-3">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {daftarPerangkat.map((item) => {
                const terjemahan = terjemahkanKodeRakDanVlan(item.kode_lokasi_rak, item.vlan_id);
                const lencana = gayaLencanaKondisi(item.kondisi);
                return (
                  <tr key={item.id} className="align-top">
                    <td className="px-3.5 py-3">
                      <span className="font-mono text-xs font-bold text-orange-900 dark:text-orange-300">
                        {item.kode_aset}
                      </span>
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {item.nama_perangkat}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-700 dark:text-slate-300">
                        {LABEL_KATEGORI[item.kategori]} | {item.jumlah_port} port
                      </div>
                      {item.catatan_teknis && (
                        <div className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                          {item.catatan_teknis}
                        </div>
                      )}
                    </td>

                    <td className="px-3.5 py-3">
                      <code className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item.alamat_ip_cidr}
                      </code>
                      <div className="mt-1 text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {terjemahan.segmenVlan}
                      </div>
                      <div className="text-xs text-slate-700 dark:text-slate-300">
                        {terjemahan.fungsiVlan}
                      </div>
                    </td>

                    <td className="px-3.5 py-3">
                      <code className="inline-block rounded border border-slate-400 dark:border-slate-500 bg-slate-100 dark:bg-slate-900 px-2 py-0.5 font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                        {item.kode_lokasi_rak}
                      </code>
                      <div className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                        {terjemahan.keteranganLokasi}
                      </div>
                    </td>

                    <td className="px-3.5 py-3">
                      <span
                        className={`inline-block rounded border px-2.5 py-1 text-xs font-bold ${lencana.kelas}`}
                      >
                        {lencana.teks}
                      </span>
                    </td>

                    <td className="px-3.5 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onKirimKeKalkulator(item.alamat_ip_cidr)}
                          aria-label={`Hitung subnet ${item.alamat_ip_cidr}`}
                          className={kelasTombolSekunder}
                        >
                          Subnet
                        </button>
                        <button
                          type="button"
                          onClick={() => onPilihEdit(item)}
                          aria-label={`Ubah perangkat ${item.nama_perangkat}`}
                          className={kelasTombolSekunder}
                        >
                          Ubah
                        </button>
                        <button
                          type="button"
                          onClick={() => onHapus(item)}
                          aria-label={`Hapus perangkat ${item.nama_perangkat}`}
                          className="min-h-[44px] rounded border border-red-700 dark:border-red-400 bg-red-50 dark:bg-red-950 px-3 py-2 text-xs font-semibold text-red-900 dark:text-red-200 hover:bg-red-100 dark:hover:bg-red-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
