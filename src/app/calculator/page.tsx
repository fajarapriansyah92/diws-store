import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import CalculatorClient from '@/components/CalculatorClient';

export default function CalculatorPage() {
  return (
    <div className="min-h-screen bg-[#0C0617]">
      <Navbar />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-300 transition hover:text-fuchsia-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda DIWS Store
        </Link>
        <CalculatorClient />
      </main>
    </div>
  );
}
