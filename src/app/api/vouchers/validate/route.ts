import { NextResponse } from 'next/server';
import { validateVoucher } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const code = String(body.code || '');
    const subtotal = Number(body.subtotal || 0);

    const res = await validateVoucher(code, subtotal);
    if (!res.valid) {
      return NextResponse.json(res, { status: 422 });
    }
    return NextResponse.json(res);
  } catch {
    return NextResponse.json({ valid: false, message: 'Gagal memeriksa kode voucher.', discountAmount: 0 }, { status: 500 });
  }
}
