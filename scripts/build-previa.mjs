#!/usr/bin/env node
/* Etapa de build SÓ DA PRÉVIA publicada: lê dist/ e gera dist-previa/ onde todo link que não é âncora da própria página
   (páginas internas .html, link externo virtueducacao.com.br, wa.me, etc.) fica SEM DESTINO: sem href, com role="button",
   tabindex="0" e aria-disabled="true". Aparência, hover e foco continuam iguais (o CSS não depende de href). noindex,nofollow é mantido.
   Código-fonte (dist/, sources/) NÃO é alterado. Voltar = publicar o dist/ normal.
   Uso:  node scripts/build-previa.mjs            (gera ./dist-previa)
         node scripts/build-previa.mjs --check    (só conta os links navegáveis de cada página do dist/)
   Chaves OPCIONAIS (todas desligadas por padrão):
         --titulos-dourado[=todos|1,2,..]  destaque dos títulos vermelhos → dourado (ver bloco 15 de home-secoes-vidro.css)
         --sem-whatsapp  desliga o envio do formulário "Solicitar proposta" (home: 5566996982504; internas: 5541999693214): o clique em enviar só mostra
                         "Prévia: envio desativado." e nenhuma aba do WhatsApp abre (injeta previa-sem-whatsapp.js)
         --sem-gravado   remove "Meta V — Acesso gravado" de todas as páginas: link do menu, link do rodapé e a opção do campo "interesse" do formulário */
import {cpSync, rmSync, readdirSync, readFileSync, writeFileSync, existsSync, statSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'dist');
const out = join(root, 'dist-previa');
const anchorTag = /<a\b([^>]*)>/gi;
const hrefRe = /\shref\s*=\s*(?:"([^"]*)"|'([^']*)')/i;
const hrefOf = attrs => { const m = hrefRe.exec(attrs); return m ? (m[1] ?? m[2]) : undefined; };
const isAnchor = h => h.startsWith('#');

function transform(html) {
  let n = 0;
  const result = html.replace(anchorTag, (tag, attrs) => {
    const h = hrefOf(attrs);
    if (h === undefined || isAnchor(h)) return tag;
    n++;
    let a = attrs
      .replace(hrefRe, '')
      .replace(/\starget\s*=\s*(?:"[^"]*"|'[^']*')/i, '')
      .replace(/\srel\s*=\s*(?:"[^"]*"|'[^']*')/i, '')
      .replace(/\sdownload(?:\s*=\s*(?:"[^"]*"|'[^']*'))?/i, '');
    if (!/\srole\s*=/.test(a)) a += ' role="button"';
    if (!/\stabindex\s*=/.test(a)) a += ' tabindex="0"';
    a += ' aria-disabled="true" data-previa="sem-link"';
    return `<a${a}>`;
  });
  return {result, n};
}

const count = html => [...html.matchAll(anchorTag)].filter(m => { const h = hrefOf(m[1]); return h !== undefined && !isAnchor(h); }).length;
const pages = readdirSync(src).filter(f => f.endsWith('.html'));
if (process.argv.includes('--check')) {
  for (const f of pages) console.log(f.padEnd(34), count(readFileSync(join(src, f), 'utf8')), 'links navegáveis (dist)');
  process.exit(0);
}
if (existsSync(out)) rmSync(out, {recursive: true, force: true});
cpSync(src, out, {recursive: true});
let total = 0;
const arg = name => process.argv.find(a => a === name || a.startsWith(name + '='));
const dourado = arg('--titulos-dourado');
const semWhats = process.argv.includes('--sem-whatsapp');
const semGravado = process.argv.includes('--sem-gravado');
let removidos = 0;
const gClasses = dourado ? (dourado.includes('=') ? dourado.split('=')[1].split(',').map(k => k === 'todos' ? 'g-dourado-todos' : `g-dourado-${k.trim()}`) : ['g-dourado-todos']) : [];
if (semWhats) writeFileSync(join(out, 'previa-sem-whatsapp.js'), `/* PRÉVIA: formulários não enviam nada nem abrem WhatsApp. */
document.addEventListener('submit', e => {
  e.preventDefault(); e.stopImmediatePropagation();
  const ok = document.querySelector('#ok');
  if (ok) { ok.hidden = false; ok.textContent = 'Prévia: envio desativado.'; }
}, true);
const abrir = window.open;
window.open = function (u, ...r) { return /wa\\.me|whatsapp/i.test(String(u)) ? null : abrir.call(this, u, ...r); };
`);
/* --sem-gravado: também esconde a OFERTA "gravado" que aparece no corpo (decisão Coord, Veri #70): o banner de empresas.html e o botão da mentoria.html.
   Os textos de conteúdo que apenas citam o acesso gravado (corpo, FAQ, alt) ficam como estão. */
function removerDivBalanceado(html, ini) {
  const re = /<div\b|<\/div>/g; re.lastIndex = ini; let nivel = 0, m;
  while ((m = re.exec(html))) { nivel += m[0] === '</div>' ? -1 : 1; if (nivel === 0) return html.slice(0, ini) + html.slice(m.index + m[0].length); }
  return html;
}
function removerOfertaGravado(html, f) {
  if (f === 'mentoria.html') {
    html = html.replace(/<a\b[^>]*data-name="Botão · Conhecer o acesso gravado"[^>]*>[\s\S]*?<\/a>/g, () => { removidos++; return ''; });
  }
  // Texto corrido (ordem do Leandro, Veri #70): some a menção ao acesso gravado; gravado.html não é tocada.
  if (f === 'virtu.html') {
    html = html.replace(/Acesso\s+gravado\s+Meta\s+V,\s+oficina(\s+Super\s+Humanos)/g, (m, r) => { removidos++; return 'Oficina' + r; });
  }
  if (f === 'oficina.html') { // item inteiro da FAQ + contador "N perguntas"
    html = html.replace(/<details class="faq"[^>]*><summary><h3>A\s+oficina\s+é\s+igual\s+ao\s+acesso\s+gravado\?<\/h3>[\s\S]*?<\/details>/g, () => { removidos++; return ''; })
               .replace(/>3(\s+perguntas\s+frequentes)</, (m, r) => '>2' + r + '<');
  }
  if (f === 'mentoria.html') {
    html = html.replace(/(data-name|alt)="Fotografia — acesso\s+gravado"/g, (m, k) => { removidos++; return `${k}="Fotografia — encontros da mentoria"`; })
               .replace(/<p\b[^>]*>Se a prioridade é estudar o conteúdo de maneira flexível, conheça o Meta\s+V\s+gravado\.<\/p>/g, () => { removidos++; return ''; });
  }
  if (f === 'empresas.html') {
    const i = html.indexOf('data-name="Banner · META V&nbsp;— ACESSO');
    if (i > 0) {
      html = removerDivBalanceado(html, html.lastIndexOf('<div', i)); removidos++;
      // sobram duas jornadas: renumera 02→01 e 03→02 e fecha o espaço (2 colunas no desktop)
      const o = html.indexOf('data-name="Banner · OFICINA'); const n2 = html.indexOf('>02</p>', o);
      if (o > 0 && n2 > 0) html = html.slice(0, n2) + '>01</p>' + html.slice(n2 + 7);
      const m = html.indexOf('data-name="Banner · MENTORIA'); const n3 = html.indexOf('>03</p>', m);
      if (m > 0 && n3 > 0) html = html.slice(0, n3) + '>02</p>' + html.slice(n3 + 7);
      html = html.replace('</head>', '<style data-previa-gravado>@media(min-width:901px){.page-empresas #jornadas [data-name^="Jornadas"]{grid-template-columns:repeat(2,minmax(0,1fr))!important}}</style></head>');
    }
  }
  return html;
}

// Comentários internos NUNCA vão para a saída pública (repositório e prévia são públicos): o dist/ de trabalho mantém os comentários,
// só o dist-previa/ sai limpo. HTML: remove os comentários <!-- --> (condicionais <!--[if ...]> são preservados).
// CSS: remove os comentários de bloco fora de strings (mantém os que começam com /*! de licença).
// JS: remove só linhas inteiras de comentário // (sem mexer em strings, regex ou arquivos minificados).
const semComentariosHtml = (html, c) => html.replace(/<!--(?!\[if)[\s\S]*?-->/g, () => { c.html++; return ''; });
function semComentariosCss(css, c) {
  let o = '', i = 0, q = null;
  while (i < css.length) {
    const ch = css[i];
    if (q) { o += ch; if (ch === '\\') { o += css[i + 1] ?? ''; i += 2; continue; } if (ch === q) q = null; i++; continue; }
    if (ch === '"' || ch === "'") { q = ch; o += ch; i++; continue; }
    if (ch === '/' && css[i + 1] === '*') {
      const fim = css.indexOf('*/', i + 2); const fimIdx = fim < 0 ? css.length : fim + 2;
      if (css[i + 2] === '!') o += css.slice(i, fimIdx); else c.css++;
      i = fimIdx; continue;
    }
    o += ch; i++;
  }
  return o;
}
const semComentariosJs = (js, c) => js.replace(/^[ \t]*\/\/[^\n]*\n?/gm, () => { c.js++; return ''; });
function limparComentarios(dir, c) {
  for (const e of readdirSync(dir, {withFileTypes: true})) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { limparComentarios(p, c); continue; }
    if (/\.min\.js$|gsap|ScrollTrigger/i.test(e.name)) continue;
    if (e.name.endsWith('.html')) writeFileSync(p, semComentariosHtml(readFileSync(p, 'utf8'), c));
    else if (e.name.endsWith('.css')) writeFileSync(p, semComentariosCss(readFileSync(p, 'utf8'), c));
    else if (e.name.endsWith('.js')) writeFileSync(p, semComentariosJs(readFileSync(p, 'utf8'), c));
  }
}
for (const f of pages) {
  const p = join(out, f);
  let {result, n} = transform(readFileSync(p, 'utf8'));
  if (semGravado) { // home e as 15 internas: menu, rodapé e <option> do formulário
    const before = result.length;
    result = result.replace(/<a\b[^>]*>Meta V — Acesso gravado<\/a>/g, () => { removidos++; return ''; })
                   .replace(/<option>Meta V (?:— Acesso gravado|gravado)<\/option>/g, () => { removidos++; return ''; });
  }
  if (semGravado) result = removerOfertaGravado(result, f);
  if (gClasses.length && f === 'index.html') result = result.replace(/<body\b([^>]*?)class="([^"]*)"/, (m, pre, c) => `<body${pre}class="${c} ${gClasses.join(' ')}"`);
  const extra = semWhats ? '<script defer src="previa-sem-whatsapp.js"></script>' : '';
  writeFileSync(p, result.replace('</head>', '<style data-previa>a[data-previa]{cursor:default}</style>' + extra + '</head>'));
  total += n;
  console.log(f.padEnd(34), n, 'links desativados');
}
const cc = {html: 0, css: 0, js: 0};
limparComentarios(out, cc);
console.log('comentários removidos da saída pública: HTML', cc.html, '| CSS', cc.css, '| JS (linhas //)', cc.js);
console.log('TOTAL', total, '→', out);
if (semWhats) console.log('--sem-whatsapp: ligado (previa-sem-whatsapp.js)');
if (semGravado) console.log('--sem-gravado: itens removidos (home + internas):', removidos);
if (gClasses.length) console.log('títulos em dourado:', gClasses.join(' '));
