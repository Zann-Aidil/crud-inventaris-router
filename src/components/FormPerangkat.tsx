import React, { useEffect, useState } from 'react';
import type {
  InputPerangkat,
  KategoriPerangkat,
  KondisiPerangkat,
  PerangkatJaringan
} from '../types/inventaris';
import { hitungSubnetCidr, validasiFormatCidr } from '../utils/kalkulatorCidr';
import { terjemahkanKodeRakDanVlan } from '../utils/polaKodeRak';

interface PropsFormPerangkat {
  dataEdit: PerangkatJaringan | null;
  daftarKodeAset: string[];
  onSimpan: (input: InputPerangkat, idEdit: string | null) => void;
  onBatalEdit: () => void;
}

const NILAI_AWAL: InputPerangkat = {
  kode_aset: '',
  nama_perangkat: '',
  kategori: 'router',
  alamat_ip_cidr: '',
  vlan_id: 20,
  kode_lokasi_rak: '',
  jumlah_port: 8,
  kondisi: 'aktif',
  catatan_teknis: ''
};

export function FormPerangkat({
  dataEdit,
  daftarKodeAset,
  onSimpan,
  onBatalEdit
}: PropsFormPerangkat): React.ReactElement {
  const [form, setForm] = useState<InputPerangkat>(NILAI_AWAL);
  const [pesanGalat, setPesanGalat] = useState<string | null>(null);

  useEffect(() => {
    if (dataEdit) {
      setForm({
        kode_aset: dataEdit.kode_aset,
        nama_perangkat: dataEdit.nama_perangkat,
        kategori: dataEdit.kategori,
        alamat_ip_cidr: dataEdit.alamat_ip_cidr,
        vlan_id: dataEdit.vlan_id,
        kode_lokasi_rak: dataEdit.kode_lokasi_rak,
        jumlah_port: dataEdit.jumlah_port,
        kondisi: dataEdit.kondisi,
        catatan_teknis: dataEdit.catatan_teknis
      });
      setPesanGalat(null);
    } else {
      setForm(NILAI_AWAL);
      setPesanGalat(null);
    }
  }, [dataEdit]);

  const infoRakVlan = terjemahkanKodeRakDanVlan(form.kode_lokasi_rak, Number(form.vlan_id));
  const pratinjauCidr = form.alamat_ip_cidr.trim() ? hitungSubnetCidr(form.alamat_ip_cidr) : null;

  function tanganiSubmit(e: React.FormEvent<HTMLFormElement>): void {
    e.preventDefault();

    const kodeBersih = form.kode_aset.trim().toUpperCase();
    const namaBersih = form.nama_perangkat.trim();
    const cidrBersih = form.alamat_ip_cidr.trim();
    const rakBersih = form.kode_lokasi_rak.trim().toUpperCase();
    const vlanNumerik = Number(form.vlan_id);
    const portNumerik = Number(form.jumlah_port);

    if (kodeBersih.length < 4 || kodeBersih.length > 24) {
      setPesanGalat('Kode aset wajib diisi antara 4 sampai 24 karakter (contoh: LAB-RTR-03).');
      return;
    }

    const kodeAsalEdit = dataEdit ? dataEdit.kode_aset.toUpperCase() : null;
    const duplikat = daftarKodeAset.some(
      (k) => k.toUpperCase() === kodeBersih && k.toUpperCase() !== kodeAsalEdit
    );
    if (duplikat) {
      setPesanGalat(`Kode aset ${kodeBersih} sudah dipakai perangkat lain di tabel inventaris.`);
      return;
    }

    if (namaBersih.length < 3) {
      setPesanGalat('Nama perangkat minimal terdiri dari 3 karakter.');
      return;
    }

    if (!validasiFormatCidr(cidrBersih)) {
      setPesanGalat('Alamat IP harus memakai notasi IPv4/CIDR valid, misalnya 10.20.30.1/24.');
      return;
    }

    if (!Number.isInteger(vlanNumerik) || vlanNumerik < 1 || vlanNumerik > 4094) {
      setPesanGalat('VLAN ID wajib berupa bilangan bulat dalam rentang IEEE 802.1Q (1 sampai 4094).');
      return;
    }

    if (rakBersih.length < 4) {
      setPesanGalat('Kode lokasi rak wajib diisi (contoh sandi rak: FT-L2-R01-U08).');
      return;
    }

    if (!Number.isInteger(portNumerik) || portNumerik < 1 || portNumerik > 128) {
      setPesanGalat('Jumlah port fisik harus bernilai antara 1 sampai 128.');
      return;
    }

    setPesanGalat(null);
    onSimpan(
      {
        ...form,
        kode_aset: kodeBersih,
        nama_perangkat: namaBersih,
        alamat_ip_cidr: cidrBersih,
        vlan_id: vlanNumerik,
        kode_lokasi_rak: rakBersih,
        jumlah_port: portNumerik,
        catatan_teknis: form.catatan_teknis.trim()
      },
      dataEdit ? dataEdit.id : null
    );

    if (!dataEdit) {
      setForm(NILAI_AWAL);
    }
  }

  const kelasInput =
    'w-full min-h-[44px] rounded border border-slate-500 dark:border-slate-400 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800 dark:focus-visible:outline-orange-400';

  return (
    <section
      id="bagian-formulir"
      aria-labelledby="judul-form-perangkat"
      className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-5"
    >
      <div className="mb-4">
        <h2 id="judul-form-perangkat" className="text-lg font-bold text-slate-900 dark:text-slate-100">
          {dataEdit ? `Ubah Data ${dataEdit.kode_aset}` : 'Catat Perangkat Baru'}
        </h2>
        <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
          Gunakan format sandi rak seperti <code className="font-mono">FT-L2-R01-U08</code> agar lokasi fisik diterjemahkan otomatis.
        </p>
      </div>

      <form onSubmit={tanganiSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="kode_aset" className="mb-1 block text-sm font-semibold text-slate-900 dark:text-slate-100">
              Kode Aset
            </label>
            <input
              id="kode_aset"
              type="text"
              required
              placeholder="Contoh: LAB-RTR-03"
              value={form.kode_aset}
              onChange={(e) => setForm({ ...form, kode_aset: e.target.value })}
              className={`${kelasInput} font-mono`}
            />
          </div>

          <div>
            <label htmlFor="kategori" className="mb-1 block text-sm font-semibold text-slate-900 dark:text-slate-100">
              Kategori Perangkat
            </label>
            <select
              id="kategori"
              value={form.kategori}
              onChange={(e) => setForm({ ...form, kategori: e.target.value as KategoriPerangkat })}
              className={kelasInput}
            >
              <option value="router">Router</option>
              <option value="switch_manageable">Switch Manageable</option>
              <option value="access_point">Access Point</option>
              <option value="kabel_trunk">Kabel Trunk / DAC</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="nama_perangkat" className="mb-1 block text-sm font-semibold text-slate-900 dark:text-slate-100">
            Nama dan Seri Perangkat
          </label>
          <input
            id="nama_perangkat"
            type="text"
            required
            placeholder="Contoh: MikroTik CRS309-1G-8S+IN"
            value={form.nama_perangkat}
            onChange={(e) => setForm({ ...form, nama_perangkat: e.target.value })}
            className={kelasInput}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="alamat_ip_cidr" className="mb-1 block text-sm font-semibold text-slate-900 dark:text-slate-100">
              Alamat IP Manajemen (CIDR)
            </label>
            <input
              id="alamat_ip_cidr"
              type="text"
              required
              placeholder="Contoh: 10.20.30.2/24"
              value={form.alamat_ip_cidr}
              onChange={(e) => setForm({ ...form, alamat_ip_cidr: e.target.value })}
              className={`${kelasInput} font-mono`}
            />
          </div>

          <div>
            <label htmlFor="vlan_id" className="mb-1 block text-sm font-semibold text-slate-900 dark:text-slate-100">
              Alokasi VLAN ID (1 sampai 4094)
            </label>
            <input
              id="vlan_id"
              type="number"
              min={1}
              max={4094}
              required
              value={form.vlan_id}
              onChange={(e) => setForm({ ...form, vlan_id: Number(e.target.value) })}
              className={`${kelasInput} font-mono`}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-1">
            <label htmlFor="kode_lokasi_rak" className="mb-1 block text-sm font-semibold text-slate-900 dark:text-slate-100">
              Sandi Lokasi Rak
            </label>
            <input
              id="kode_lokasi_rak"
              type="text"
              required
              placeholder="FT-L2-R01-U08"
              value={form.kode_lokasi_rak}
              onChange={(e) => setForm({ ...form, kode_lokasi_rak: e.target.value })}
              className={`${kelasInput} font-mono`}
            />
          </div>

          <div>
            <label htmlFor="jumlah_port" className="mb-1 block text-sm font-semibold text-slate-900 dark:text-slate-100">
              Jumlah Port Fisik
            </label>
            <input
              id="jumlah_port"
              type="number"
              min={1}
              max={128}
              required
              value={form.jumlah_port}
              onChange={(e) => setForm({ ...form, jumlah_port: Number(e.target.value) })}
              className={kelasInput}
            />
          </div>

          <div>
            <label htmlFor="kondisi" className="mb-1 block text-sm font-semibold text-slate-900 dark:text-slate-100">
              Status Kondisi
            </label>
            <select
              id="kondisi"
              value={form.kondisi}
              onChange={(e) => setForm({ ...form, kondisi: e.target.value as KondisiPerangkat })}
              className={kelasInput}
            >
              <option value="aktif">Aktif Beroperasi</option>
              <option value="cadangan">Unit Cadangan</option>
              <option value="perbaikan">Dalam Perbaikan</option>
            </select>
          </div>
        </div>

        <div className="rounded border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-900 p-3 text-xs text-slate-800 dark:text-slate-200 space-y-1">
          <p>
            <span className="font-semibold">Terjemahan Rak &amp; VLAN:</span>{' '}
            {infoRakVlan.keteranganLokasi} | {infoRakVlan.segmenVlan} ({infoRakVlan.fungsiVlan})
          </p>
          {pratinjauCidr && (
            <p>
              <span className="font-semibold">Pratinjau Subnet:</span>{' '}
              Network <code className="font-mono">{pratinjauCidr.networkAddress}/{pratinjauCidr.prefix}</code>, mask{' '}
              <code className="font-mono">{pratinjauCidr.subnetMask}</code> ({pratinjauCidr.jumlahHostEfektif} host efektif)
            </p>
          )}
        </div>

        <div>
          <label htmlFor="catatan_teknis" className="mb-1 block text-sm font-semibold text-slate-900 dark:text-slate-100">
            Catatan Teknis Uplink / Port
          </label>
          <textarea
            id="catatan_teknis"
            rows={2}
            placeholder="Contoh: Port ether1 terhubung ke SFP2 CCR2004 memakai VLAN trunk 10,20,99"
            value={form.catatan_teknis}
            onChange={(e) => setForm({ ...form, catatan_teknis: e.target.value })}
            className={kelasInput}
          />
        </div>

        {pesanGalat && (
          <div
            role="alert"
            className="rounded border border-red-700 dark:border-red-400 bg-red-50 dark:bg-red-950 p-3 text-sm font-semibold text-red-900 dark:text-red-200"
          >
            {pesanGalat}
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="submit"
            className="min-h-[44px] rounded bg-orange-800 dark:bg-orange-400 px-5 py-2.5 text-sm font-semibold text-white dark:text-slate-950 hover:bg-orange-900 dark:hover:bg-orange-300 active:bg-orange-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800 dark:focus-visible:outline-orange-400"
          >
            {dataEdit ? 'Simpan Perubahan' : 'Tambahkan ke Inventaris'}
          </button>

          {dataEdit && (
            <button
              type="button"
              onClick={onBatalEdit}
              className="min-h-[44px] rounded border border-slate-500 dark:border-slate-400 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800 dark:focus-visible:outline-orange-400"
            >
              Batalkan Pengubahan
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
