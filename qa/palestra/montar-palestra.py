#!/usr/bin/env python3
"""Monta dist/palestra-eu.html e dist/palestra-cinco-dimensoes.html (molde PALESTRA) a partir de qa/palestra/texto-palestra.json
(texto 100 % do original; gerado por extrair-texto.py de qa/palestra/orig/*.html). Só biblioteca padrão.
Uso: python3 qa/palestra/montar-palestra.py   (reaproveita cabeçalho, menu e rodapé do original em qa/palestra/orig/)."""
import json, re, pathlib, html
P = pathlib.Path(__file__).resolve().parents[2]
T = json.loads((P / 'qa/palestra/texto-palestra.json').read_text())
e = html.escape
ARROW = '<span class="sb-arr" aria-hidden="true">↗</span>'
V = '20261210-12'
# EU-2 (convite da EU): versão REFEITA do Design = foto original inteira dentro do arco, sem recorte (o recorte anterior foi descartado). False = volta ao convite sem figura.
EU_CONVITE_R2 = True

# slot de foto por página (hero provisório = capa atual; o Design entrega a composição em Shared/prints-virtu-lote1/direcao/palestras/)
PAG = {
  'palestra-eu': {'tema': 'eu', 'capa': 'assets/palestra/eu-600.webp', 'midia': 'livro'},
  'palestra-cinco-dimensoes': {'tema': 'cinco', 'capa': 'assets/palestra/cinco-600.webp', 'midia': 'foto'},
}
def figura(nome, cls, alt, w1, w2, sizes, extra=''):
    return (f'<img class="vx-figura {cls}" src="assets/palestra/{nome}-{w1}.webp" srcset="assets/palestra/{nome}-{w1}.webp {w1}w, assets/palestra/{nome}-full.webp {w2}w" sizes="{sizes}" '
            f'width="{w2}" alt="{alt}" decoding="async"{extra}>')

def lines(a):
    return ''.join(f'<span class="sb-ln">{e(s, quote=False)}</span>' + (' ' if i < len(a) - 1 else '') for i, s in enumerate(a))

def montar(slug):
    t = T[slug]; cfg = PAG[slug]; h = t['hero']; ts = t['tese']; tm = t['temas']; co = t['continua']; ct = t['cta']
    capa = cfg['capa']
    LEAD = e(h['p'][0], quote=False); P2 = e(h['p'][1], quote=False)
    BTN = f'<a class="sb-btn sb-btn--red" href="{h["href"]}"><span>{e(ct["btn"])}</span>{ARROW}</a>'
    VOLTAR = f'<a class="pl-voltar" href="palestras.html">{e(h["voltar"])}</a>'
    if cfg['tema'] == 'eu':
        h1 = '<h1 id="hero-title"><span class="pl-sr">EU — </span>A força inabalável de ser</h1>'
        assert h['h1'] == 'EU — A força inabalável de ser'
        hero = f'''<section class="hero pl-hero pl-hero--eu" id="inicio" aria-labelledby="hero-title" style="--hero-tone:rgb(27,26,25)">
<!-- SLOT-HERO = COMPOSIÇÃO "EU" do Design (Shared/prints-virtu-lote1/direcao/palestras/DIRECAO.md §3). Camadas (z): 0 fundo grafite + foco de luz vermelho (CSS) · 1 palavra "EU" gigante (aria-hidden; o h1 leva "EU — " só para leitor de tela) · 2 faixa de plateia desfocada (arquivo já desfocado + blur CSS; NUNCA usar o original: rostos nítidos) · 3 retrato JEF02120 (recorte, rosto = mesmos pixels) · 4 livro Antifraca (recorte, 5°) · 7 texto · 9 grão. Trocar figuras: src de .pl-eu-fig / .pl-eu-livro (bash qa/palestra/copiar-palestras.sh quando o Design trocar os arquivos). -->
<div class="vx-cena pl-cena" role="img" aria-label="{e(h['img_alt'])}"><div class="pl-scn"><div class="vx-camada pl-eu-fundo"></div><div class="vx-camada pl-eu-foco"></div></div>
<div class="vx-palavra pl-eu-palavra">EU</div>
<div class="pl-plateia"><div class="pl-plateia-ph"></div><div class="pl-plateia-tint"></div><div class="pl-plateia-v"></div></div>
<div class="pl-scn">{figura('eu', 'pl-eu-fig', '', 600, 1008, '(max-width: 1000px) 260px, 500px')}{figura('livro', 'pl-eu-livro', '', 400, 625, '(max-width: 1000px) 150px, 240px')}</div>
<div class="vx-camada vx-grao"></div></div>
<div class="sb-wrap pl-hero-in">{VOLTAR}<p class="pl-eyebrow">{LEAD}</p>{h1}<p class="pl-p2">{P2}</p>{BTN}</div>
</section>'''
    else:
        h1 = '<h1 id="hero-title"><span class="sb-ln">As cinco dimensões</span> <span class="sb-ln">da liderança</span></h1>'
        assert h['h1'] == 'As cinco dimensões da liderança'
        paineis = ''.join(f'<div class="pl-painel" style="--i:{k}"><span class="pl-pil">{e(it["n"])}</span><h3>{e(it["h"], quote=False)}</h3><p>{e(it["p"], quote=False)}</p></div>' for k, it in enumerate(tm['itens']))
        hero = f'''<section class="hero pl-hero pl-hero--cinco" id="inicio" aria-labelledby="hero-title" style="--hero-tone:rgb(27,26,25)">
<!-- SLOT-HERO = COMPOSIÇÃO "Cinco dimensões" do Design (direcao/palestras/DIRECAO.md §4). Camadas (z): 0 fundo grafite + luz coral (CSS) · 1 "5" gigante discreto · 3 retrato JEF01965 (recorte, rosto = mesmos pixels) · 6 cinco painéis de vidro escalonados (os 5 títulos/frases da lista abaixo; aria-hidden aqui para o leitor de tela ler a lista só uma vez) · 7 texto · 9 grão. Trocar a figura: src de .pl-cinco-fig. -->
<div class="vx-cena pl-cena" role="img" aria-label="{e(h['img_alt'])}"><div class="pl-scn"><div class="vx-camada pl-cinco-fundo"></div><div class="vx-camada pl-cinco-luz"></div><div class="vx-palavra pl-cinco-5">5</div>{figura('cinco', 'pl-cinco-fig', '', 600, 1125, '(max-width: 1000px) 300px, 500px')}</div>
<div class="vx-camada vx-grao"></div></div>
<div class="sb-wrap pl-hero-in">{VOLTAR}{h1}<p class="pl-lead2">{LEAD}</p><p class="pl-p2">{P2}</p>{BTN}</div>
<div class="pl-paineis" aria-hidden="true">{paineis}</div>
</section>'''

    ci2 = ''
    if cfg['tema'] == 'cinco':
        ci2 = ('\n<!-- SLOT-TESE (Cinco, rodada 2): faixa vermelha + fio grafite + busto recortado (decorativo). -->\n'
               '<div class="pl2-ci2" aria-hidden="true"><div class="pl2-cena"><div class="pl2-f pl2-ci2-verm"></div><div class="pl2-f pl2-ci2-fio"></div>'
               '<img class="pl2-fig pl2-ci2-fig" src="assets/palestra/cinco-cultura-600.webp" srcset="assets/palestra/cinco-cultura-600.webp 600w, assets/palestra/cinco-cultura-full.webp 814w" sizes="180px" width="814" height="2000" alt="" loading="lazy" decoding="async"></div></div>')
    tese = f'''<section class="sb-sec pl-tese pl-tese--{cfg['tema']}" id="proposta" aria-labelledby="tese-title"><div class="sb-wrap"><div class="sb-row">
<h2 id="tese-title">{lines(ts['h'])}</h2>
<div class="sb-txt sb-txt--rule"><p class="pl-tese-p" data-rv>{e(ts['p'], quote=False)}</p></div></div></div>{ci2}</section>'''

    its = ''.join(f'<li class="pl-it" data-rv-it><span class="pl-it-n" aria-hidden="true">{e(i["n"])}</span><div class="pl-it-tx"><h3>{e(i["h"], quote=False)}</h3><p>{e(i["p"], quote=False)}</p></div></li>' for i in tm['itens'])
    # SLOTS TROCÁVEIS (rodada 2 do Design: direcao/palestras/rodada2/DIRECAO-RODADA2.md). Cada composição é um bloco .pl2-* com camadas absolutas;
    # trocar a foto = trocar o arquivo em dist/assets/palestra/ (nomes em qa/palestra/copiar-palestras.sh) ou o background-image da camada .pl2-foto.
    def foto(cls, url, extra=''):
        return f'<div class="pl2-foto {cls}" style="background-image:url({url})"{extra}></div>'
    if cfg['midia'] == 'livro':
        midia = (f'<!-- SLOT-TEMAS (EU, rodada 2): arco com plateia desfocada + livro recortado (z0 fio, z1 arco/foto, z2 sombra, z3 livro). -->\n'
                 f'<div class="pl-midia pl2-box pl2-eu1" role="img" aria-label="{e(tm["img"]["alt"])}"><div class="pl2-cena">'
                 f'<div class="pl2-arco-fio"></div><div class="pl2-arco-foto">{foto("pl2-foto--eu1", "assets/palestra/plateia-borrada-1600.webp")}<div class="pl2-tint"></div><div class="pl2-brilho"></div><div class="pl2-deg"></div></div>'
                 f'<div class="pl2-sombra"></div><img class="pl2-livro" src="assets/palestra/livro-400.webp" srcset="assets/palestra/livro-400.webp 400w, assets/palestra/livro-full.webp 625w" sizes="210px" width="625" height="1057" alt="" loading="lazy" decoding="async"></div></div>')
    else:
        midia = (f'<!-- SLOT-TEMAS (Cinco, rodada 2): 3 faixas diagonais (plateia de costas | vermelho | salão) + figura cruzando (z0 faixas, z3 figura). -->\n'
                 f'<div class="pl-midia pl2-box pl2-ci1" role="img" aria-label="{e(tm["img"]["alt"])}"><div class="pl2-cena">'
                 f'<div class="pl2-f pl2-f1">{foto("pl2-foto--costas", "assets/palestra/plateia-costas-borrado-1200.webp")}<div class="pl2-tint"></div><div class="pl2-deg"></div></div>'
                 f'<div class="pl2-f pl2-f2"></div>'
                 f'<div class="pl2-f pl2-f3">{foto("pl2-foto--salao", "assets/palestra/salao-luzes-borrado-1200.webp")}<div class="pl2-tint"></div><div class="pl2-deg"></div></div>'
                 f'<img class="pl2-fig pl2-ci1-fig" src="assets/palestra/cinco-faixas-600.webp" srcset="assets/palestra/cinco-faixas-600.webp 600w, assets/palestra/cinco-faixas-full.webp 805w" sizes="270px" width="805" height="1453" alt="" loading="lazy" decoding="async"></div></div>')
    temas = f'''<section class="sb-sec pl-temas pl-temas--{cfg['tema']}" id="temas" aria-labelledby="temas-title"><div class="sb-wrap"><div class="pl-temas-grid">
<div class="pl-temas-cab"><h2 id="temas-title">{e(tm['h'], quote=False)}</h2>
{midia}</div>
<ol class="pl-its pl-its--{len(tm['itens'])}">{its}</ol></div></div></section>'''

    ARCOS = '''<svg class="pl2-eu3" viewBox="0 0 300 305" aria-hidden="true" focusable="false"><path class="a1" d="M0 270V150A150 150 0 0 1 300 150V270"/><path class="a2" d="M36 270V179A114 114 0 0 1 264 179V270"/><path class="a3" d="M72 270V208A78 78 0 0 1 228 208V270Z"/><circle class="pt" cx="150" cy="270" r="35"/></svg>''' if cfg['tema'] == 'eu' else ''
    blocos = ''.join(f'<div class="pl-bl" data-rv><h3>{e(b["h"], quote=False)}</h3><p>{e(b["p"], quote=False)}</p></div>' for b in co['blocos'])
    cont = f'''<section class="sb-sec pl-cont" id="continua" aria-labelledby="cont-title"><div class="sb-wrap"><div class="sb-row">
<div class="pl-cont-cab"><h2 id="cont-title">{e(co['h'], quote=False)}</h2>{ARCOS}</div>
<div class="pl-blocos">{blocos}</div></div></div></section>'''


    if cfg['tema'] == 'eu' and not EU_CONVITE_R2:
        cta_fig = '<!-- SLOT-CTA (EU): sem figura (EU_CONVITE_R2 = False em qa/palestra/montar-palestra.py) -->'
    elif cfg['tema'] == 'eu':
        cta_fig = ('<!-- SLOT-CTA (EU, rodada 2 refeita): foto ORIGINAL inteira dentro do arco papel (sem recorte). Trocar a foto = trocar assets/palestra/eu-convite-foto.webp (ajustar background-size/position em palestra.css, .pl2-eu2-foto). Desktop: metade direita; ≤1000 px: abaixo do botão. -->\n'
                   '<div class="pl2-cta-fig pl2-eu2" aria-hidden="true"><div class="pl2-cena"><div class="pl2-eu2-luz"></div><div class="pl2-eu2-fio"></div>'
                   '<div class="pl2-eu2-foto" style="background-image:url(assets/palestra/eu-convite-foto.webp)"></div></div></div>')
    else:
        cta_fig = ('<!-- SLOT-CTA (Cinco, rodada 2): faixa de salão + fio rosa + figura de corpo inteiro. Desktop: metade direita; ≤1000 px: abaixo do botão. -->\n'
                   '<div class="pl2-cta-fig pl2-ci3" aria-hidden="true"><div class="pl2-cena"><div class="pl2-f pl2-ci3-faixa">'+foto("pl2-foto--salao", "assets/palestra/salao-luzes-borrado-1200.webp")+'<div class="pl2-tint"></div><div class="pl2-deg"></div></div><div class="pl2-f pl2-ci3-fio"></div>'
                   '<img class="pl2-fig pl2-ci3-fig" src="assets/palestra/cinco-convite-600.webp" srcset="assets/palestra/cinco-convite-600.webp 600w, assets/palestra/cinco-convite-full.webp 677w" sizes="240px" width="677" height="1804" alt="" loading="lazy" decoding="async"></div></div>')
    cta = f'''<section class="sb-sec pl-cta" id="contato" aria-labelledby="cta-title">
<!-- SLOT-CTA (PALESTRA): fundo vermelho com luz; o Design pode entregar uma figura recortada/palavra gigante no estilo do convite D do Sobre. Colocar dentro de .pl-cta-cena (aria-hidden), à direita do texto. -->
<div class="vx-cena pl-cta-cena" aria-hidden="true"><div class="vx-camada pl-cta-luz"></div><div class="vx-camada vx-grao"></div></div>
<div class="sb-wrap pl-cta-txt"><h2 id="cta-title">{e(ct['h'], quote=False)}</h2><p data-rv>{e(ct['p'], quote=False)}</p>
<a class="sb-btn sb-btn--paper" href="{ct['href']}"><span>{e(ct['btn'])}</span>{ARROW}</a></div>
{cta_fig}</section>'''

    main = '<main id="conteudo" data-molde="palestra">\n' + '\n'.join([hero, tese, temas, cont, cta]) + '\n</main>'

    doc = (P / 'qa/palestra/orig' / f'{slug}.html').read_text()
    doc = re.sub(r'<main id="conteudo">.*?</main>', lambda m: main, doc, flags=re.S)
    doc = re.sub(r'<body class="[^"]*">', f'<body class="internal page-palestra sobre-page palestra-page pl-{cfg["tema"]}">', doc)
    # rodapé: igual ao da home v3f / Sobre (sem logo; com o nome gigante)
    doc = re.sub(r'<div class="footer-v2-brand"><a aria-label="Virtù — início" href="index.html"><img[^>]*/?></a>', '<div class="footer-v2-brand">', doc)
    if 'footer-v2-name' not in doc:
        doc = doc.replace('</footer>', '<a aria-label="Virtù — início" class="footer-v2-name" href="index.html"><span aria-hidden="true" class="fn-word">Virtù</span></a></footer>')
    # head: troca o preload da capa; remove pages.js (hero antigo / formulários; esta página não tem); acrescenta os arquivos do molde
    doc = re.sub(r'<link as="image" fetchpriority="high" href="assets/palestra-[a-z-]*capa\.webp" rel="preload"/>', '', doc)
    doc = re.sub(r'<script defer="" src="pages\.js[^"]*"></script>', '', doc)
    doc = doc.replace('</head>', f'<link as="image" fetchpriority="high" href="{capa}" rel="preload"/><link href="virtu-composicao.css?v=20261210-2" rel="stylesheet"/><link href="sobre.css?v=20261210-2" rel="stylesheet"/><link href="palestra.css?v={V}" rel="stylesheet"/><script defer="" src="palestra.js?v={V}"></script></head>')
    assert 'data-molde="palestra"' in doc
    (P / 'dist' / f'{slug}.html').write_text(doc)
    print('ok', slug, len(doc))

for s in PAG: montar(s)
