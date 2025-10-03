import {
  HIGHLIGHT_CONFIG,
  HIGHLIGHT_TYPES,
  type HighlightType,
} from "@/constants";

export interface HighlightOptions {
  type?: HighlightType;
  caseSensitive?: boolean;
  wholeWords?: boolean;
  maxHighlights?: number;
  className?: string;
}

export interface HighlightMatch {
  text: string;
  isMatch: boolean;
  type?: HighlightType;
  index: number;
  originalIndex: number;
}

export interface HighlightResult {
  matches: HighlightMatch[];
  totalMatches: number;
  searchTerm: string;
  originalText: string;
}

export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function createHighlightRegex(
  searchTerm: string,
  options: HighlightOptions = {}
): RegExp {
  const {
    caseSensitive = HIGHLIGHT_CONFIG.SETTINGS.CASE_SENSITIVE,
    wholeWords = HIGHLIGHT_CONFIG.SETTINGS.WORD_BOUNDARIES,
  } = options;

  const escapedTerm = escapeRegExp(searchTerm.trim());
  const pattern = wholeWords ? `\\b${escapedTerm}\\b` : escapedTerm;
  const flags = caseSensitive ? "g" : "gi";

  return new RegExp(pattern, flags);
}

export function splitTextWithHighlights(
  text: string,
  searchTerms: string | string[],
  options: HighlightOptions = {}
): HighlightResult {
  if (!text || !searchTerms) {
    return {
      matches: [{ text, isMatch: false, index: 0, originalIndex: 0 }],
      totalMatches: 0,
      searchTerm: Array.isArray(searchTerms)
        ? searchTerms.join(" ")
        : searchTerms,
      originalText: text,
    };
  }

  const {
    maxHighlights = HIGHLIGHT_CONFIG.SETTINGS.MAX_HIGHLIGHTS_PER_TEXT,
    type = HIGHLIGHT_TYPES.PRIMARY,
  } = options;

  const terms = Array.isArray(searchTerms) ? searchTerms : [searchTerms];
  const validTerms = terms
    .filter(
      term =>
        term &&
        term.trim().length >= HIGHLIGHT_CONFIG.SETTINGS.MIN_SEARCH_LENGTH
    )
    .map(term => term.trim());

  if (validTerms.length === 0) {
    return {
      matches: [{ text, isMatch: false, index: 0, originalIndex: 0 }],
      totalMatches: 0,
      searchTerm: Array.isArray(searchTerms)
        ? searchTerms.join(" ")
        : searchTerms,
      originalText: text,
    };
  }

  const allMatches: Array<{
    start: number;
    end: number;
    term: string;
    type: HighlightType;
  }> = [];

  validTerms.forEach((term, termIndex) => {
    const regex = createHighlightRegex(term, options);
    const matches = Array.from(text.matchAll(regex));

    matches.forEach(match => {
      if (match.index !== undefined && allMatches.length < maxHighlights) {
        const matchType =
          termIndex === 0
            ? type
            : termIndex === 1
              ? HIGHLIGHT_TYPES.SECONDARY
              : HIGHLIGHT_TYPES.ACCENT;

        allMatches.push({
          start: match.index,
          end: match.index + match[0].length,
          term: match[0],
          type: matchType,
        });
      }
    });
  });

  allMatches.sort((a, b) => a.start - b.start);

  const mergedMatches = mergeOverlappingMatches(allMatches);
  const segments = createTextSegments(text, mergedMatches);

  return {
    matches: segments,
    totalMatches: mergedMatches.length,
    searchTerm: validTerms.join(" "),
    originalText: text,
  };
}

function mergeOverlappingMatches(
  matches: Array<{
    start: number;
    end: number;
    term: string;
    type: HighlightType;
  }>
): Array<{ start: number; end: number; term: string; type: HighlightType }> {
  if (matches.length <= 1) return matches;

  const merged: Array<{
    start: number;
    end: number;
    term: string;
    type: HighlightType;
  }> = [];
  let current = matches[0];

  for (let i = 1; i < matches.length; i++) {
    const next = matches[i];

    if (current.end >= next.start) {
      current = {
        start: current.start,
        end: Math.max(current.end, next.end),
        term: current.term,
        type: current.type,
      };
    } else {
      merged.push(current);
      current = next;
    }
  }

  merged.push(current);
  return merged;
}

function createTextSegments(
  text: string,
  matches: Array<{
    start: number;
    end: number;
    term: string;
    type: HighlightType;
  }>
): HighlightMatch[] {
  const segments: HighlightMatch[] = [];
  let lastIndex = 0;

  matches.forEach(match => {
    if (lastIndex < match.start) {
      segments.push({
        text: text.slice(lastIndex, match.start),
        isMatch: false,
        index: segments.length,
        originalIndex: lastIndex,
      });
    }

    segments.push({
      text: text.slice(match.start, match.end),
      isMatch: true,
      type: match.type,
      index: segments.length,
      originalIndex: match.start,
    });

    lastIndex = match.end;
  });

  if (lastIndex < text.length) {
    segments.push({
      text: text.slice(lastIndex),
      isMatch: false,
      index: segments.length,
      originalIndex: lastIndex,
    });
  }

  return segments;
}

export function getHighlightClassName(
  type: HighlightType = HIGHLIGHT_TYPES.PRIMARY,
  withAnimation: boolean = true,
  customClassName?: string
): string {
  const colorConfig =
    HIGHLIGHT_CONFIG.COLORS[
      type.toUpperCase() as keyof typeof HIGHLIGHT_CONFIG.COLORS
    ];

  const baseClasses: string[] = [
    HIGHLIGHT_CONFIG.STYLES.BASE,
    HIGHLIGHT_CONFIG.STYLES.HIGHLIGHTED,
    HIGHLIGHT_CONFIG.STYLES.HOVER,
    colorConfig.bg,
    colorConfig.text,
    colorConfig.dark.bg,
    colorConfig.dark.text,
  ];

  if (withAnimation) {
    baseClasses.push(HIGHLIGHT_CONFIG.ANIMATIONS.FADE_IN);
  }

  if (customClassName) {
    baseClasses.push(customClassName);
  }

  return baseClasses.join(" ");
}

export function createHighlightKey(
  text: string,
  index: number,
  searchTerm: string
): string {
  return `highlight-${searchTerm.replace(/\s+/g, "-")}-${index}-${text.length}`;
}

export function validateSearchTerm(searchTerm: string): boolean {
  return (
    Boolean(searchTerm) &&
    searchTerm.trim().length >= HIGHLIGHT_CONFIG.SETTINGS.MIN_SEARCH_LENGTH &&
    searchTerm.trim().length <= 100
  );
}

export function sanitizeSearchTerm(searchTerm: string): string {
  return searchTerm.replace(/[<>]/g, "").trim();
}
