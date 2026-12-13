import type { ItemReport, MatchAttribute, SmartMatch } from '../types';

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'near', 'from', 'that', 'this', 'have', 'has',
  'lost', 'found', 'item', 'left', 'floor', 'room', 'campus', 'small', 'side',
]);

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 3 && !STOP_WORDS.has(t))
  );
}

function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const token of a) {
    if (b.has(token)) intersection++;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function daysBetween(dateA: string, dateB: string): number {
  const a = new Date(dateA).getTime();
  const b = new Date(dateB).getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return 30;
  return Math.abs(a - b) / (1000 * 60 * 60 * 24);
}

/**
 * Computes real weighted similarity matches between active Lost and Found items.
 * Weights:
 * - Category: 30%
 * - Color: 20%
 * - Location: 20%
 * - Date proximity: 15%
 * - Brand + Keyword overlap: 15%
 */
export function computeSmartMatches(
  items: ItemReport[],
  dismissedIds: string[] = [],
  minScore = 45
): SmartMatch[] {
  const lostItems = items.filter((i) => i.type === 'lost' && i.status === 'active');
  const foundItems = items.filter((i) => i.type === 'found' && i.status === 'active');
  const dismissedSet = new Set(dismissedIds);
  const matches: SmartMatch[] = [];

  for (const lost of lostItems) {
    for (const found of foundItems) {
      const matchId = `${lost.id}__${found.id}`;
      if (dismissedSet.has(matchId)) continue;

      const sameCategory =
        lost.category.toLowerCase() === found.category.toLowerCase();
      const categoryScore = sameCategory ? 30 : 0;

      const lostColor = lost.color.trim().toLowerCase();
      const foundColor = found.color.trim().toLowerCase();
      const sameColor = Boolean(lostColor && foundColor && lostColor === foundColor);
      const partialColor =
        !sameColor &&
        Boolean(lostColor && foundColor) &&
        (lostColor.includes(foundColor) || foundColor.includes(lostColor));
      const colorScore = sameColor ? 20 : partialColor ? 12 : 0;

      const sameLocation =
        lost.location.toLowerCase() === found.location.toLowerCase();
      const locationSimilarity = sameLocation ? 100 : 35;
      const locationScore = sameLocation ? 20 : 7;

      const dayDiff = daysBetween(lost.date, found.date);
      let dateSimilarity = 20;
      if (dayDiff <= 0.5) dateSimilarity = 100;
      else if (dayDiff <= 2) dateSimilarity = 85;
      else if (dayDiff <= 5) dateSimilarity = 65;
      else if (dayDiff <= 10) dateSimilarity = 40;
      const dateScore = Math.round((dateSimilarity / 100) * 15);

      const sameBrand = Boolean(
        lost.brand &&
          found.brand &&
          lost.brand.toLowerCase() === found.brand.toLowerCase()
      );
      const tokensA = tokenize(`${lost.title} ${lost.brand} ${lost.description}`);
      const tokensB = tokenize(`${found.title} ${found.brand} ${found.description}`);
      const textOverlap = jaccardSimilarity(tokensA, tokensB);
      const keywordScore = Math.min(
        15,
        Math.round((sameBrand ? 7 : 0) + textOverlap * 18)
      );

      const totalScore = Math.min(
        99,
        categoryScore + colorScore + locationScore + dateScore + keywordScore
      );

      if (totalScore < minScore) continue;

      const attributes: MatchAttribute[] = [
        {
          label: 'Same category',
          matched: sameCategory,
          detail: sameCategory
            ? `Both listed under ${lost.category}`
            : `${lost.category} vs ${found.category}`,
        },
        {
          label: 'Similar color',
          matched: sameColor || partialColor,
          detail: sameColor
            ? `Both ${lost.color}`
            : `${lost.color || 'N/A'} vs ${found.color || 'N/A'}`,
        },
        {
          label: 'Similar location',
          matched: sameLocation,
          detail: sameLocation
            ? `Both near ${lost.location}`
            : `${lost.location} & ${found.location}`,
        },
        {
          label: 'Matching date range',
          matched: dayDiff <= 3,
          detail:
            dayDiff === 0
              ? 'Reported on the exact same day'
              : `${Math.round(dayDiff)} day(s) apart`,
        },
      ];

      if (sameBrand) {
        attributes.push({
          label: 'Matching brand',
          matched: true,
          detail: `Brand: ${lost.brand}`,
        });
      }

      matches.push({
        id: matchId,
        lostItem: lost,
        foundItem: found,
        score: totalScore,
        locationSimilarity,
        dateSimilarity,
        attributes,
      });
    }
  }

  return matches.sort((a, b) => b.score - a.score);
}
