import content from '../generated/ebook-content.json';
export function bookSources(id: string): { name: string; markdown: string }[] {
  return (content as Record<string, { name: string; markdown: string }[]>)[id] ?? [];
}
