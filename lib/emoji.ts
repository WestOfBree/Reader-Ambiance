// Emoji helpers; the device's own emoji keyboard supplies the full Windows/Apple/Android set

const EMOJI_PATTERN = /\p{Extended_Pictographic}|\p{Regional_Indicator}{2}|^[0-9#*]\uFE0F?\u20E3$/u;

// Returns the first emoji (as one grapheme, so skin tones, flags and ZWJ sequences stay whole) or null
export const extractEmoji = (input: string): string | null => {
  const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  for (const { segment } of segmenter.segment(input)) {
    if (EMOJI_PATTERN.test(segment)) return segment;
  }
  return null;
};
