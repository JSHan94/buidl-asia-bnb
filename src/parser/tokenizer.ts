export interface TokenizedInput {
  raw: string;
  normalized: string;
  tokens: string[];
}

export function tokenize(input: string): TokenizedInput {
  const normalized = input
    .trim()
    .toLowerCase()
    .replace(/[，,]/g, ' ')
    .replace(/\s+/g, ' ');

  return {
    raw: input,
    normalized,
    tokens: normalized.length > 0 ? normalized.split(' ') : [],
  };
}
