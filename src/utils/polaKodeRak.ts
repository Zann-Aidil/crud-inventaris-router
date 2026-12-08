import type { TerjemahanRakDanVlan } from '../types/inventaris';

const PETA_KODE_GEDUNG: Record<string, string> = {
  FT: 'Gedung Fakultas Teknik',
  REK: 'Gedung Rektorat',
  SRV: 'Ruang Server Pusat',
  PER: 'Gedung Perpustakaan'
};

const POLA_SANDI_RAK = /^([A-Z]{2,4})-L(\d{1,2})-R(\d{2})-U(\d{2})$/;

export function validasiKodeLokasiRak(kodeRak: string): boolean {
  const cocok = kodeRak.trim().toUpperCase().match(POLA_SANDI_RAK);
  if (!cocok) return false;
  const unit = Number(cocok[4]);
  return unit >= 1 && unit <= 48;
}

export function terjemahkanRentangVlan(vlanId: number): { segmenVlan: string; fungsiVlan: string } {
  if (!Number.isInteger(vlanId) || vlanId < 1 || vlanId > 4094) {
    return {
      segmenVlan: 'VLAN Tidak Valid',
      fungsiVlan: 'Di luar batas standar IEEE 802.1Q (1 sampai 4094)'
    };
  }
  if (vlanId === 1) {
    return {
      segmenVlan: 'VLAN 1 (Default)',
      fungsiVlan: 'Jalur bawaan pabrikan belum terisolasi'
    };
  }
  if (vlanId >= 2 && vlanId <= 19) {
    return {
      segmenVlan: `VLAN ${vlanId} (Administrasi)`,
      fungsiVlan: 'Segmen ruang dosen dan tata usaha'
    };
  }
  if (vlanId >= 20 && vlanId <= 39) {
    return {
      segmenVlan: `VLAN ${vlanId} (Praktikum)`,
      fungsiVlan: 'Segmen meja komputer praktikum mahasiswa'
    };
  }
  if (vlanId >= 40 && vlanId <= 59) {
    return {
      segmenVlan: `VLAN ${vlanId} (Nirkabel)`,
      fungsiVlan: 'Segmen akses poin ruang sidang dan aula'
    };
  }
  if (vlanId >= 90 && vlanId <= 99) {
    return {
      segmenVlan: `VLAN ${vlanId} (Manajemen)`,
      fungsiVlan: 'Jalur kontrol khusus router dan switch manageable'
    };
  }
  if (vlanId >= 100 && vlanId <= 199) {
    return {
      segmenVlan: `VLAN ${vlanId} (Server Lab)`,
      fungsiVlan: 'Segmen server lokal dan layanan pengujian'
    };
  }
  return {
    segmenVlan: `VLAN ${vlanId} (Ekstensi)`,
    fungsiVlan: 'Segmen trunk tambahan sesuai topologi khusus'
  };
}

export function terjemahkanKodeRakDanVlan(
  kodeRak: string,
  vlanId: number
): TerjemahanRakDanVlan {
  const infoVlan = terjemahkanRentangVlan(vlanId);
  const bersih = kodeRak.trim().toUpperCase();
  const cocok = bersih.match(POLA_SANDI_RAK);

  if (!cocok) {
    return {
      formatRakValid: false,
      gedung: 'Lokasi Kustom',
      nomorRak: '-',
      posisiUnit: '-',
      keteranganLokasi: bersih || 'Lokasi belum diisi',
      segmenVlan: infoVlan.segmenVlan,
      fungsiVlan: infoVlan.fungsiVlan
    };
  }

  const [, sandiGedung, lantai, nomorRak, unitRak] = cocok;
  const namaGedung = PETA_KODE_GEDUNG[sandiGedung] ?? `Gedung ${sandiGedung}`;
  const unitAngka = Number(unitRak);

  if (unitAngka < 1 || unitAngka > 48) {
    return {
      formatRakValid: false,
      gedung: namaGedung,
      nomorRak: `Rak ${nomorRak}`,
      posisiUnit: `Slot ${unitRak}U (di luar standar 48U)`,
      keteranganLokasi: `${namaGedung}, Lantai ${lantai}, Rak ${nomorRak}`,
      segmenVlan: infoVlan.segmenVlan,
      fungsiVlan: infoVlan.fungsiVlan
    };
  }

  return {
    formatRakValid: true,
    gedung: namaGedung,
    nomorRak: `Rak ${nomorRak}`,
    posisiUnit: `Slot ${unitRak}U`,
    keteranganLokasi: `${namaGedung}, Lantai ${lantai}, Rak ${nomorRak}, Slot ${unitRak}U`,
    segmenVlan: infoVlan.segmenVlan,
    fungsiVlan: infoVlan.fungsiVlan
  };
}
