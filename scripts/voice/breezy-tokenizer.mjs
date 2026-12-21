// BreezyVoice's text tokenizer: byte-pair encoding with Whisper's multilingual vocabulary.

/** The number of ordinary tokens; the special tokens are numbered after them. */
const FIRST_SPECIAL_TOKEN = 50257;

/** Splits a text the way the vocabulary was trained: words and symbols keep their leading space. */
const PIECES = /'s|'t|'re|'ve|'m|'ll|'d| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+/gu;

const escapeForRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Bytes as a string of one character per byte, which works as a map key. */
const toKey = bytes => Buffer.from(bytes).toString('latin1');

/** Joins the neighbouring pair with the lowest rank until no pair is in the vocabulary. */
const mergePairs = (key, ranks) => {
  const parts = [...key];
  for (;;) {
    let lowest = Infinity;
    let position = -1;
    for (let index = 0; index + 1 < parts.length; index += 1) {
      const rank = ranks.get(parts[index] + parts[index + 1]);
      if (rank !== undefined && rank < lowest) {
        lowest = rank;
        position = index;
      }
    }
    if (position === -1) {
      return parts.map(part => ranks.get(part));
    }
    parts.splice(position, 2, parts[position] + parts[position + 1]);
  }
};

/**
 * Returns a function from text to token numbers. `vocabulary` is a tiktoken file with one
 * base64 token and its rank per line; `specialTokens` lists the special tokens in order.
 */
export const createTokenizer = (vocabulary, specialTokens) => {
  const ranks = new Map(vocabulary.split('\n').filter(Boolean).map((line) => {
    const [token, rank] = line.split(' ');
    return [toKey(Buffer.from(token, 'base64')), Number(rank)];
  }));
  const specials = new Map(specialTokens.map((token, index) => [token, FIRST_SPECIAL_TOKEN + index]));
  const specialPattern = new RegExp(`(${specialTokens.map(escapeForRegExp).join('|')})`);

  return text => text.split(specialPattern).flatMap((part) => {
    if (specials.has(part)) {
      return [specials.get(part)];
    }
    return (part.match(PIECES) ?? []).flatMap((piece) => {
      const key = toKey(new TextEncoder().encode(piece));
      return ranks.has(key) ? [ranks.get(key)] : mergePairs(key, ranks);
    });
  });
};
