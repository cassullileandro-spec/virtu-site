# Removido na v3c (home Virtù, cartão #66)

Pedido do Leandro (via Coord-Clientes), 10/12/2026. Só este bloco saiu; nenhum outro texto foi mexido.

## Bloco removido: lista de autores e referências da palestra
Ficava no fim da seção "A palestra / O que o seu público vai viver" (`<div class="ed-names" aria-label="Autores e referências da palestra">`), como faixa de nomes em caixa-alta que andava devagar (celular: lista corrida).

Texto exato (15 nomes, nesta ordem):

Peter Drucker · Ray Dalio · Jeff Bezos · Satya Nadella · Carol Dweck · Amy Edmondson · Edgar Schein · Richard Barrett · Liz Wiseman · Shawn Achor · Robert Waldinger · Peter Diamandis · Simon Sinek · Patrick Lencioni · Ram Charan

Atenção: os nomes Dalio, Bezos, Lencioni, Edmondson, Schein, Nadella e outros continuam aparecendo dentro dos textos dos sete momentos (copy aprovada, intacta).

Também saíram junto, por ficarem sem uso: o código que montava a faixa em movimento (`home-v3.js`) e as regras de estilo `.ed-names*` (`home-editorial.css`).

## Como voltar
A v3b está no git: tag `home-v3b-20261210`, commit 38ec31c. Para recuperar o bloco: `git show home-v3b-20261210:dist/index.html` e copiar o `<div class="ed-names">`.
