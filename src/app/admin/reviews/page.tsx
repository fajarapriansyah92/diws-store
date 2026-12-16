import { listReviews } from '@/lib/db';
import AdminReviewsClient from '@/components/AdminReviewsClient';

export const dynamic = 'force-dynamic';

export default async function AdminReviewsPage() {
  const reviews = await listReviews();

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-extrabold uppercase tracking-wider text-fuchsia-400">
          Moderasi Kepuasan Pelanggan
        </span>
        <h1 className="mt-1 text-2xl font-extrabold text-white">Testimoni & Rating Member</h1>
        <p className="mt-1 text-xs text-purple-300/80">
          Kelola ulasan terverifikasi dari pesanan Top-Up Diamond maupun Joki Push Rank yang telah selesai.
        </p>
      </div>

      <AdminReviewsClient initialReviews={reviews} />
    </div>
  );
}
