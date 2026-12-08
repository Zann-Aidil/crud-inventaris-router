export type KategoriPerangkat =
  | 'router'
  | 'switch_manageable'
  | 'access_point'
  | 'kabel_trunk';

export type KondisiPerangkat =
  | 'aktif'
  | 'cadangan'
  | 'perbaikan';

export interface PerangkatJaringan {
  id: string;
  kode_aset: string;
  nama_perangkat: string;
  kategori: KategoriPerangkat;
  alamat_ip_cidr: string;
  vlan_id: number;
  kode_lokasi_rak: string;
  jumlah_port: number;
  kondisi: KondisiPerangkat;
  catatan_teknis: string;
  diperbarui_pada: string;
}

export type InputPerangkat = Omit<PerangkatJaringan, 'id' | 'diperbarui_pada'>;

export interface HasilKalkulasiCidr {
  inputAsli: string;
  prefix: number;
  subnetMask: string;
  wildcardMask: string;
  networkAddress: string;
  broadcastAddress: string;
  hostPertama: string;
  hostTerakhir: string;
  jumlahHostEfektif: number;
  kelasJaringan: string;
}

export interface TerjemahanRakDanVlan {
  formatRakValid: boolean;
  gedung: string;
  nomorRak: string;
  posisiUnit: string;
  keteranganLokasi: string;
  segmenVlan: string;
  fungsiVlan: string;
}
