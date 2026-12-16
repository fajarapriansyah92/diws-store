import { MessageCircle } from 'lucide-react';
import { STORE_CONTACTS } from '@/lib/mlbb-assets';

export default function FloatingWhatsApp() {
  return (
    <a
      href={STORE_CONTACTS.whatsappPrimaryLink}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat Admin WhatsApp DIWS Store"
      className="no-print group fixed right-4 bottom-20 z-50 flex items-center gap-2.5 rounded-full border border-purple-400/40 bg-gradient-to-r from-[#5B21B6] via-[#7C3AED] to-[#9333EA] px-4 py-2.5 text-xs font-extrabold text-white shadow-xl shadow-purple-900/60 transition hover:scale-105 hover:border-fuchsia-300/60 hover:brightness-110 lg:right-5 lg:bottom-5"
    >
      <span className="relative flex h-2.5 w-2.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
      </span>
      <MessageCircle className="h-4 w-4 text-fuchsia-200" />
      <span className="hidden sm:inline">CS Joki 24 Jam</span>
    </a>
  );
}
