export type SentenceRange = {
  start: number;
  end: number;
  startWordIndex: number;
  endWordIndex: number;
};

export function getWordStarts(text: string): number[] {
  const starts: number[] = [];
  const regex = /\S+/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    starts.push(match.index);
  }
  return starts;
}

export function findWordIndex(wordStarts: number[], charIndex: number): number {
  let low = 0;
  let high = wordStarts.length - 1;
  let result = 0;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (wordStarts[mid] <= charIndex) {
      result = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return result;
}

function lowerBound(values: number[], target: number): number {
  let low = 0;
  let high = values.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (values[mid] < target) {
      low = mid + 1;
    } else {
      high = mid;
    }
  }
  return low;
}

export function getSentenceBoundaries(text: string): Array<{ start: number; end: number }> {
  const trimmed = text.trim();
  if (!trimmed) return [];

  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'sentence' });
    const boundaries: Array<{ start: number; end: number }> = [];
    for (const segment of segmenter.segment(text)) {
      boundaries.push({ start: segment.index, end: segment.index + segment.segment.length });
    }
    return boundaries;
  }

  const regex = /[^.!?]+[.!?]+(\s+|$)|[^.!?]+$/g;
  const boundaries: Array<{ start: number; end: number }> = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    boundaries.push({ start: match.index, end: match.index + match[0].length });
  }
  return boundaries;
}

export function getSentenceRanges(text: string, wordStarts: number[]): SentenceRange[] {
  if (!wordStarts.length) return [];
  const boundaries = getSentenceBoundaries(text);
  return boundaries
    .map(({ start, end }) => {
      const startWordIndex = lowerBound(wordStarts, start);
      const endWordIndex = findWordIndex(wordStarts, Math.max(start, end - 1));
      return { start, end, startWordIndex, endWordIndex };
    })
    .filter(range => range.startWordIndex <= range.endWordIndex);
}

export function findSentenceIndex(ranges: SentenceRange[], charIndex: number): number {
  for (let i = 0; i < ranges.length; i++) {
    if (charIndex >= ranges[i].start && charIndex < ranges[i].end) {
      return i;
    }
  }
  return Math.max(0, ranges.length - 1);
}
