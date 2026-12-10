# Removido na v3e (home Virtù, cartão #66)

Pedido do Leandro (via Coord-Clientes), 10/12/2026 ("pode apagar essa parte também"). Só este bloco saiu do hero; nenhum outro texto foi mexido.

## Bloco removido: título, subtítulo e link de descer do hero (primeira tela)
Ficava embaixo do nome "Veridiana Cavalheri". Texto exato (3 textos):

1. `A Próxima Década` (título em Marcellus, `<div class="ed-talk"><b>…</b></div>`)
2. `A liderança que o agora exige` (subtítulo que era digitado letra a letra, `<p class="ed-chamada">`)
3. `Explore a próxima década ↓` (link `<a href="#numeros">` que descia até a faixa de números; a rolagem normal continua levando para lá, só o atalho saiu)

Mantidos no hero: "Agenda 2027 aberta", nome, texto de apoio, botão "Consultar agenda 2027", botão "Pausar vídeo" e a faixa de números.
Também saíram, por ficarem sem uso: a animação de entrada e a digitação do subtítulo (`home-v3.js`) e as regras `.ed-talk` / `.ed-chamada` (`home-editorial.css`). Sem o bloco, o nome ficou alinhado ao fim do botão de agenda (margem inferior do nome zerada).

## NÃO removido (mesmo nome, outras peças)
"A Próxima Década" continua: no título da página e na descrição (meta), no texto de apoio do hero ("…quem serão na próxima década"), na legenda sobre a foto da seção "A palestra" (`.ed-viver-cap`) e nos textos dos sete momentos.
Pergunta ao Coord: a legenda "A Próxima Década" sobre a foto da seção "A palestra" fica? (não apaguei).

## Como voltar
A v3e está no git: tag `home-v3e-20261210`, commit b21cde0. Para recuperar: `git show home-v3e-20261210:dist/index.html` e copiar os dois blocos do hero.
