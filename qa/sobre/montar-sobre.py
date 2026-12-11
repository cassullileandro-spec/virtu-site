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


def fig(i, w, cls, alt, sizes='(max-width: 1000px) 560px, 720px', lazy=True, extra=''):
    """recorte do Design: 800 px (tela 1x) e arquivo completo (2x), alfa; w = largura do arquivo completo"""
    return (f'<img class="vx-figura {cls}" src="assets/sobre/vx-{i}-full.webp" srcset="assets/sobre/vx-{i}-800.webp 800w, assets/sobre/vx-{i}-full.webp {w}w" '
            f'sizes="{sizes}" width="{w}" height="2400" alt="{alt}" {"loading=\"lazy\" " if lazy else "fetchpriority=\"high\" "}decoding="async"{extra}>')

def img(base, ext, w1, w2, h1, alt, cls='', extra=''):
    return (f'<img{(" class=%r" % cls).replace(chr(39), chr(34)) if cls else ""} src="assets/sobre/{base}-{w1}.{ext}" '
            f'srcset="assets/sobre/{base}-{w1}.{ext} {w1}w, assets/sobre/{base}-{w2}.{ext} {w2}w" sizes="{w1}px" width="{w1}" height="{h1}" alt="{e(alt)}" {extra}decoding="async">')

hero = f'''<section class="hero sb-hero sb-hero--comp" id="inicio" aria-labelledby="hero-title" style="--hero-tone:rgb(11,11,11)">
<!-- SLOT-FOTO hero = COMPOSIÇÃO A do Design (Shared/prints-virtu-lote1/direcao/sobre-composicoes). Camadas de baixo para cima, todas dentro de .vx-cena: fundo (plateia 1176, P&B + grade vermelha), vinheta, palavra gigante "Liderança" (atrás da figura), névoa, figura recortada 522 (cor natural; rosto = mesmos pixels do original, só máscara no alfa), assinatura vertical, grão. Para trocar a foto/figura: mudar --vx-foto em .sb-hero-cena e o src de .sb-figura. O texto (h1/p/botão) fica em .sb-hero-in, acima de tudo. -->
<div class="sb-hero-media"><div class="vx-cena sb-hero-cena">
<div class="vx-camada vx-foto-fundo" aria-hidden="true"></div><div class="vx-camada vx-grade" aria-hidden="true"></div><div class="vx-camada vx-realce" aria-hidden="true"></div><div class="vx-camada sb-vinheta" aria-hidden="true"></div>
<div class="vx-palavra sb-palavra" aria-hidden="true">Liderança</div>
<div class="vx-camada vx-neblina sb-neblina" aria-hidden="true"></div>
{fig(522, 1600, 'sb-figura', 'Veridiana Cavalheri', lazy=False)}
<div class="vx-assinatura vx-v sb-assinatura" aria-hidden="true">Veridiana Cavalheri</div>
<div class="vx-camada vx-grao" aria-hidden="true"></div>
</div></div>
<div class="sb-wrap sb-hero-in"><h1 id="hero-title">{e(T['hero']['h1'], quote=False)}</h1>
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

qt = e(' '.join(T['citacao']), quote=False)
assert 'Pessoas de valor' in qt and 'um mundo virtuoso e próspero.' in qt
qt = qt.replace('Pessoas de valor', '<b>Pessoas de valor</b>', 1)
# v3 do Design: a tarja papel é uma linha só, com o fecho de aspas dentro; quebras antes de "empresas de valor criam" (só desktop) e antes da tarja (todas as telas). O texto não muda (as quebras ficam ao lado dos espaços).
qt = qt.replace('valor; empresas', 'valor;<br class="sb-br-dk"> empresas', 1).replace(' criam um mundo virtuoso e próspero.”', ' criam <br><mark>um mundo virtuoso e próspero.”</mark>', 1)
assert '<mark>um mundo virtuoso e próspero.”</mark>' in qt
cit = f'''<section class="sb-cit sb-cit--comp" aria-label="Citação">
<!-- SLOT-FOTO citação = COMPOSIÇÃO F do Design: grafite com luz vermelha, figura recortada 584, nome grande NA FRENTE do corpo (z 5 > figura z 3), linha de apoio em coral, citação com destaques (coral e tarja papel). Trocar a figura: src de .sb-f-fig. Texto só do site (citação, cargo e nome já existem). -->
<div class="vx-cena sb-f-cena"><div class="vx-camada sb-f-fundo" aria-hidden="true"></div><div class="vx-camada sb-f-luz" aria-hidden="true"></div>
{fig(584, 1600, 'sb-f-fig', 'Veridiana Cavalheri')}
<span class="sb-f-aspas" aria-hidden="true">“</span>
<p class="sb-f-nome" aria-hidden="true">Veridiana<br>Cavalheri</p>
<p class="sb-f-cargo">Palestrante, mentora, consultora e fundadora da Virtù</p>
<span class="sb-f-fio" aria-hidden="true"></span>
<blockquote class="sb-f-quote"><p>{qt}</p></blockquote>
<div class="vx-camada vx-grao" aria-hidden="true"></div></div></section>'''

P5 = T['pilares']
tones = ['papel', 'vermelho', 'papel', 'cinza']
slides = [f'''<article class="ed-mv sb-abertura" data-tone="cinza"><span class="ed-n" aria-hidden="true"></span><h2 id="pilares-title">{lines(P5['h'])}</h2><p>{e(P5['p'], quote=False)}</p></article>''']
for it, tone in zip(P5['itens'], tones):
    slides.append(f'''<article class="ed-mv" data-tone="{tone}"><span class="ed-n">{it['n']}</span><div class="sb-tx"><h3>{lines(it['t'], 'sb-tl')}</h3><p>{e(it['p'], quote=False)}</p></div></article>''')
pilares = f'''<section class="ed-momentos sb-pilares" id="pilares" aria-labelledby="pilares-title"><div class="mom-stage"><div class="mom-list">{''.join(slides)}</div></div></section>'''

pa = T['palco']
items = ''.join(f'<li class="sb-it" data-rv><span class="sb-it-n" aria-hidden="true">{it["n"]}</span><h3>{lines(it["t"])}</h3><p>{e(it["p"], quote=False)}</p></li>' for it in pa['itens'])
palco = f'''<section class="sb-palco sb-palco--comp" id="palco" aria-labelledby="palco-title">
<!-- CENA DO PALCO (composição B do Design). Camadas, de trás para a frente: 0 SLOT-CENA-FUNDO (grafite + luz vermelha + arco com plateia 1175) < 2 SLOT-PALAVRA (gigante "Palco", no PÉ da cena) < 3 SLOT-POSES (3 figuras recortadas com alfa: 551, 538, 512 espelhada) < 4 névoa < 6 vidro com o H2 < 9 grão.
     Quando o Design entregar a CENA ÚNICA: trocar o conteúdo de .sb-b-fundo por uma <img> da cena completa de fundo (sem as poses) e o de .sb-b-poses por UMA <img> com alfa (poses juntas); a palavra continua entre as duas. -->
<div class="vx-cena sb-b-cena">
<!-- SLOT-CENA-FUNDO -->
<div class="vx-camada sb-b-fundo" aria-hidden="true"><div class="vx-camada sb-b-luz"></div>
<div class="vx-arco sb-b-arco"><div class="vx-camada vx-foto-fundo"></div><div class="vx-camada vx-grade"></div><div class="vx-camada vx-realce"></div></div></div>
<!-- SLOT-PALAVRA: atrás das poses, à frente da plateia -->
<div class="vx-palavra sb-b-palavra" aria-hidden="true">palco</div>
<!-- SLOT-POSES: trocar figuras = src de .sb-b-f1/.sb-b-f2/.sb-b-f3 (ou uma única <img> com alfa) -->
<div class="vx-camada sb-b-poses">
{fig(551, 1600, 'sb-b-f1', 'Veridiana Cavalheri palestrando', '(max-width: 1000px) 330px, 470px')}{fig(538, 1600, 'sb-b-f2', 'Veridiana Cavalheri palestrando', '(max-width: 1000px) 560px, 560px')}{fig(512, 1600, 'sb-b-f3', 'Veridiana Cavalheri palestrando', '(max-width: 1000px) 350px, 500px', extra=' ')}</div>
<div class="vx-camada vx-neblina sb-b-neblina" aria-hidden="true"></div>
<div class="vx-vidro sb-b-vidro"><h2 id="palco-title">{e(pa['h'])}</h2></div>
<div class="vx-assinatura sb-b-assin" aria-hidden="true">Veridiana Cavalheri</div>
<div class="vx-camada vx-grao" aria-hidden="true"></div></div>
<div class="sb-wrap sb-palco-lista"><ol class="sb-its sb-its--grid">{items}</ol><a class="sb-btn sb-btn--line" href="empresas.html"><span>{e(pa['btn'])}</span>{ARROW}</a></div></section>'''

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
import math
NAT = {'Sicoob': (320, 71), 'Sicredi': (320, 80), 'Fiagril': (320, 47), 'Bom Futuro': (278, 88), 'Copacol': (320, 85), 'C.Vale': (206, 88), 'Votorantim': (320, 33), 'Grupo Felice': (124, 88), 'Grupo Mult': (241, 88)}
def logo_li(n, f):
    # mesmo "peso óptico": área ~5800 px² por logo, largura máx. 190 e altura máx. 56 (sem passar de ~1,4x o tamanho nativo, para não borrar)
    w0, h0 = NAT[n]; ar = w0 / h0
    w = min(math.sqrt(5800 * ar), 190); h = w / ar
    cap = 76 if n == 'Grupo Felice' else 56  # Felice: arte pequena dentro do arquivo (traço fino e texto minúsculo), precisa de mais altura para ter o mesmo peso óptico
    if n == 'Grupo Felice': h = cap; w = h * ar
    elif h > cap: h = cap; w = h * ar
    return f'<li><span role="img" aria-label="{n}" style="--logo:url(assets/figma/{f}.png);--lw:{w:.0f}px;--lh:{h:.0f}px"></span></li>'
logos_html = ''.join(logo_li(n, f) for n, f in logos)
ctx = f'''<section class="sb-sec sb-ctx" id="contextos" aria-labelledby="ctx-title"><div class="sb-wrap"><div class="sb-row">
<h2 id="ctx-title">{lines(cx['h'])}</h2><div class="sb-txt"><p class="sb-lead-ink" data-rv>{e(cx['p'][0], quote=False)}</p><p data-rv>{e(cx['p'][1], quote=False)}</p></div></div>
<!-- PENDENTE-AUTORIZACAO-LOGOS: os logos abaixo (Sicoob, Sicredi, Fiagril, Bom Futuro, Copacol, C.Vale, Votorantim, Grupo Felice, Grupo Mult) já estavam na página anterior. Urbano Alimentos e ZMP Consultoria entram só como NOME até haver arquivo vetorial e autorização de uso de marca (o logo da Urbano tem 97x44 px e não aguenta tela retina; o da ZMP é SVG). Ao autorizar, trocar o nome pelo logo em .sb-nomes. -->
<ul class="sb-logos" aria-label="Organizações com as quais Veridiana já trabalhou">{logos_html}</ul>
<ul class="sb-nomes"><li>{e(cx['nomes'][0])}</li><li>{e(cx['nomes'][1])}</li></ul></div></section>'''

ct = T['contato']
contato = f'''<section class="sb-sec sb-ctt sb-ctt--comp" id="contato" aria-labelledby="ctt-title">
<!-- SLOT-FOTO convite = COMPOSIÇÃO D do Design: vermelho sólido + luz, palavra gigante "conversa" (do H2; capitalizada por CSS) atrás da figura 258, névoa rosa, grão. Trocar a figura: src de .sb-ctt-fig. -->
<div class="vx-cena sb-ctt-cena"><div class="vx-camada sb-ctt-luz" aria-hidden="true"></div>
<div class="vx-palavra sb-ctt-palavra" aria-hidden="true">conversa</div>
{fig(258, 1802, 'sb-ctt-fig', 'Veridiana Cavalheri')}
<div class="vx-camada vx-neblina sb-ctt-neb" aria-hidden="true"></div><div class="vx-camada vx-grao" aria-hidden="true"></div></div>
<div class="sb-wrap sb-ctt-txt"><h2 id="ctt-title">{lines(ct['h'])}</h2><p data-rv>{e(ct['p'], quote=False)}</p>
<!-- PENDENTE-WHATSAPP-OFICIAL: o botão leva ao formulário de contato; o número oficial do WhatsApp entra na página de contato (condição antes de ir ao ar), não aqui. -->
<a class="sb-btn sb-btn--paper" href="contato.html"><span>{e(ct['btn'])}</span>{ARROW}</a></div></section>'''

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
doc = re.sub(r'<link as="image"[^>]*(?:curadoria-heroes-veridiana|veridiana-hero|assets/sobre/vx-)[^>]*rel="preload"/>', '', doc)
doc = doc.replace('</head>', '<link as="image" fetchpriority="high" href="assets/sobre/vx-522-800.webp" imagesrcset="assets/sobre/vx-522-800.webp 800w, assets/sobre/vx-522-full.webp 1600w" imagesizes="(max-width: 1000px) 560px, 720px" rel="preload"/><link as="image" href="assets/sobre/vx-fundo-1176-2400.webp" media="(min-width: 1001px)" rel="preload"/><link as="image" href="assets/sobre/vx-fundo-1176-1200.webp" media="(max-width: 1000px)" rel="preload"/></head>', 1)
doc = re.sub(r'<link href="virtu-composicao\.css[^>]*/>', '', doc)
doc = re.sub(r'<link href="sobre(?:-comp)?\.css[^>]*/>', '', doc)
doc = re.sub(r'<script defer="" src="sobre-pilares\.js[^>]*></script>', '', doc)
doc = doc.replace('</head>', '<link href="virtu-composicao.css?v=20261210-2" rel="stylesheet"/><link href="sobre.css?v=20261210-2" rel="stylesheet"/><link href="sobre-comp.css?v=20261211-3" rel="stylesheet"/><script defer="" src="sobre-pilares.js?v=20261210-2"></script></head>')
doc = re.sub(r'<script defer="" src="pages\.js[^"]*"></script>', '', doc)  # só serve a formulários e ao hero antigo; esta página não tem
(P / 'dist/veridiana.html').write_text(doc)
print('ok', len(doc))
