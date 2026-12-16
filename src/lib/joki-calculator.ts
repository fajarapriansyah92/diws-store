export interface RankCheckpointOption {
  key: string;
  label: string;
  tierId: string;
  tierName: string;
  icon: string;
  isMythicPoint: boolean;
  baseStars: number;
  minSubStar: number;
  maxSubStar: number;
}

// Representasi linear bintang MLBB dari Grandmaster V sampai Mythical Immortal
// GM V..I = 0..25 (5 divisi x 5 bintang)
// Epic V..I = 25..50 (5 divisi x 5 bintang)
// Legend V..I = 50..75 (5 divisi x 5 bintang)
// Mythic 0★..150★ = 75..225
export const RANK_CHECKPOINTS: RankCheckpointOption[] = [
  { key: 'gm-5', label: 'Grandmaster V', tierId: 'grandmaster', tierName: 'Grandmaster', icon: '/images/ranks/grandmaster.png', isMythicPoint: false, baseStars: 0, minSubStar: 1, maxSubStar: 5 },
  { key: 'gm-4', label: 'Grandmaster IV', tierId: 'grandmaster', tierName: 'Grandmaster', icon: '/images/ranks/grandmaster.png', isMythicPoint: false, baseStars: 5, minSubStar: 1, maxSubStar: 5 },
  { key: 'gm-3', label: 'Grandmaster III', tierId: 'grandmaster', tierName: 'Grandmaster', icon: '/images/ranks/grandmaster.png', isMythicPoint: false, baseStars: 10, minSubStar: 1, maxSubStar: 5 },
  { key: 'gm-2', label: 'Grandmaster II', tierId: 'grandmaster', tierName: 'Grandmaster', icon: '/images/ranks/grandmaster.png', isMythicPoint: false, baseStars: 15, minSubStar: 1, maxSubStar: 5 },
  { key: 'gm-1', label: 'Grandmaster I', tierId: 'grandmaster', tierName: 'Grandmaster', icon: '/images/ranks/grandmaster.png', isMythicPoint: false, baseStars: 20, minSubStar: 1, maxSubStar: 5 },

  { key: 'epic-5', label: 'Epic V', tierId: 'epic', tierName: 'Epic', icon: '/images/ranks/epic.png', isMythicPoint: false, baseStars: 25, minSubStar: 1, maxSubStar: 5 },
  { key: 'epic-4', label: 'Epic IV', tierId: 'epic', tierName: 'Epic', icon: '/images/ranks/epic.png', isMythicPoint: false, baseStars: 30, minSubStar: 1, maxSubStar: 5 },
  { key: 'epic-3', label: 'Epic III', tierId: 'epic', tierName: 'Epic', icon: '/images/ranks/epic.png', isMythicPoint: false, baseStars: 35, minSubStar: 1, maxSubStar: 5 },
  { key: 'epic-2', label: 'Epic II', tierId: 'epic', tierName: 'Epic', icon: '/images/ranks/epic.png', isMythicPoint: false, baseStars: 40, minSubStar: 1, maxSubStar: 5 },
  { key: 'epic-1', label: 'Epic I', tierId: 'epic', tierName: 'Epic', icon: '/images/ranks/epic.png', isMythicPoint: false, baseStars: 45, minSubStar: 1, maxSubStar: 5 },

  { key: 'legend-5', label: 'Legend V', tierId: 'legend', tierName: 'Legend', icon: '/images/ranks/legend.png', isMythicPoint: false, baseStars: 50, minSubStar: 1, maxSubStar: 5 },
  { key: 'legend-4', label: 'Legend IV', tierId: 'legend', tierName: 'Legend', icon: '/images/ranks/legend.png', isMythicPoint: false, baseStars: 55, minSubStar: 1, maxSubStar: 5 },
  { key: 'legend-3', label: 'Legend III', tierId: 'legend', tierName: 'Legend', icon: '/images/ranks/legend.png', isMythicPoint: false, baseStars: 60, minSubStar: 1, maxSubStar: 5 },
  { key: 'legend-2', label: 'Legend II', tierId: 'legend', tierName: 'Legend', icon: '/images/ranks/legend.png', isMythicPoint: false, baseStars: 65, minSubStar: 1, maxSubStar: 5 },
  { key: 'legend-1', label: 'Legend I', tierId: 'legend', tierName: 'Legend', icon: '/images/ranks/legend.png', isMythicPoint: false, baseStars: 70, minSubStar: 1, maxSubStar: 5 },

  { key: 'mythic', label: 'Mythic (1★ - 24★)', tierId: 'mythic', tierName: 'Mythic', icon: '/images/ranks/mythic.png', isMythicPoint: true, baseStars: 75, minSubStar: 1, maxSubStar: 24 },
  { key: 'honor', label: 'Mythical Honor (25★ - 49★)', tierId: 'honor', tierName: 'Mythical Honor', icon: '/images/ranks/mythical-honor.png', isMythicPoint: true, baseStars: 75, minSubStar: 25, maxSubStar: 49 },
  { key: 'glory', label: 'Mythical Glory (50★ - 99★)', tierId: 'glory', tierName: 'Mythical Glory', icon: '/images/ranks/mythical-glory.png', isMythicPoint: true, baseStars: 75, minSubStar: 50, maxSubStar: 99 },
  { key: 'immortal', label: 'Mythical Immortal (100★+)', tierId: 'immortal', tierName: 'Mythical Immortal', icon: '/images/ranks/mythical-immortal.png', isMythicPoint: true, baseStars: 75, minSubStar: 100, maxSubStar: 150 },
];

export interface TierBreakdownLine {
  tierName: string;
  icon: string;
  stars: number;
  pricePerStar: number;
  subtotal: number;
}

export interface MultiTierCalculation {
  valid: boolean;
  errorMessage?: string;
  fromLabel: string;
  toLabel: string;
  fromIcon: string;
  toIcon: string;
  totalStars: number;
  breakdown: TierBreakdownLine[];
  rawTotal: number;
  bundleDiscount: number;
  finalTotal: number;
  estimatedText: string;
}

function getStarPriceInfo(linearStarIndex: number): {
  tierName: string;
  icon: string;
  pricePerStar: number;
} {
  // linearStarIndex adalah index bintang yang ditempuh (0-based dari GM V ★1)
  if (linearStarIndex < 25) {
    return { tierName: 'Grandmaster', icon: '/images/ranks/grandmaster.png', pricePerStar: 4500 };
  }
  if (linearStarIndex < 50) {
    return { tierName: 'Epic', icon: '/images/ranks/epic.png', pricePerStar: 6500 };
  }
  if (linearStarIndex < 75) {
    return { tierName: 'Legend', icon: '/images/ranks/legend.png', pricePerStar: 8500 };
  }
  const mythicStar = linearStarIndex - 75;
  if (mythicStar < 25) {
    return { tierName: 'Mythic', icon: '/images/ranks/mythic.png', pricePerStar: 13000 };
  }
  if (mythicStar < 50) {
    return { tierName: 'Mythical Honor', icon: '/images/ranks/mythical-honor.png', pricePerStar: 16500 };
  }
  if (mythicStar < 100) {
    return { tierName: 'Mythical Glory', icon: '/images/ranks/mythical-glory.png', pricePerStar: 22000 };
  }
  return { tierName: 'Mythical Immortal', icon: '/images/ranks/mythical-immortal.png', pricePerStar: 28000 };
}

export function resolveLinearPosition(checkpointKey: string, subStarRaw: number): {
  pos: number;
  label: string;
  icon: string;
} | null {
  const cp = RANK_CHECKPOINTS.find((c) => c.key === checkpointKey);
  if (!cp) return null;
  const clamped = Math.max(cp.minSubStar, Math.min(cp.maxSubStar, Math.floor(subStarRaw || cp.minSubStar)));
  const pos = cp.baseStars + clamped;
  const shortTitle = cp.isMythicPoint ? `${cp.tierName} ★${clamped}` : `${cp.label} ★${clamped}`;
  return { pos, label: shortTitle, icon: cp.icon };
}

export function calculateMultiTierJoki(
  fromKey: string,
  fromStar: number,
  toKey: string,
  toStar: number
): MultiTierCalculation {
  const start = resolveLinearPosition(fromKey, fromStar);
  const end = resolveLinearPosition(toKey, toStar);

  if (!start || !end) {
    return {
      valid: false,
      errorMessage: 'Pilihan rank awal atau tujuan tidak valid.',
      fromLabel: '-',
      toLabel: '-',
      fromIcon: '/images/ranks/epic.png',
      toIcon: '/images/ranks/mythic.png',
      totalStars: 0,
      breakdown: [],
      rawTotal: 0,
      bundleDiscount: 0,
      finalTotal: 0,
      estimatedText: '-',
    };
  }

  if (end.pos <= start.pos) {
    return {
      valid: false,
      errorMessage: 'Rank & bintang tujuan harus lebih tinggi daripada rank awal kamu saat ini.',
      fromLabel: start.label,
      toLabel: end.label,
      fromIcon: start.icon,
      toIcon: end.icon,
      totalStars: 0,
      breakdown: [],
      rawTotal: 0,
      bundleDiscount: 0,
      finalTotal: 0,
      estimatedText: '-',
    };
  }

  const totalStars = end.pos - start.pos;
  const map = new Map<string, TierBreakdownLine>();

  for (let i = start.pos; i < end.pos; i++) {
    const info = getStarPriceInfo(i);
    const existing = map.get(info.tierName);
    if (existing) {
      existing.stars += 1;
      existing.subtotal += info.pricePerStar;
    } else {
      map.set(info.tierName, {
        tierName: info.tierName,
        icon: info.icon,
        stars: 1,
        pricePerStar: info.pricePerStar,
        subtotal: info.pricePerStar,
      });
    }
  }

  const breakdown = Array.from(map.values());
  const rawTotal = breakdown.reduce((acc, item) => acc + item.subtotal, 0);
  // Diskon otomatis paket borongan lintas rank >= 20 bintang (hemat 6%)
  const bundleDiscount = totalStars >= 20 ? Math.round(rawTotal * 0.06) : 0;
  const finalTotal = Math.max(4500, rawTotal - bundleDiscount);

  const estDays =
    totalStars <= 8
      ? '2 - 6 Jam'
      : totalStars <= 20
        ? '1 Hari'
        : totalStars <= 45
          ? '1 - 3 Hari'
          : '3 - 6 Hari';

  return {
    valid: true,
    fromLabel: start.label,
    toLabel: end.label,
    fromIcon: start.icon,
    toIcon: end.icon,
    totalStars,
    breakdown,
    rawTotal,
    bundleDiscount,
    finalTotal,
    estimatedText: estDays,
  };
}

export function calculateTargetWinrate(
  totalMatches: number,
  currentWrPercent: number,
  targetWrPercent: number
): {
  valid: boolean;
  message: string;
  winsNeeded: number;
  currentWins: number;
} {
  if (totalMatches < 1 || currentWrPercent < 0 || currentWrPercent > 100) {
    return { valid: false, message: 'Masukkan total match dan winrate saat ini yang valid (0 - 100%).', winsNeeded: 0, currentWins: 0 };
  }
  if (targetWrPercent <= currentWrPercent) {
    return { valid: false, message: 'Target Winrate harus lebih besar dari Winrate kamu saat ini.', winsNeeded: 0, currentWins: 0 };
  }
  if (targetWrPercent >= 100) {
    return { valid: false, message: 'Target Winrate maksimal untuk dihitung adalah 99.9% (kecuali WR awal sudah 100%).', winsNeeded: 0, currentWins: 0 };
  }

  const currentWins = Math.round(totalMatches * (currentWrPercent / 100));
  const rawNeeded = (targetWrPercent * totalMatches - 100 * currentWins) / (100 - targetWrPercent);
  const winsNeeded = Math.max(1, Math.ceil(rawNeeded));

  return {
    valid: true,
    currentWins,
    winsNeeded,
    message: `Kamu butuh sekitar ${winsNeeded}x Winstreak (Win Beruntun Tanpa Kalah) untuk menaikkan WR dari ${currentWrPercent}% menjadi ${targetWrPercent}%!`,
  };
}
