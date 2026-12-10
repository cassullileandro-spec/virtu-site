#!/usr/bin/env python3
"""Monta dist/veridiana.html (molde SOBRE) a partir de qa/sobre/texto-sobre.json (texto 100% do site anterior).
Só biblioteca padrão. Uso: python3 qa/sobre/montar-sobre.py   (reaproveita cabeçalho, menu e rodapé do dist/veridiana.html atual)."""
import json, re, pathlib, html
P = pathlib.Path(__file__).resolve().parents[2]
T = json.loads((P / 'qa/sobre/texto-sobre.json').read_text())
old = (P / 'dist/veridiana.html').read_text()
e = html.escape
ARROW = '<span class="sb-arr" aria-hidden="true">↗</span>'

def lines(a, cls='sb-ln'):
    return ''.join(f'<span class="{cls}">{e(s, quote=False).replace(" —", chr(160) + "—")}</span>' + (' ' if i < len(a) - 1 else '') for i, s in enumerate(a))

def img(base, ext, w1, w2, h1, alt, cls='', extra=''):
    return (f'<img{(" class=%r" % cls).replace(chr(39), chr(34)) if cls else ""} src="assets/sobre/{base}-{w1}.{ext}" '
            f'srcset="assets/sobre/{base}-{w1}.{ext} {w1}w, assets/sobre/{base}-{w2}.{ext} {w2}w" sizes="{w1}px" width="{w1}" height="{h1}" alt="{e(alt)}" {extra}decoding="async">')

hero = f'''<section class="hero sb-hero" id="inicio" aria-labelledby="hero-title" style="--hero-tone:rgb(11,11,11)">
<!-- SLOT-FOTO hero: .sb-hero-media (camada z-index:-2) = foto/composição de fundo; trocar o <picture> inteiro (ou injetar camadas: fundo, tipografia atrás da pessoa, pessoa recortada, tipografia na frente). O texto (h1/p/botão) fica em .sb-hero-in, acima. Hero NÃO finalizado: aguarda composições do Design. -->
<picture class="sb-hero-media"><source media="(max-width: 1000px)" srcset="assets/mobile/veridiana-art-v2.jpg"><img class="sb-hero-img" src="assets/fotos/veridiana-hero.jpg" alt="Veridiana Cavalheri" width="3200" height="1314" fetchpriority="high"></picture>
<div class="sb-wrap sb-hero-in"><h1 id="hero-title">{lines(['Liderança, cultura e', 'comportamento humano', 'conectados às decisões', 'do negócio.'], 'sb-hl')}</h1>
<div class="sb-hero-side"><p>{e(T['hero']['p'], quote=False)}</p><a class="sb-btn sb-btn--red" href="palestras.html"><span>{e(T['hero']['btn'])}</span>{ARROW}</a></div></div>
</section>'''

tr = T['trajetoria']
traj = f'''<section class="sb-sec sb-traj" id="trajetoria" aria-labelledby="traj-title"><div class="sb-wrap"><div class="sb-row sb-row--traj">
<!-- SLOT-FOTO trajetória: figure.sb-traj-foto (lâmina vermelha + recorte). Trocar o <img> dentro de .sb-traj-clip. -->
<figure class="sb-traj-foto"><span class="sb-traj-slab" aria-hidden="true"></span><span class="sb-traj-clip"><img src="assets/sobre/trajetoria-580.webp" srcset="assets/sobre/trajetoria-580.webp 580w, assets/sobre/trajetoria-1160.webp 1160w" sizes="(max-width: 1000px) 90vw, 580px" width="580" height="773" alt="Veridiana Cavalheri e sua trajetória" loading="lazy" decoding="async"><span class="sb-traj-vig" aria-hidden="true"></span></span></figure>
<div class="sb-txt"><h2 id="traj-title">{lines(tr['h'])}</h2><p class="sb-lead" data-rv>{e(tr['p'][0], quote=False)}</p>{''.join(f'<p data-rv>{e(p, quote=False)}</p>' for p in tr['p'][1:])}</div></div></div></section>'''

fo = T['forma']
forma = f'''<section class="sb-sec sb-forma" id="forma" aria-labelledby="forma-title"><div class="sb-wrap"><div class="sb-row">
<h2 id="forma-title">{lines(fo['h'])}</h2>
<div class="sb-txt sb-txt--rule"><p class="sb-lead-serif" data-rv>{e(fo['p'][0], quote=False)}</p>{''.join(f'<p data-rv>{e(p, quote=False)}</p>' for p in fo['p'][1:])}</div></div></div></section>'''

cit = f'''<section class="sb-cit" aria-label="Citação"><span class="sb-cit-mark" aria-hidden="true">“</span><div class="sb-wrap"><blockquote><p>{e(' '.join(T['citacao']), quote=False)}</p></blockquote></div></section>'''

P5 = T['pilares']
tones = ['papel', 'vermelho', 'papel', 'cinza']
slides = [f'''<article class="ed-mv sb-abertura" data-tone="cinza"><span class="ed-n" aria-hidden="true"></span><h2 id="pilares-title">{lines(P5['h'])}</h2><p>{e(P5['p'], quote=False)}</p></article>''']
for it, tone in zip(P5['itens'], tones):
    slides.append(f'''<article class="ed-mv" data-tone="{tone}"><span class="ed-n">{it['n']}</span><div class="sb-tx"><h3>{lines(it['t'], 'sb-tl')}</h3><p>{e(it['p'], quote=False)}</p></div></article>''')
pilares = f'''<section class="ed-momentos sb-pilares" id="pilares" aria-labelledby="pilares-title"><div class="mom-stage"><div class="mom-list">{''.join(slides)}</div></div></section>'''

pa = T['palco']
items = ''.join(f'<li class="sb-it" data-rv><span class="sb-it-n" aria-hidden="true">{it["n"]}</span><h3>{lines(it["t"])}</h3><p>{e(it["p"], quote=False)}</p></li>' for it in pa['itens'])
palco = f'''<section class="sb-sec sb-palco" id="palco" aria-labelledby="palco-title"><div class="sb-wrap"><div class="sb-row">
<!-- SLOT-FOTO palco: .sb-palco-img (500×667, sticky) -->
<div class="sb-palco-left"><h2 id="palco-title">{e(pa['h'])}</h2>{img('palco', 'webp', 500, 1000, 667, 'Veridiana Cavalheri', 'sb-palco-img', 'loading="lazy" ')}</div>
<div class="sb-palco-list"><ol class="sb-its">{items}</ol><a class="sb-btn sb-btn--line" href="empresas.html"><span>{e(pa['btn'])}</span>{ARROW}</a></div></div></div></section>'''

es = T['estudo']
estudo = f'''<section class="sb-sec sb-est" id="estudo" aria-labelledby="estudo-title"><div class="sb-wrap"><div class="sb-row">
<div class="sb-txt"><h2 id="estudo-title">{lines(es['h'])}</h2><p data-rv>{e(es['p1'], quote=False)}</p>
<div class="sb-anos" aria-hidden="true"><b>2012</b><i class="sb-anos-linha"></i><b>2020</b></div>
<p data-rv>{e(es['p2'], quote=False)}</p><p data-rv>{e(es['p3'], quote=False)}</p></div>
<!-- SLOT-FOTO estudo: .sb-est-img (540 de largura) -->
{img('estudo', 'webp', 540, 1080, 675, 'Veridiana Cavalheri e sua trajetória', 'sb-est-img', 'loading="lazy" ')}</div></div></section>'''

an = T['antifraca']
anti = f'''<section class="sb-sec sb-anti" id="antifraca" aria-labelledby="anti-title"><div class="sb-wrap"><div class="sb-row sb-row--anti">
<!-- SLOT-FOTO livro: figure.sb-livro (mix-blend lighten sobre preto) -->
<figure class="sb-livro"><img src="assets/fotos/livro-antifraca.jpg" width="1024" height="1536" alt="Livro Antifraca, de Veridiana Cavalheri" loading="lazy" decoding="async"></figure>
<div class="sb-txt"><h2 id="anti-title">{lines(an['h'])}</h2><p class="sb-lead" data-rv>{e(an['p'][0], quote=False)}</p><p data-rv>{e(an['p'][1], quote=False)}</p><p data-rv>{e(an['p'][2], quote=False)}</p>
<hr class="sb-hr"><h3 data-rv>{e(an['h2'])}</h3><p data-rv>{e(an['p2'], quote=False)}</p><a class="sb-btn sb-btn--light" href="palestra-eu.html"><span>{e(an['btn'])}</span>{ARROW}</a></div></div></div></section>'''

cx = T['contextos']
logos = [('Sicoob', '68d2ade2-fd98-4e76-acf5-0923fda5b12d'), ('Sicredi', '6fb2ddce-2e5a-45d5-8d5d-a8b55a04ae28'), ('Fiagril', 'e3d0e715-94ed-439f-88e3-375312a58eb5'),
         ('Bom Futuro', '33b689f8-229a-4bea-90d1-8be901ee3767'), ('Copacol', 'abb9c283-aa1d-4989-9e60-9b5901df7f14'), ('C.Vale', 'adc59aa0-4343-4b80-bd87-31ce9ac713cd'),
         ('Votorantim', '9320b5c8-54e4-43b8-962a-7ffd4428bc5b'), ('Grupo Felice', '0f38735f-3e78-4646-bbbf-4eab93968b76'), ('Grupo Mult', '49af2677-c5bd-445e-bfb0-14b36b58467b')]
logos_html = ''.join(f'<li><span role="img" aria-label="{n}" style="--logo:url(assets/figma/{f}.png)"></span></li>' for n, f in logos)
ctx = f'''<section class="sb-sec sb-ctx" id="contextos" aria-labelledby="ctx-title"><div class="sb-wrap"><div class="sb-row">
<h2 id="ctx-title">{lines(cx['h'])}</h2><div class="sb-txt"><p class="sb-lead-ink" data-rv>{e(cx['p'][0], quote=False)}</p><p data-rv>{e(cx['p'][1], quote=False)}</p></div></div>
<!-- PENDENTE-AUTORIZACAO-LOGOS: os logos abaixo (Sicoob, Sicredi, Fiagril, Bom Futuro, Copacol, C.Vale, Votorantim, Grupo Felice, Grupo Mult) já estavam na página anterior. Urbano Alimentos e ZMP Consultoria entram só como NOME até haver arquivo vetorial e autorização de uso de marca (o logo da Urbano tem 97x44 px e não aguenta tela retina; o da ZMP é SVG). Ao autorizar, trocar o nome pelo logo em .sb-nomes. -->
<ul class="sb-logos" aria-label="Organizações com as quais Veridiana já trabalhou">{logos_html}</ul>
<ul class="sb-nomes"><li>{e(cx['nomes'][0])}</li><li>{e(cx['nomes'][1])}</li></ul></div></section>'''

ct = T['contato']
contato = f'''<section class="sb-sec sb-ctt" id="contato" aria-labelledby="ctt-title"><div class="sb-wrap"><h2 id="ctt-title">{lines(ct['h'])}</h2><div class="sb-ctt-below"><span aria-hidden="true"></span><div class="sb-ctt-r"><p data-rv>{e(ct['p'], quote=False)}</p>
<!-- PENDENTE-WHATSAPP-OFICIAL: o botão leva ao formulário de contato; o número oficial do WhatsApp entra na página de contato (condição antes de ir ao ar), não aqui. -->
<a class="sb-btn sb-btn--paper" href="contato.html"><span>{e(ct['btn'])}</span>{ARROW}</a></div></div></div></section>'''

main = f'<main id="conteudo" data-molde="sobre">\n' + '\n'.join([hero, traj, forma, cit, pilares, palco, estudo, anti, ctx, contato]) + '\n</main>'

# --- reaproveita o resto do documento atual ---
doc = old
doc = re.sub(r'<main id="conteudo">.*?</main>', lambda m: main, doc, flags=re.S) if '<main id="conteudo">' in doc else re.sub(r'<main id="conteudo"[^>]*>.*?</main>', lambda m: main, doc, flags=re.S)
doc = re.sub(r'<div id="pagina">\s*</div>', '', doc)
doc = doc.replace('<body class="internal page-veridiana">', '<body class="internal page-veridiana sobre-page">')
# rodapé: igual ao da home v3f (sem logo; com o nome gigante)
doc = re.sub(r'<div class="footer-v2-brand"><a aria-label="Virtù — início" href="index.html"><img[^>]*/?></a>', '<div class="footer-v2-brand">', doc)
if 'footer-v2-name' not in doc:
    doc = doc.replace('</footer>', '<a aria-label="Virtù — início" class="footer-v2-name" href="index.html"><span aria-hidden="true" class="fn-word">Virtù</span></a></footer>')
# head
doc = re.sub(r'<link as="image" fetchpriority="high" href="assets/curadoria-heroes-veridiana.jpg" rel="preload"/>', '<link as="image" fetchpriority="high" href="assets/fotos/veridiana-hero.jpg" media="(min-width: 1001px)" rel="preload"/>', doc)
if 'sobre.css' not in doc:
    doc = doc.replace('</head>', '<link href="sobre.css?v=20261210-1" rel="stylesheet"/><script defer="" src="sobre-pilares.js?v=20261210-1"></script></head>')
doc = re.sub(r'<script defer="" src="pages\.js[^"]*"></script>', '', doc)  # só serve a formulários e ao hero antigo; esta página não tem
(P / 'dist/veridiana.html').write_text(doc)
print('ok', len(doc))
