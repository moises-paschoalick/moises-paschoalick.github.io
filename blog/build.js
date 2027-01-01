const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { marked, Renderer } = require('marked');
const hljs = require('highlight.js');

const renderer = new Renderer();

renderer.code = function (text, lang) {
  const language = lang && hljs.getLanguage(lang) ? lang : 'plaintext';
  const highlighted = hljs.highlight(text, { language }).value;

  const lines = highlighted.split('\n');
  if (lines[lines.length - 1] === '') lines.pop();
  const lined = lines
    .map(line => `<span class="code-line">${line || '&#8203;'}</span>`)
    .join('');

  const copyIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
  const checkIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;

  return `<div class="code-block">
<div class="code-header">
  <span class="code-lang">${lang || 'plaintext'}</span>
  <button class="copy-btn" title="Copiar código" onclick="copyCode(this)">
    <span class="icon-copy">${copyIcon}</span>
    <span class="icon-check" style="display:none">${checkIcon}</span>
  </button>
</div>
<pre><code class="hljs language-${language}">${lined}</code></pre>
</div>`;
};

marked.use({ renderer, gfm: true });

const POSTS_DIR = path.join(__dirname, 'posts');
const TEMPLATES_DIR = path.join(__dirname, 'templates');
const OUT_DIR = __dirname;
const SITE_URL = 'https://moises-paschoalick.github.io/';

function readTemplate(name) {
  return fs.readFileSync(path.join(TEMPLATES_DIR, name), 'utf-8');
}

function render(template, vars) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] ?? '');
}

function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

function loadPosts() {
  return fs.readdirSync(POSTS_DIR)
    .filter(f => f.endsWith('.md'))
    .map(file => {
      const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf-8');
      const { data, content } = matter(raw);
      return { ...data, content, file };
    })
    .filter(p => p.slug && p.title)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

function buildPost(post, template) {
  const html = marked(post.content);
  const tags = (post.tags || []).map(t => `<span class="tag">${t}</span>`).join('');
  const outDir = path.join(OUT_DIR, post.slug);
  const url = `${SITE_URL}blog/${post.slug}/`;
  const isoDate = new Date(post.date).toISOString().slice(0, 10);
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description || '',
    datePublished: isoDate,
    inLanguage: 'pt-BR',
    keywords: post.tags || [],
    url,
    mainEntityOfPage: url,
    author: { '@type': 'Person', '@id': `${SITE_URL}#person`, name: 'Moisés Paschoalick', url: SITE_URL },
  }).replace(/</g, '\\u003c');

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, 'index.html'),
    render(template, {
      title: post.title,
      description: post.description || '',
      date: formatDate(post.date),
      url,
      isoDate,
      jsonLd,
      tags,
      content: html,
    })
  );
  console.log(`  built → ${post.slug}/`);
}

function buildIndex(posts, template) {
  const items = posts.map(p => render(
    `<li>
      <a href="./{{slug}}/index.html">
        <span class="post-title">{{title}}</span>
        <span class="post-description">{{description}}</span>
        <span class="post-date">{{date}}</span>
        <span class="card-action">Ler artigo →</span>
      </a>
    </li>`,
    { slug: p.slug, title: p.title, description: p.description || '', date: formatDate(p.date) }
  )).join('\n');

  fs.writeFileSync(
    path.join(OUT_DIR, 'index.html'),
    render(template, { posts: items, count: posts.length })
  );
  console.log('  built → index.html');
}

function main() {
  console.log('Building blog...');
  const posts = loadPosts();
  buildIndex(posts, readTemplate('index.html'));
  const postTemplate = readTemplate('post.html');
  posts.forEach(p => buildPost(p, postTemplate));
  console.log(`Done. ${posts.length} post(s).`);
}

main();
