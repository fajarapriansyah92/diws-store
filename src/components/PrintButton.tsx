'use client';

import { Printer } from 'lucide-react';

export default function PrintButton({ label = 'Cetak Laporan Resmi (A4 / PDF)' }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#C026D3] px-4 py-2.5 text-xs font-extrabold text-white shadow-md transition hover:opacity-95"
    >
      <Printer className="h-4 w-4" />
      <span>{label}</span>
    </button>
  );
}
