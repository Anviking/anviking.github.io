import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Markdoc from '@markdoc/markdoc';
import Prism from 'prismjs';
import 'prismjs/components/prism-haskell.js';

const directory = path.dirname(fileURLToPath(import.meta.url));
const postsDirectory = path.join(directory, 'posts');
const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const plainText = node => node.attributes.content || node.children.map(plainText).join('');
const template = await fs.readFile(path.join(directory, 'layout.html'), 'utf8');
const page = values => template.replace(/{{ (\w+) }}/g, (_, key) => {
  if (!(key in values)) throw new Error(`Missing template value: ${key}`);
  return values[key];
});
const posts = [];
for (const filename of (await fs.readdir(postsDirectory)).filter(name => name.endsWith('.md')).sort().reverse()) {
  const match = /^(\d{4}-\d{2}-\d{2})-([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/.exec(filename);
  if (!match) throw new Error(`Expected YYYY-MM-DD-slug.md: ${filename}`);
  const date = match[1];
  const parsedDate = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsedDate.valueOf()) || parsedDate.toISOString().slice(0, 10) !== date) throw new Error(`Invalid date: ${filename}`);
  const ast = Markdoc.parse(await fs.readFile(path.join(postsDirectory, filename), 'utf8'));
  const errors = Markdoc.validate(ast);
  if (errors.length) throw new Error(`${filename}: ${JSON.stringify(errors)}`);
  if (ast.children[0]?.type !== 'heading' || ast.children[0].attributes.level !== 1) throw new Error(`${filename} must start with a # title`);
  const title = plainText(ast.children.shift());
  const description = plainText(ast.children.find(node => node.type === 'paragraph') || { attributes: {}, children: [] });
  const fences = [];
  const content = Markdoc.renderers.html(Markdoc.transform(ast, {
    nodes: {
      fence: {
        transform(node) {
          const language = node.attributes.language || 'text';
          const source = node.attributes.content;
          const highlighted = Prism.languages[language] ? Prism.highlight(source, Prism.languages[language], language) : escape(source);
          const index = fences.push(`<pre class="code-block" tabindex="0" aria-label="${escape(language)} code"><code class="language-${escape(language)}">${highlighted}</code></pre>`) - 1;
          return new Markdoc.Tag('code-placeholder', { index });
        }
      }
    }
  })).replace(/<code-placeholder index="(\d+)"><\/code-placeholder>/g, (_, index) => fences[Number(index)]);
  const output = filename.replace(/\.md$/, '.html');
  const displayDate = parsedDate.toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
  const time = `<time datetime="${date}">${displayDate}</time>`;
  posts.push({ filename: output, title, description, time, html: page({
    title: escape(title), description: escape(description), base: '../../',
    navigation: '<a href="../../blog.html">All posts</a>',
    content: `<h1>${escape(title)}</h1>${time}${content}`
  }) });
}
const index = page({ title: 'Collections of words', description: 'Notes and code by Johannes.', base: '', navigation: '',
  content: `<h1>Collections of words</h1><ul class="post-list">${posts.map(post => `<li>${post.time}<h2><a href="blog/posts/${post.filename}">${escape(post.title)}</a></h2><p>${escape(post.description)}</p></li>`).join('\n')}</ul>`
});
// Render and validate every post before writing any output.
for (const post of posts) await fs.writeFile(path.join(postsDirectory, post.filename), post.html);
await fs.writeFile(path.join(directory, '../blog.html'), index);
console.log(`Built blog.html and ${posts.length} post(s).`);
