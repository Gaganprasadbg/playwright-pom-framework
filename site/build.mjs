// Turns notes/*.md into one page: docs/index.html. Run: npm run site
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { marked } from 'marked';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const TOKENS =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|\b(const|let|await|async|return|new|class|extends|import|export|from|for|of|if|type|readonly|protected|private|abstract|function|this|super)\b/g;
const highlight = (code) => {
  let out = '';
  let at = 0;
  for (const m of code.matchAll(TOKENS)) {
    out += esc(code.slice(at, m.index)) + `<i class="${m[1] ? 'c' : m[2] ? 's' : 'k'}">${esc(m[0])}</i>`;
    at = m.index + m[0].length;
  }
  return out + esc(code.slice(at));
};

marked.use({
  renderer: {
    code({ text, lang }) {
      const body = /^(ts|js|json)$/.test(lang ?? '') ? highlight(text) : esc(text);
      return `<pre tabindex="0"><code>${body}</code></pre>`;
    },
    link({ href, text }) {
      const chapter = href.match(/^(\d\d)-[\w-]+\.md$/);
      return chapter ? `<a href="#learn/${Number(chapter[1])}">${text}</a>` : `<a href="${href}">${text}</a>`;
    },
  },
});
const html = (md) => marked.parse(md).replace(/<table>/g, '<div class="scroll"><table>').replace(/<\/table>/g, '</table></div>');
const LEVELS = { '🟢': 'beginner', '🟡': 'intermediate', '🔴': 'senior' };

const chapters = readdirSync('notes')
  .filter((f) => /^\d\d-.*\.md$/.test(f))
  .sort()
  .map((file) => {
    const md = readFileSync(`notes/${file}`, 'utf8').replace(/\n---\n\n[^\n]*README\.md[^\n]*\n$/, '\n');
    const [, n, title] = md.match(/^# (\d+)\. (.*)$/m);
    const firstQuestion = md.search(/^### [🟢🟡🔴]/mu);
    const beforeQuestions = firstQuestion < 0 ? md : md.slice(0, firstQuestion).replace(/## [^\n]*\n\s*$/, '');
    const questions = [...md.matchAll(/^### ([🟢🟡🔴]) (.*)\n([\s\S]*?)(?=^#{2,3} |(?![\s\S]))/gmu)].map((m) => ({
      level: LEVELS[m[1]], topic: md.slice(0, m.index).match(/^## .*$/gm)?.at(-1)?.slice(3), q: marked.parseInline(m[2]), a: html(m[3]),
    }));
    const practice = [...md.matchAll(/^\*\*\d+\. (.*)\*\*\n\n<details>.*<\/summary>\n\n([\s\S]*?)\n\n<\/details>/gm)].map((m) => ({
      level: 'practice', q: marked.parseInline(m[1]), a: html(m[2]),
    }));
    const items = [...questions, ...practice].map((x) => ({ id: `${n}:${x.q.replace(/<[^>]+>/g, '').slice(0, 60)}`, ...x }));
    return { n: Number(n), title, intro: html(beforeQuestions.replace(/^# .*$/m, '')), items };
  });

const count = chapters.reduce((sum, c) => sum + c.items.length, 0);
const data = JSON.stringify(chapters).replace(/</g, '\\u003c');
const page = readFileSync('site/template.html', 'utf8').replace('/*DATA*/[]', () => data).replaceAll('{{COUNT}}', String(count));
mkdirSync('docs', { recursive: true });
writeFileSync('docs/index.html', page);
writeFileSync('docs/.nojekyll', '');
console.log(`docs/index.html: ${chapters.length} chapters, ${count} cards`);
