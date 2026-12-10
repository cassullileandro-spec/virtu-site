#!/usr/bin/env python3
"""Gera dist/sobre-pilares.js: copia VERBATIM de dist/home-v3.js as constantes MOMENTOS, a lógica de alinhamento, a máquina de estados de
roda/trackpad, o teclado e o toque; o resto vem do molde. Assim as constantes e a calibração da cauda de inércia são exatamente as da home v3f."""
import pathlib
P = pathlib.Path(__file__).resolve().parents[2]
home = (P / 'dist/home-v3.js').read_text()
def cut(a, b, include_end=False):
    i = home.index(a); j = home.index(b, i)
    return home[i:j + (len(b) if include_end else 0)]
momentos = cut('const MOMENTOS = {', '};', True)
s1 = cut('      const step = dir =>', '      // --- gesto de roda / trackpad ---').rstrip('\n')
s2 = cut('      // --- gesto de roda / trackpad ---', '      const goTo = i =>').rstrip('\n')
footer = cut('  const footer = document.querySelector(\'.footer-v2\');', '  /* ---------- Faixa de fotos').rstrip('\n')
t = (P / 'qa/sobre/sobre-pilares.template.js').read_text()
for k, v in {'/*@@MOMENTOS@@*/': momentos, '/*@@S1@@*/': s1.lstrip(), '/*@@S2@@*/': s2.lstrip(), '/*@@FOOTER@@*/': footer.lstrip()}.items():
    assert k in t; t = t.replace(k, v)
(P / 'dist/sobre-pilares.js').write_text(t)
print('ok', len(t))
