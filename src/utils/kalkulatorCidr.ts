import type { HasilKalkulasiCidr, PerangkatJaringan } from '../types/inventaris';

export function ipv4KeUint32(ip: string): number | null {
  const bagian = ip.trim().split('.');
  if (bagian.length !== 4) return null;

  let hasil = 0;
  for (const segmen of bagian) {
    if (!/^\d{1,3}$/.test(segmen)) return null;
    if (segmen.length > 1 && segmen.startsWith('0')) return null;
    const nilai = Number(segmen);
    if (nilai < 0 || nilai > 255) return null;
    // Geser tanpa tanda agar bit ke-31 tidak terbaca negatif oleh operator bitwise JavaScript.
    hasil = ((hasil << 8) | nilai) >>> 0;
  }
  return hasil;
}

export function uint32KeIpv4(angka: number): string {
  const bersih = angka >>> 0;
  return [
    (bersih >>> 24) & 255,
    (bersih >>> 16) & 255,
    (bersih >>> 8) & 255,
    bersih & 255
  ].join('.');
}

function tentukanKelasIpv4(oktetPertama: number): string {
  if (oktetPertama >= 1 && oktetPertama <= 126) return 'Kelas A';
  if (oktetPertama === 127) return 'Loopback';
  if (oktetPertama >= 128 && oktetPertama <= 191) return 'Kelas B';
  if (oktetPertama >= 192 && oktetPertama <= 223) return 'Kelas C';
  if (oktetPertama >= 224 && oktetPertama <= 239) return 'Multicast (Kelas D)';
  return 'Eksperimental';
}

export function hitungSubnetCidr(notasiCidr: string): HasilKalkulasiCidr | null {
  const potongan = notasiCidr.trim().split('/');
  if (potongan.length !== 2) return null;

  const ipInt = ipv4KeUint32(potongan[0]);
  if (ipInt === null) return null;

  if (!/^\d{1,2}$/.test(potongan[1])) return null;
  const prefix = Number(potongan[1]);
  if (prefix < 0 || prefix > 32) return null;

  const maskInt = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const wildcardInt = (~maskInt) >>> 0;
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | wildcardInt) >>> 0;

  let hostPertamaInt = networkInt;
  let hostTerakhirInt = broadcastInt;
  let jumlahHostEfektif = 1;

  if (prefix === 32) {
    jumlahHostEfektif = 1;
  } else if (prefix === 31) {
    // Tautan titik-ke-titik RFC 3021 memakai kedua alamat tanpa menyisihkan alamat broadcast.
    jumlahHostEfektif = 2;
  } else {
    hostPertamaInt = (networkInt + 1) >>> 0;
    hostTerakhirInt = (broadcastInt - 1) >>> 0;
    jumlahHostEfektif = Math.max(0, Math.pow(2, 32 - prefix) - 2);
  }

  const oktetPertama = (ipInt >>> 24) & 255;

  return {
    inputAsli: `${uint32KeIpv4(ipInt)}/${prefix}`,
    prefix,
    subnetMask: uint32KeIpv4(maskInt),
    wildcardMask: uint32KeIpv4(wildcardInt),
    networkAddress: uint32KeIpv4(networkInt),
    broadcastAddress: uint32KeIpv4(broadcastInt),
    hostPertama: uint32KeIpv4(hostPertamaInt),
    hostTerakhir: uint32KeIpv4(hostTerakhirInt),
    jumlahHostEfektif,
    kelasJaringan: tentukanKelasIpv4(oktetPertama)
  };
}

export function validasiFormatCidr(notasiCidr: string): boolean {
  return hitungSubnetCidr(notasiCidr) !== null;
}

function bungkusSelCsv(teks: string | number): string {
  const mentah = String(teks);
  const amanFormula = /^[=+\-@]/.test(mentah) ? `'${mentah}` : mentah;
  const digandakan = amanFormula.replace(/"/g, '""');
  return `"${digandakan}"`;
}

export function susunIsiCsvInventaris(daftar: PerangkatJaringan[]): string {
  const tajuk = [
    'Kode Aset',
    'Nama Perangkat',
    'Kategori',
    'Alamat IP CIDR',
    'VLAN ID',
    'Kode Lokasi Rak',
    'Jumlah Port',
    'Kondisi',
    'Catatan Teknis',
    'Diperbarui Pada'
  ];

  const baris = daftar.map((item) =>
    [
      item.kode_aset,
      item.nama_perangkat,
      item.kategori,
      item.alamat_ip_cidr,
      item.vlan_id,
      item.kode_lokasi_rak,
      item.jumlah_port,
      item.kondisi,
      item.catatan_teknis,
      item.diperbarui_pada
    ]
      .map(bungkusSelCsv)
      .join(',')
  );

  return [tajuk.map(bungkusSelCsv).join(','), ...baris].join('\r\n');
}
