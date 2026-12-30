// Bundle the existing Markdown at build time; Workers has no project filesystem.
import fs from 'node:fs';
import path from 'node:path';
const books = {};
for (const book of fs.readdirSync('data')) {
  const dir = path.join('data', book, 'content');
  if (!fs.existsSync(dir)) continue;
  books[book] = fs.readdirSync(dir).filter(name => name.endsWith('.md')).sort()
    .map(name => ({ name, markdown: fs.readFileSync(path.join(dir, name), 'utf8') }));
}
fs.mkdirSync('src/generated', { recursive: true });
fs.writeFileSync('src/generated/ebook-content.json', JSON.stringify(books));
console.log(`Bundled Markdown for ${Object.keys(books).length} ebooks.`);
