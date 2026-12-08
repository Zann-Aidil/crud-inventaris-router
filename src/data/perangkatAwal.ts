import type { PerangkatJaringan } from '../types/inventaris';

export const DATA_PERANGKAT_AWAL: PerangkatJaringan[] = [
  {
    id: 'inv-001',
    kode_aset: 'LAB-RTR-01',
    nama_perangkat: 'MikroTik CCR2004-16G-2S+',
    kategori: 'router',
    alamat_ip_cidr: '10.20.99.1/24',
    vlan_id: 99,
    kode_lokasi_rak: 'FT-L2-R01-U02',
    jumlah_port: 18,
    kondisi: 'aktif',
    catatan_teknis: 'Gateway utama distribusi antar-VLAN laboratorium jaringan.',
    diperbarui_pada: '2026-02-18T09:10:00.000Z'
  },
  {
    id: 'inv-002',
    kode_aset: 'LAB-SWM-01',
    nama_perangkat: 'Cisco Catalyst 2960X-24TS',
    kategori: 'switch_manageable',
    alamat_ip_cidr: '10.20.20.2/24',
    vlan_id: 20,
    kode_lokasi_rak: 'FT-L2-R01-U06',
    jumlah_port: 26,
    kondisi: 'aktif',
    catatan_teknis: 'Switch meja praktikum mahasiswa baris utara dan tengah.',
    diperbarui_pada: '2026-02-19T13:40:00.000Z'
  },
  {
    id: 'inv-003',
    kode_aset: 'LAB-SWM-02',
    nama_perangkat: 'MikroTik CRS326-24G-2S+RM',
    kategori: 'switch_manageable',
    alamat_ip_cidr: '10.20.10.3/24',
    vlan_id: 10,
    kode_lokasi_rak: 'FT-L1-R02-U10',
    jumlah_port: 26,
    kondisi: 'aktif',
    catatan_teknis: 'Switch distribusi ruang dosen dan administrasi prodi.',
    diperbarui_pada: '2026-02-21T10:05:00.000Z'
  },
  {
    id: 'inv-004',
    kode_aset: 'LAB-ACP-01',
    nama_perangkat: 'Ubiquiti UniFi U6-LR',
    kategori: 'access_point',
    alamat_ip_cidr: '10.20.40.11/25',
    vlan_id: 40,
    kode_lokasi_rak: 'REK-L3-R01-U01',
    jumlah_port: 1,
    kondisi: 'aktif',
    catatan_teknis: 'Pemancar nirkabel ruang sidang dengan daya PoE+ 48V.',
    diperbarui_pada: '2026-03-02T08:30:00.000Z'
  },
  {
    id: 'inv-005',
    kode_aset: 'LAB-TRK-01',
    nama_perangkat: 'DAC SFP+ 10G Trunk L2-R01',
    kategori: 'kabel_trunk',
    alamat_ip_cidr: '10.20.99.252/30',
    vlan_id: 99,
    kode_lokasi_rak: 'FT-L2-R01-U04',
    jumlah_port: 2,
    kondisi: 'cadangan',
    catatan_teknis: 'Jalur trunk 802.1Q cadangan antara CCR2004 dan switch praktikum.',
    diperbarui_pada: '2026-03-05T14:20:00.000Z'
  },
  {
    id: 'inv-006',
    kode_aset: 'LAB-RTR-02',
    nama_perangkat: 'MikroTik RB4011iGS+RM',
    kategori: 'router',
    alamat_ip_cidr: '10.20.110.1/26',
    vlan_id: 110,
    kode_lokasi_rak: 'SRV-L1-R03-U14',
    jumlah_port: 11,
    kondisi: 'perbaikan',
    catatan_teknis: 'Port SFP+ kendur, menunggu penggantian cage konektor.',
    diperbarui_pada: '2026-03-10T11:15:00.000Z'
  }
];
