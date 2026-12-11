#!/usr/bin/env python3
"""Extrai o texto aprovado das páginas ORIGINAIS de palestra (qa/palestra/orig/*.html) para qa/palestra/texto-palestra.json.
Só biblioteca padrão. Estrutura: hero, tese, temas (titulo + itens), continua (titulo + 2 blocos), cta. Quebras <br> viram '\\n'."""
import json, pathlib
from html.parser import HTMLParser
P = pathlib.Path(__file__).resolve().parent

class Col(HTMLParser):
    def __init__(s):
        super().__init__(); s.secs = []; s.cur = None; s.tag = None; s.buf = None; s.skip = 0; s.a = None
    def handle_starttag(s, t, a):
        a = dict(a)
        if t in ('script', 'style'): s.skip += 1
        if t == 'section': s.cur = []; s.secs.append(s.cur)
        if s.cur is None: return
        if t in ('h1', 'h2', 'h3', 'p'): s.tag = t; s.buf = ''
        if t == 'br' and s.buf is not None: s.buf += '\n'
        if t == 'a' and a.get('href', '').startswith('contato.html'): s.cur.append(('href', a['href']))
        if t == 'img': s.cur.append(('img', a.get('src', ''), a.get('alt', '')))
        if t == 'source': s.cur.append(('source', a.get('srcset', '')))
    def handle_endtag(s, t):
        if t in ('script', 'style'): s.skip -= 1
        if s.cur is not None and t == s.tag and s.buf is not None:
            txt = '\n'.join(' '.join(part.split()) for part in s.buf.split('\n')).strip()
            if txt: s.cur.append((t, txt))
            s.tag = None; s.buf = None
    def handle_data(s, d):
        if s.buf is not None and not s.skip: s.buf += d
    handle_entityref = None

def extrair(nome):
    c = Col(); c.feed((P / 'orig' / f'{nome}.html').read_text()); S = c.secs
    def tx(sec, t): return [x[1] for x in sec if x[0] == t]
    hero, tese, temas, cont, cta = S[0], S[1], S[2], S[3], S[4]
    h = tx(hero, 'p')
    itens = []; seq = [x for x in temas if x[0] in ('p', 'h2')]
    # primeiro h2 = título; depois grupos (p numeral, h2, p)
    titulo = seq[0][1]; rest = seq[1:]
    i = 0
    while i < len(rest):
        assert rest[i][0] == 'p' and rest[i][1].isdigit() and rest[i + 1][0] == 'h2' and rest[i + 2][0] == 'p', rest[i:i + 3]
        itens.append({'n': rest[i][1], 'h': rest[i + 1][1], 'p': rest[i + 2][1]}); i += 3
    imgs = [x for x in temas if x[0] == 'img']
    ch = tx(cont, 'h2'); cp = tx(cont, 'p')
    btn = [x[1] for x in cta if x[0] == 'p'][1]
    return {
        'slug': nome,
        'title': None,
        'hero': {'voltar': None, 'h1': tx(hero, 'h1')[0], 'p': h, 'href': [x[1] for x in hero if x[0] == 'href'][0],
                 'img_mobile': [x[1] for x in hero if x[0] == 'source'][0], 'img_alt': 'Veridiana Cavalheri'},
        'tese': {'h': tx(tese, 'h2')[0].split('\n'), 'p': tx(tese, 'p')[0]},
        'temas': {'h': titulo, 'itens': itens, 'img': {'src': imgs[0][1], 'alt': imgs[0][2]}},
        'continua': {'h': ch[0], 'blocos': [{'h': ch[1], 'p': cp[0]}, {'h': ch[2], 'p': cp[1]}]},
        'cta': {'h': tx(cta, 'h2')[0], 'p': tx(cta, 'p')[0], 'btn': btn, 'href': [x[1] for x in cta if x[0] == 'href'][0]},
    }

if __name__ == '__main__':
    out = {}
    for n in ('palestra-eu', 'palestra-cinco-dimensoes'):
        d = extrair(n)
        raw = (P / 'orig' / f'{n}.html').read_text()
        import re, html
        d['title'] = html.unescape(re.search(r'<title>(.*?)</title>', raw).group(1))
        d['hero']['voltar'] = '← Palestras com Veridiana'
        out[n] = d
    (P / 'texto-palestra.json').write_text(json.dumps(out, ensure_ascii=False, indent=1))
    print('ok', {k: (len(v['temas']['itens'])) for k, v in out.items()})
