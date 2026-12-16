'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Star, Send, MessageSquareReply } from 'lucide-react';
import type { ReviewItem } from '@/lib/types';

export default function AdminReviewsClient({ initialReviews }: { initialReviews: ReviewItem[] }) {
  const router = useRouter();
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>(() => {
    const map: Record<number, string> = {};
    for (const r of initialReviews) {
      map[r.id] = r.admin_reply || '';
    }
    return map;
  });
  const [savingId, setSavingId] = useState<number | null>(null);
  const [savedId, setSavedId] = useState<number | null>(null);

  // Simpan balasan resmi admin untuk ulasan pelanggan
  async function handleSaveReply(reviewId: number) {
    setSavingId(reviewId);
    setSavedId(null);
    try {
      const res = await fetch('/api/admin/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          review_id: reviewId,
          admin_reply: replyDrafts[reviewId] || '',
        }),
      });
      if (res.ok) {
        setSavedId(reviewId);
        router.refresh();
      }
    } finally {
      setSavingId(null);
    }
  }

  if (initialReviews.length === 0) {
    return (
      <div className="rounded-2xl border border-purple-500/30 bg-[#150B29] p-8 text-center text-xs text-purple-300/80">
        Belum ada testimoni transaksi dari pelanggan.
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {initialReviews.map((rev) => (
        <div
          key={rev.id}
          className="flex flex-col justify-between rounded-2xl border border-purple-500/30 bg-[#150B29] p-5 shadow-md"
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-extrabold text-white">{rev.user_name || 'Member DIWS'}</p>
                <p className="text-[11px] font-semibold text-fuchsia-400">{rev.package_name}</p>
              </div>
              <div className="flex items-center gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`h-3.5 w-3.5 ${idx < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-purple-900'}`}
                  />
                ))}
              </div>
            </div>

            <p className="mt-3 rounded-xl border border-purple-500/30 bg-[#0D061A] p-3.5 text-xs leading-relaxed text-purple-100">
              &ldquo;{rev.comment}&rdquo;
            </p>
          </div>

          <div className="mt-4 space-y-2 border-t border-purple-500/30 pt-3.5">
            <label className="flex items-center gap-1.5 text-[11px] font-bold text-purple-200">
              <MessageSquareReply className="h-3.5 w-3.5 text-fuchsia-400" />
              <span>Tanggapan Resmi Admin DIWS STORE</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Tulis balasan terima kasih kepada member..."
                value={replyDrafts[rev.id] ?? ''}
                onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [rev.id]: e.target.value }))}
                className="flex-1 rounded-xl border border-purple-500/35 bg-[#0C0618] px-3 py-2 text-xs text-white focus:border-fuchsia-400 focus:outline-none"
              />
              <button
                type="button"
                disabled={savingId === rev.id}
                onClick={() => handleSaveReply(rev.id)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#C026D3] text-white px-3.5 py-2 text-xs font-extrabold transition hover:brightness-110 disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{savingId === rev.id ? '...' : 'Balas'}</span>
              </button>
            </div>
            {savedId === rev.id && (
              <p className="text-[11px] font-bold text-emerald-400">Tanggapan berhasil diperbarui dan tampil di beranda.</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
