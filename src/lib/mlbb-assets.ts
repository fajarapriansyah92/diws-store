import type { PackageItem } from './types';

export interface RankTierInfo {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  glowColor: string;
  badgeClass: string;
  subtitle: string;
}

export interface HeroShowcaseItem {
  name: string;
  role: string;
  skinTitle: string;
  portrait: string;
  splash?: string;
}

export const RANK_TIERS: RankTierInfo[] = [
  {
    id: 'warrior',
    name: 'Warrior',
    shortName: 'Warrior',
    icon: '/images/ranks/warrior.png',
    glowColor: 'from-amber-700/30 to-stone-900/60',
    badgeClass: 'border-amber-700/40 bg-amber-900/20 text-amber-300',
    subtitle: 'Tier Awal',
  },
  {
    id: 'elite',
    name: 'Elite',
    shortName: 'Elite',
    icon: '/images/ranks/elite.png',
    glowColor: 'from-slate-400/25 to-slate-900/60',
    badgeClass: 'border-slate-400/40 bg-slate-500/15 text-slate-200',
    subtitle: 'Elite III - I',
  },
  {
    id: 'master',
    name: 'Master',
    shortName: 'Master',
    icon: '/images/ranks/master.png',
    glowColor: 'from-yellow-500/25 to-amber-950/60',
    badgeClass: 'border-yellow-500/40 bg-yellow-500/15 text-yellow-300',
    subtitle: 'Master IV - I',
  },
  {
    id: 'grandmaster',
    name: 'Grandmaster',
    shortName: 'GM',
    icon: '/images/ranks/grandmaster.png',
    glowColor: 'from-sky-400/25 to-indigo-950/60',
    badgeClass: 'border-sky-400/40 bg-sky-500/15 text-sky-300',
    subtitle: 'GM V - I',
  },
  {
    id: 'epic',
    name: 'Epic',
    shortName: 'Epic',
    icon: '/images/ranks/epic.png',
    glowColor: 'from-emerald-400/30 to-teal-950/60',
    badgeClass: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
    subtitle: 'Draft Pick',
  },
  {
    id: 'legend',
    name: 'Legend',
    shortName: 'Legend',
    icon: '/images/ranks/legend.png',
    glowColor: 'from-amber-400/30 to-orange-950/60',
    badgeClass: 'border-amber-400/40 bg-amber-500/15 text-amber-300',
    subtitle: 'Legend V - I',
  },
  {
    id: 'mythic',
    name: 'Mythic',
    shortName: 'Mythic',
    icon: '/images/ranks/mythic.png',
    glowColor: 'from-purple-500/35 to-fuchsia-950/60',
    badgeClass: 'border-purple-400/40 bg-purple-500/20 text-purple-200',
    subtitle: '1★ - 24★',
  },
  {
    id: 'honor',
    name: 'Mythical Honor',
    shortName: 'Honor',
    icon: '/images/ranks/mythical-honor.png',
    glowColor: 'from-cyan-400/35 to-purple-950/60',
    badgeClass: 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200',
    subtitle: '25★ - 49★',
  },
  {
    id: 'glory',
    name: 'Mythical Glory',
    shortName: 'Glory',
    icon: '/images/ranks/mythical-glory.png',
    glowColor: 'from-rose-500/35 to-amber-950/60',
    badgeClass: 'border-rose-400/40 bg-rose-500/15 text-rose-200',
    subtitle: '50★ - 99★',
  },
  {
    id: 'immortal',
    name: 'Mythical Immortal',
    shortName: 'Immortal',
    icon: '/images/ranks/mythical-immortal.png',
    glowColor: 'from-amber-300/40 via-purple-500/30 to-fuchsia-950/70',
    badgeClass: 'border-amber-300/50 bg-amber-400/20 text-amber-200',
    subtitle: '100★+ Top Tier',
  },
];

export const POPULAR_JOKI_HEROES: HeroShowcaseItem[] = [
  {
    name: 'Kagura',
    role: 'Mid Lane · Mage',
    skinTitle: 'Water Lily',
    portrait: '/images/heroes/kagura.png',
    splash: '/images/heroes/kagura-splash.jpg',
  },
  {
    name: 'Ling',
    role: 'Jungler · Assassin',
    skinTitle: 'Night Shade',
    portrait: '/images/heroes/ling.png',
    splash: '/images/heroes/ling-splash.jpg',
  },
  {
    name: 'Gusion',
    role: 'Jungler / Mid · Assassin',
    skinTitle: 'Night Owl',
    portrait: '/images/heroes/gusion.png',
    splash: '/images/heroes/gusion-splash.jpg',
  },
  {
    name: 'Hayabusa',
    role: 'Jungler · Assassin',
    skinTitle: 'Shura',
    portrait: '/images/heroes/hayabusa.png',
    splash: '/images/heroes/hayabusa-splash.jpg',
  },
  {
    name: 'Fanny',
    role: 'Jungler · Assassin',
    skinTitle: 'Blade of Kibou',
    portrait: '/images/heroes/fanny.png',
    splash: '/images/heroes/fanny-splash.jpg',
  },
  {
    name: 'Lunox',
    role: 'Mid / Gold · Mage',
    skinTitle: 'Butterfly Seraphim',
    portrait: '/images/heroes/lunox.png',
    splash: '/images/heroes/lunox-splash.png',
  },
  {
    name: 'Julian',
    role: 'Jungler / EXP · Fighter',
    skinTitle: 'Scarlet Raven',
    portrait: '/images/heroes/julian.png',
  },
  {
    name: 'Granger',
    role: 'Gold Lane · Marksman',
    skinTitle: 'Death Chanter',
    portrait: '/images/heroes/granger.png',
  },
  {
    name: 'Chou',
    role: 'Roam / EXP · Fighter',
    skinTitle: 'King of Muay Thai',
    portrait: '/images/heroes/chou.png',
  },
];

export interface PackageVisualMeta {
  icon: string;
  heroSplash: string;
  tierId: string;
  tierLabel: string;
  jokiSubType: 'eceran' | 'paket' | null;
  accentBorder: string;
  accentGlow: string;
}

export function getPackageVisual(pkg: PackageItem): PackageVisualMeta {
  const haystack = `${pkg.code} ${pkg.name} ${pkg.rank_target || ''}`.toLowerCase();

  if (pkg.service_type === 'topup') {
    const isWdp = haystack.includes('wdp') || haystack.includes('weekly') || haystack.includes('pass');
    return {
      icon: isWdp ? '/images/items/promo-diamond.png' : '/images/items/diamond.png',
      heroSplash: isWdp ? '/images/heroes/kagura-splash.jpg' : '/images/heroes/lunox-splash.png',
      tierId: 'diamond',
      tierLabel: isWdp ? 'Weekly Pass' : 'Instant Diamond',
      jokiSubType: null,
      accentBorder: 'hover:border-fuchsia-400/60',
      accentGlow: 'from-purple-600/25 via-fuchsia-600/10 to-transparent',
    };
  }

  const isEceran =
    haystack.includes('star') || haystack.includes('per 1 bintang') || haystack.includes('per bintang') || haystack.includes('ecer');
  const jokiSubType: 'eceran' | 'paket' = isEceran ? 'eceran' : 'paket';

  if (haystack.includes('immortal')) {
    return {
      icon: '/images/ranks/mythical-immortal.png',
      heroSplash: '/images/heroes/fanny-splash.jpg',
      tierId: 'immortal',
      tierLabel: 'Mythical Immortal',
      jokiSubType,
      accentBorder: 'hover:border-amber-400/70',
      accentGlow: 'from-amber-500/30 via-purple-600/15 to-transparent',
    };
  }
  if (haystack.includes('glory')) {
    return {
      icon: '/images/ranks/mythical-glory.png',
      heroSplash: '/images/heroes/hayabusa-splash.jpg',
      tierId: 'glory',
      tierLabel: 'Mythical Glory',
      jokiSubType,
      accentBorder: 'hover:border-rose-400/70',
      accentGlow: 'from-rose-500/25 via-purple-600/15 to-transparent',
    };
  }
  if (haystack.includes('honor')) {
    return {
      icon: '/images/ranks/mythical-honor.png',
      heroSplash: '/images/heroes/gusion-splash.jpg',
      tierId: 'honor',
      tierLabel: 'Mythical Honor',
      jokiSubType,
      accentBorder: 'hover:border-cyan-400/70',
      accentGlow: 'from-cyan-500/25 via-purple-600/15 to-transparent',
    };
  }
  if (haystack.includes('mythic')) {
    return {
      icon: '/images/ranks/mythic.png',
      heroSplash: '/images/heroes/ling-splash.jpg',
      tierId: 'mythic',
      tierLabel: 'Mythic',
      jokiSubType,
      accentBorder: 'hover:border-purple-400/70',
      accentGlow: 'from-purple-500/30 via-fuchsia-600/15 to-transparent',
    };
  }
  if (haystack.includes('legend')) {
    return {
      icon: '/images/ranks/legend.png',
      heroSplash: '/images/heroes/kagura-splash.jpg',
      tierId: 'legend',
      tierLabel: 'Legend',
      jokiSubType,
      accentBorder: 'hover:border-amber-400/70',
      accentGlow: 'from-amber-500/25 via-purple-600/10 to-transparent',
    };
  }
  if (haystack.includes('epic')) {
    return {
      icon: '/images/ranks/epic.png',
      heroSplash: '/images/heroes/lunox-splash.png',
      tierId: 'epic',
      tierLabel: 'Epic',
      jokiSubType,
      accentBorder: 'hover:border-emerald-400/70',
      accentGlow: 'from-emerald-500/25 via-purple-600/10 to-transparent',
    };
  }
  if (haystack.includes('gm') || haystack.includes('grandmaster')) {
    return {
      icon: '/images/ranks/grandmaster.png',
      heroSplash: '/images/heroes/kagura-splash.jpg',
      tierId: 'grandmaster',
      tierLabel: 'Grandmaster',
      jokiSubType,
      accentBorder: 'hover:border-sky-400/70',
      accentGlow: 'from-sky-500/25 via-purple-600/10 to-transparent',
    };
  }
  if (haystack.includes('master')) {
    return {
      icon: '/images/ranks/master.png',
      heroSplash: '/images/heroes/kagura-splash.jpg',
      tierId: 'master',
      tierLabel: 'Master',
      jokiSubType,
      accentBorder: 'hover:border-yellow-400/70',
      accentGlow: 'from-yellow-500/25 via-purple-600/10 to-transparent',
    };
  }

  return {
    icon: '/images/ranks/mythic.png',
    heroSplash: '/images/heroes/kagura-splash.jpg',
    tierId: 'mythic',
    tierLabel: 'All Tier MLBB',
    jokiSubType,
    accentBorder: 'hover:border-purple-400/70',
    accentGlow: 'from-purple-500/25 via-fuchsia-600/10 to-transparent',
  };
}

export const STORE_CONTACTS = {
  whatsappPrimary: '089651870590',
  whatsappPrimaryLink: 'https://wa.me/6289651870590?text=Halo%20Admin%20DIWS%20Store%2C%20mau%20konsultasi%20order%20Joki%20MLBB%20Pasti%20WS!',
  whatsappSecondary: '089652742384',
  whatsappSecondaryLink: 'https://wa.me/6289652742384?text=Halo%20Admin%20DIWS%20Store%2C%20mau%20order%20Joki%20MLBB!',
  taglineQuestion: 'Joki dimana?',
  taglineAnswer: 'Di WS Store aja, pasti WS (Winstreak)!',
  fullTagline: 'Joki dimana? Di WS Store aja, pasti WS (Winstreak)!',
};
