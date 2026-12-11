#!/usr/bin/env python3
"""Confere que o texto visível do molde PALESTRA é igual ao do original (qa/palestra/orig). Compara o texto corrido de <main> (sem setas) e os blocos h1/h2/h3/p/a.
Uso: python3 qa/palestra/conferir-texto.py   (sai com 1 se houver diferença)"""
import re, sys, html, pathlib
from html.parser import HTMLParser
P = pathlib.Path(__file__).resolve().parents[2]
class C(HTMLParser):
    def __init__(s): super().__init__(); s.blocks = []; s.cur = None; s.skip = 0; s.flat = []; s.hid = []; s.stack = []; s.deco = []  # deco: texto de elementos aria-hidden (decoração: palavra gigante, painéis do hero) — não conta como texto de leitura
    def handle_starttag(s, t, a):
        VOID = ('br', 'img', 'input', 'meta', 'link', 'hr')
        if t not in VOID:
            s.stack.append('aria-hidden' in dict(a) or dict(a).get('role') == 'img' or bool(s.stack and s.stack[-1]))
        if t in ('script', 'style'): s.skip += 1
        if t in ('h1', 'h2', 'h3', 'p', 'a', 'li'): s.cur = [t, '']
        if t == 'br' and s.cur: s.cur[1] += ' '
        if t in ('p', 'a', 'h1', 'h2', 'h3') and 'aria-hidden' in dict(a) and False: pass
    def handle_endtag(s, t):
        if t not in ('br', 'img', 'input', 'meta', 'link', 'hr') and s.stack: s.stack.pop()
        if t in ('script', 'style'): s.skip -= 1
        if s.cur and t == s.cur[0]:
            x = ' '.join(s.cur[1].split()).replace('↗', '').replace('←', '←').strip()
            if x: s.blocks.append(x)
            s.cur = None
    def handle_data(s, d):
        if s.skip: return
        if s.stack and s.stack[-1]:
            if d.strip(): s.deco.append(d.strip())
            return
        if s.cur: s.cur[1] += d
        if d.strip(): s.flat.append(d.strip())
def main_of(path):
    h = pathlib.Path(path).read_text(); i = h.index('<main'); j = h.index('</main>')
    c = C(); c.feed(h[i:j])
    flat = ' '.join(' '.join(c.flat).replace('↗', '').split())
    return flat, c.blocks
bad = 0
for n in ('palestra-eu', 'palestra-cinco-dimensoes'):
    fo, bo = main_of(P / 'qa/palestra/orig' / f'{n}.html'); fn, bn = main_of(P / 'dist' / f'{n}.html')
    # numerais (01, 02…) e rótulos novos aria-hidden não existem no flat do original? existem (<p>01</p>) -> comparar tokens
    to, tn = [w for w in fo.split() if not w.isdigit()], [w for w in fn.split() if not w.isdigit()]  # numerais 01… viram <span> decorativo
    so, sn = sorted(to), sorted(tn)
    falta = [w for w in set(to) if to.count(w) > tn.count(w)]
    sobra = [w for w in set(tn) if tn.count(w) > to.count(w)]
    print(f'{n}: {len(to)} palavras no original, {len(tn)} no molde; faltam {falta}; sobram {sobra}')
    bo_s, bn_s = {b for b in bo if not b.isdigit()}, {b for b in bn if not b.isdigit()}  # numerais viram <span> (as palavras já foram conferidas acima)
    print('   blocos só no original:', sorted(bo_s - bn_s)); print('   blocos só no molde:', sorted(bn_s - bo_s))
    bad += bool(falta or sobra or (bo_s - bn_s) or (bn_s - bo_s))
sys.exit(1 if bad else 0)
