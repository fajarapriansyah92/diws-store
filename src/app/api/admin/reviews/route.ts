import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { replyToReview } from '@/lib/db';

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ message: 'Akses ditolak. Khusus Administrator.' }, { status: 403 });
  }
  const body = await request.json();
  await replyToReview(Number(body.review_id), String(body.admin_reply || ''));
  return NextResponse.json({ message: 'Tanggapan admin berhasil disimpan.' });
}
