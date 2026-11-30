function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function toSearchName(text: string): string {
  return normalize(text).replace(/ /g, '');
}

export function toSearchTerms(text: string): string[] {
  return normalize(text).split(' ').filter(Boolean);
}
