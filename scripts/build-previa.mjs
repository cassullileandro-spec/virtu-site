#!/usr/bin/env node
/* Etapa de build SÓ DA PRÉVIA publicada: lê dist/ e gera dist-previa/ onde todo link que não é âncora da própria página
   (páginas internas .html, link externo virtueducacao.com.br, wa.me, etc.) fica SEM DESTINO: sem href, com role="button",
   tabindex="0" e aria-disabled="true". Aparência, hover e foco continuam iguais (o CSS não depende de href). noindex,nofollow é mantido.
   Código-fonte (dist/, sources/) NÃO é alterado. Voltar = publicar o dist/ normal.
   Uso:  node scripts/build-previa.mjs            (gera ./dist-previa)
         node scripts/build-previa.mjs --check    (só conta os links navegáveis de cada página do dist/)
   Chaves OPCIONAIS (todas desligadas por padrão):
         --titulos-dourado[=todos|1,2,..]  destaque dos títulos vermelhos → dourado (ver bloco 15 de home-secoes-vidro.css)
         --sem-gravado   remove "Meta V — Acesso gravado" da home: link do menu, link do rodapé e a opção do campo "interesse" do formulário */
import {cpSync, rmSync, readdirSync, readFileSync, writeFileSync, existsSync} from 'node:fs';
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
const semGravado = process.argv.includes('--sem-gravado');
let removidos = 0;
const gClasses = dourado ? (dourado.includes('=') ? dourado.split('=')[1].split(',').map(k => k === 'todos' ? 'g-dourado-todos' : `g-dourado-${k.trim()}`) : ['g-dourado-todos']) : [];
for (const f of pages) {
  const p = join(out, f);
  let {result, n} = transform(readFileSync(p, 'utf8'));
  if (semGravado && f === 'index.html') {
    const before = result.length;
    result = result.replace(/<a\b[^>]*>Meta V — Acesso gravado<\/a>/g, () => { removidos++; return ''; })
                   .replace(/<option>Meta V — Acesso gravado<\/option>/g, () => { removidos++; return ''; });
  }
  if (gClasses.length && f === 'index.html') result = result.replace(/<body\b([^>]*?)class="([^"]*)"/, (m, pre, c) => `<body${pre}class="${c} ${gClasses.join(' ')}"`);
  writeFileSync(p, result.replace('</head>', '<style data-previa>a[data-previa]{cursor:default}</style></head>'));
  total += n;
  console.log(f.padEnd(34), n, 'links desativados');
}
console.log('TOTAL', total, '→', out);
if (semGravado) console.log('--sem-gravado: itens removidos na home:', removidos);
if (gClasses.length) console.log('títulos em dourado:', gClasses.join(' '));
