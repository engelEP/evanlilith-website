/** Lowercase and without accents, to compare what people type. */
export function plainText(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function searchWords(typed: string): string[] {
  return plainText(typed).split(/\s+/).filter(Boolean);
}
