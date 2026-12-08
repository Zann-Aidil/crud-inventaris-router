import React, { useEffect, useState } from 'react';
import { hitungSubnetCidr } from '../utils/kalkulatorCidr';

interface PropsPanelKalkulatorSubnet {
  cidrTerpilih: string;
}

const CONTOH_PREFIX = [24, 26, 28, 30];

export function PanelKalkulatorSubnet({
  cidrTerpilih
}: PropsPanelKalkulatorSubnet): React.ReactElement {
  const [inputCidr, setInputCidr] = useState<string>(cidrTerpilih || '10.20.20.2/24');

  useEffect(() => {
    if (cidrTerpilih) {
      setInputCidr(cidrTerpilih);
    }
  }, [cidrTerpilih]);

  const hasil = hitungSubnetCidr(inputCidr);

  function ubahPrefixCepat(prefixBaru: number): void {
    const alamatDasar = inputCidr.split('/')[0]?.trim() || '10.20.20.1';
    setInputCidr(`${alamatDasar}/${prefixBaru}`);
  }

  return (
    <section
      id="bagian-kalkulator"
      aria-labelledby="judul-kalkulator-cidr"
      className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-5"
    >
      <h2 id="judul-kalkulator-cidr" className="text-lg font-bold text-slate-900 dark:text-slate-100">
        Kalkulator Subnet IPv4 / CIDR
      </h2>
      <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
        Hitung rentang alamat host efektif dan subnet mask sebelum mengalokasikan VLAN baru.
      </p>

      <div className="mt-4">
        <label
          htmlFor="input-cidr-kalkulator"
          className="mb-1 block text-sm font-semibold text-slate-900 dark:text-slate-100"
        >
          Notasi IPv4 dan Prefix CIDR
        </label>
        <input
          id="input-cidr-kalkulator"
          type="text"
          value={inputCidr}
          onChange={(e) => setInputCidr(e.target.value)}
          placeholder="Contoh: 192.168.30.10/26"
          className="w-full min-h-[44px] rounded border border-slate-500 dark:border-slate-400 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800 dark:focus-visible:outline-orange-400"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Uji Prefix:</span>
        {CONTOH_PREFIX.map((pref) => (
          <button
            key={pref}
            type="button"
            onClick={() => ubahPrefixCepat(pref)}
            className="min-h-[44px] min-w-[52px] rounded border border-slate-500 dark:border-slate-400 bg-slate-100 dark:bg-slate-900 px-3 py-1.5 font-mono text-xs font-bold text-slate-900 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-800 dark:focus-visible:outline-orange-400"
          >
            /{pref}
          </button>
        ))}
      </div>

      {!hasil ? (
        <div
          role="alert"
          className="mt-4 rounded border border-red-700 dark:border-red-400 bg-red-50 dark:bg-red-950 p-3.5 text-sm font-semibold text-red-900 dark:text-red-200"
        >
          Format CIDR belum valid. Masukkan empat oktet IPv4 diikuti garis miring dan prefix 0 sampai 32 (misalnya 10.20.20.2/24).
        </div>
      ) : (
        <dl className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-sm">
          <div className="rounded border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 p-3">
            <dt className="text-xs font-semibold text-slate-700 dark:text-slate-300">Network Address</dt>
            <dd className="mt-0.5 font-mono font-bold text-slate-900 dark:text-slate-100">
              {hasil.networkAddress}/{hasil.prefix}
            </dd>
          </div>

          <div className="rounded border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 p-3">
            <dt className="text-xs font-semibold text-slate-700 dark:text-slate-300">Broadcast Address</dt>
            <dd className="mt-0.5 font-mono font-bold text-slate-900 dark:text-slate-100">
              {hasil.broadcastAddress}
            </dd>
          </div>

          <div className="rounded border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 p-3">
            <dt className="text-xs font-semibold text-slate-700 dark:text-slate-300">Subnet Mask</dt>
            <dd className="mt-0.5 font-mono font-bold text-slate-900 dark:text-slate-100">
              {hasil.subnetMask}
            </dd>
          </div>

          <div className="rounded border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 p-3">
            <dt className="text-xs font-semibold text-slate-700 dark:text-slate-300">Wildcard Mask (ACL/OSPF)</dt>
            <dd className="mt-0.5 font-mono font-bold text-slate-900 dark:text-slate-100">
              {hasil.wildcardMask}
            </dd>
          </div>

          <div className="rounded border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 p-3 sm:col-span-2">
            <dt className="text-xs font-semibold text-slate-700 dark:text-slate-300">Rentang Host Efektif</dt>
            <dd className="mt-0.5 font-mono font-bold text-slate-900 dark:text-slate-100">
              {hasil.hostPertama} sampai {hasil.hostTerakhir}
            </dd>
          </div>

          <div className="rounded border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 p-3">
            <dt className="text-xs font-semibold text-slate-700 dark:text-slate-300">Kapasitas Host</dt>
            <dd className="mt-0.5 font-bold text-slate-900 dark:text-slate-100">
              {hasil.jumlahHostEfektif.toLocaleString('id-ID')} alamat
            </dd>
          </div>

          <div className="rounded border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 p-3">
            <dt className="text-xs font-semibold text-slate-700 dark:text-slate-300">Klasifikasi Oktet Awal</dt>
            <dd className="mt-0.5 font-bold text-slate-900 dark:text-slate-100">
              {hasil.kelasJaringan}
            </dd>
          </div>
        </dl>
      )}
    </section>
  );
}
