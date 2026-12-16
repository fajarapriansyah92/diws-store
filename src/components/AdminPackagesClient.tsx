'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { PackageItem } from '@/lib/types';
import { getPackageVisual } from '@/lib/mlbb-assets';

export default function AdminPackagesClient({ packages }: { packages: PackageItem[] }) {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [serviceType, setServiceType] = useState<'topup' | 'joki'>('joki');
  const [diamondAmount, setDiamondAmount] = useState('');
  const [rankTarget, setRankTarget] = useState('');
  const [price, setPrice] = useState('');
  const [estimatedTime, setEstimatedTime] = useState('1 - 3 Jam');
  const [badgeLabel, setBadgeLabel] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/admin/packages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          name,
          service_type: serviceType,
          diamond_amount: serviceType === 'topup' ? Number(diamondAmount || 0) : null,
          rank_target: serviceType === 'joki' ? rankTarget : null,
          price: Number(price || 0),
          estimated_time: estimatedTime,
          badge_label: badgeLabel || null,
        }),
      });
      if (res.ok) {
        setCode('');
        setName('');
        setDiamondAmount('');
        setRankTarget('');
        setPrice('');
        setBadgeLabel('');
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleToggle(id: number) {
    await fetch('/api/admin/packages', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    router.refresh();
  }

  async function handleDelete(id: number) {
    await fetch(`/api/admin/packages?id=${id}`, { method: 'DELETE' });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleCreate} className="rounded-2xl border border-purple-500/30 bg-[#150B29] p-5">
        <h2 className="text-sm font-extrabold text-white">Tambah Paket Diamond / Tarif Joki Baru</h2>
        <p className="mt-0.5 text-[11px] text-purple-300/80">
          Logo Rank (Epic, Legend, Mythic, Honor, Glory, Immortal) atau Icon Diamond otomatis menyesuaikan nama paket!
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <select
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value as 'topup' | 'joki')}
            className="rounded-xl border border-purple-500/35 bg-[#0C0618] px-3 py-2 text-xs font-bold text-white focus:border-fuchsia-400 focus:outline-none"
          >
            <option value="joki">Joki Push Rank</option>
            <option value="topup">Top-Up Diamond</option>
          </select>
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Kode (JOKI-EPIC-5 / DM-344)"
            className="rounded-xl border border-purple-500/35 bg-[#0C0618] px-3 py-2 font-mono text-xs text-white focus:border-fuchsia-400 focus:outline-none"
          />
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama Paket Layanan"
            className="rounded-xl border border-purple-500/35 bg-[#0C0618] px-3 py-2 text-xs text-white focus:border-fuchsia-400 focus:outline-none sm:col-span-2"
          />
          {serviceType === 'topup' ? (
            <input
              type="number"
              required
              value={diamondAmount}
              onChange={(e) => setDiamondAmount(e.target.value)}
              placeholder="Jumlah Diamond (344)"
              className="rounded-xl border border-purple-500/35 bg-[#0C0618] px-3 py-2 text-xs text-white focus:border-fuchsia-400 focus:outline-none"
            />
          ) : (
            <input
              type="text"
              required
              value={rankTarget}
              onChange={(e) => setRankTarget(e.target.value)}
              placeholder="Target Rank (Mythic ★50)"
              className="rounded-xl border border-purple-500/35 bg-[#0C0618] px-3 py-2 text-xs text-white focus:border-fuchsia-400 focus:outline-none"
            />
          )}
          <input
            type="number"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Harga Rupiah (85000)"
            className="rounded-xl border border-purple-500/35 bg-[#0C0618] px-3 py-2 text-xs text-white focus:border-fuchsia-400 focus:outline-none"
          />
          <input
            type="text"
            required
            value={estimatedTime}
            onChange={(e) => setEstimatedTime(e.target.value)}
            placeholder="Estimasi (1 - 3 Jam)"
            className="rounded-xl border border-purple-500/35 bg-[#0C0618] px-3 py-2 text-xs text-white focus:border-fuchsia-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="cursor-pointer rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#C026D3] py-2 text-xs font-extrabold text-white shadow hover:brightness-110"
          >
            {loading ? 'Menyimpan...' : '+ Simpan Paket'}
          </button>
        </div>
      </form>

      <div className="overflow-hidden rounded-2xl border border-purple-500/30 bg-[#150B29]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0D061A] text-[11px] text-purple-300 uppercase">
              <tr>
                <th className="px-4 py-3">Visual</th>
                <th className="px-4 py-3">Kode</th>
                <th className="px-4 py-3">Nama Layanan</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Harga</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-500/20">
              {packages.map((p) => {
                const visual = getPackageVisual(p);
                return (
                  <tr key={p.id} className="hover:bg-purple-900/15">
                    <td className="px-4 py-3">
                      <img src={visual.icon} alt={p.name} className="h-9 w-9 object-contain" />
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-fuchsia-300">{p.code}</td>
                    <td className="px-4 py-3">
                      <span className="font-bold text-white">{p.name}</span>
                      {p.rank_target && <span className="block text-[10px] text-purple-300/75">{p.rank_target}</span>}
                    </td>
                    <td className="px-4 py-3 text-purple-300 uppercase">{p.service_type}</td>
                    <td className="px-4 py-3 font-mono font-bold text-amber-300">
                      Rp {p.price.toLocaleString('id-ID')}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          p.is_active ? 'bg-emerald-500/15 text-emerald-300' : 'bg-purple-950 text-purple-400'
                        }`}
                      >
                        {p.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="space-x-2 px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggle(p.id)}
                        className="cursor-pointer rounded-lg border border-purple-500/30 bg-purple-900/40 px-2.5 py-1 text-[11px] font-bold text-fuchsia-200 hover:bg-purple-800/60"
                      >
                        Toggle
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        className="cursor-pointer rounded-lg bg-rose-500/15 px-2.5 py-1 text-[11px] font-bold text-rose-300 hover:bg-rose-500/25"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
