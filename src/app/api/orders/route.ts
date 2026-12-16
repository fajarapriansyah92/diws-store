import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { createOrder, listOrders } from '@/lib/db';
import type { JokiMode } from '@/lib/types';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ message: 'Silakan login terlebih dahulu.' }, { status: 401 });
  }
  const orders = await listOrders(user.role === 'admin' ? undefined : user.id);
  return NextResponse.json({ data: orders });
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    const body = await request.json();

    const package_code = String(body.package_code || '').trim();
    const payment_method = String(body.payment_method || 'QRIS Instan').trim();
    const service_type = String(body.service_type || 'topup');
    const joki_mode: JokiMode = body.joki_mode === 'gendong' ? 'gendong' : 'login';

    const customer_name = String(body.customer_name || user?.name || '').trim();
    const customer_phone = String(body.customer_phone || user?.phone || '').trim();

    if (!customer_phone || customer_phone.replace(/\D/g, '').length < 9) {
      return NextResponse.json(
        { message: 'Nomor WhatsApp aktif wajib diisi agar Admin dapat mengirim update pesanan.' },
        { status: 422 }
      );
    }

    if (!body.mlbb_user_id || !body.mlbb_zone_id) {
      return NextResponse.json(
        { message: 'User ID dan Zone ID Mobile Legends wajib diisi.' },
        { status: 422 }
      );
    }

    if (service_type === 'joki') {
      if (joki_mode === 'login') {
        if (!body.joki_account_id || !body.joki_password_note) {
          return NextResponse.json(
            { message: 'Email/Username dan Password akun MLBB wajib diisi untuk Joki Login.' },
            { status: 422 }
          );
        }
        const heroes = String(body.joki_request_hero || '')
          .split(/[,/]+/)
          .map((h) => h.trim())
          .filter(Boolean);
        if (heroes.length < 3) {
          return NextResponse.json(
            {
              message:
                'Mohon pilih atau ketik minimal 3 Request Hero (pisahkan dengan koma) untuk cadangan saat Draft Pick Ban.',
            },
            { status: 422 }
          );
        }
      }
    }

    const custom_calc =
      body.custom_calc &&
      typeof body.custom_calc.fromKey === 'string' &&
      typeof body.custom_calc.toKey === 'string'
        ? {
            fromKey: String(body.custom_calc.fromKey),
            fromStar: Number(body.custom_calc.fromStar || 1),
            toKey: String(body.custom_calc.toKey),
            toStar: Number(body.custom_calc.toStar || 1),
          }
        : undefined;

    const created = await createOrder({
      user_id: user ? user.id : null,
      customer_name: customer_name || 'Guest Pelanggan',
      user_phone: customer_phone,
      package_code,
      quantity: Number(body.quantity || 1),
      mlbb_user_id: String(body.mlbb_user_id).trim(),
      mlbb_zone_id: String(body.mlbb_zone_id).trim(),
      mlbb_nickname: body.mlbb_nickname ? String(body.mlbb_nickname).trim() : undefined,
      joki_mode: service_type === 'joki' ? joki_mode : undefined,
      joki_login_via:
        service_type === 'joki'
          ? joki_mode === 'gendong'
            ? 'Joki Gendong (Mabar Tanpa Login)'
            : String(body.joki_login_via || 'Moonton Account').trim()
          : undefined,
      joki_account_id:
        service_type === 'joki' && joki_mode === 'login' ? String(body.joki_account_id).trim() : undefined,
      joki_password_note:
        service_type === 'joki'
          ? joki_mode === 'gendong'
            ? String(body.joki_password_note || 'Siap Mabar Sesuai Jadwal').trim()
            : String(body.joki_password_note).trim()
          : undefined,
      joki_request_hero:
        service_type === 'joki'
          ? String(body.joki_request_hero || 'Bebas / Flex Role Mabar').trim()
          : undefined,
      custom_note: body.custom_note ? String(body.custom_note).trim() : undefined,
      custom_calc,
      voucher_code: body.voucher_code ? String(body.voucher_code).trim() : undefined,
      payment_method,
    });

    return NextResponse.json(
      {
        message: 'Pesanan berhasil dibuat.',
        invoice_number: created.invoice_number,
        order: created,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { message: err instanceof Error ? err.message : 'Gagal membuat pesanan.' },
      { status: 422 }
    );
  }
}
