# DIREÇÃO V3b · seção "A palestra / O que o seu público vai viver"

Design · 10/12/2026 · só esta seção (`.ed-viver`, `#palestra`). O resto da home e o vermelho oficial `#990d17` não mudam. Nenhum texto muda.

Imagens de apoio (em `imagens-apoio/`): `viver-candidatas.png` (prancha), `viver-mock-desktop-1440-inicio.png`, `viver-mock-desktop-1440-momentos.png`, `viver-mock-celular-390.png`. Os mocks são estáticos: servem de medida (proporção, alinhamento, tamanhos), não de movimento.

## 1. O que estava errado e a ideia nova

Problemas da v3: retrato recortado e pequeno, cortado embaixo com degradê e legenda por cima (rosto a ~8% da altura); vazio grande entre texto e retrato; texto miúdo; três listas com três alinhamentos diferentes (pilar com ponto, momento com recuo de 48 px, trilho vertical).

Ideia: **tela dividida**. Foto real com o rosto perto, em painel escuro de borda reta, colado na borda esquerda da janela; texto em vermelho à direita. Um só eixo de alinhamento para pilares e momentos. A foto "puxa" a leitura: o olhar dela vai para o texto.

## 2. Foto escolhida

**A · ZMP, retrato de blazer vermelho, cortina escura.** Prancha com 5 candidatas em `imagens-apoio/viver-candidatas.png`.

Por que fecha melhor:
- Rosto a ~35% da altura do recorte (antes ~8%), nítido, original 5472×3648 (recorte 2100×2800).
- Fundo cinza-chumbo liso, sem logo e sem outra pessoa: cabe no painel escuro sem brigar com o vermelho.
- Olhar em 3/4 para a direita: com a foto à esquerda, ela olha para o texto.
- **Sem plateia nem terceiros reconhecíveis: não cai na condição de cessão de imagem.** (Nenhuma das 5 candidatas mostra plateia.)

Descartadas: B (perfil, olhar foge), C (em fala, fundo claro; fica de reserva), D (expressão no meio da frase, não favorece), E (painel de patrocinadores atrás).

Arquivos prontos (P&B, mesmo tratamento das outras, sem retoque no rosto):
- `assets-v3/viver/retrato-viver-1800.webp` (1800×2400, 214 KB) e `retrato-viver-900.webp` (900×1200, 62 KB).
- Copiar para `dist/assets/home-v3/viver/`. Usar `srcset="…900.webp 900w, …1800.webp 1800w"`, `sizes="(min-width:1024px) 40vw, 100vw"`, `width="1800" height="2400"`, `loading="lazy"`.
- Origem do original (para a Revisão): `Fotos palestras (Drive)/curadoria-20261209/originals/1l1B_o8DKY_ga1nx6i7VzCX6aKQICQab4.jpg`, evento ZMP. Recorte `crop=2100:2800:700:704` + P&B de `tratar-fotos.sh`.
- O retrato recortado `retrato-1024.webp` sai só desta seção.

## 3. Desktop ≥ 1280 (referência 1440×900)

Grade de duas colunas, sem `ed-wrap` na seção: `grid-template-columns: clamp(520px,40vw,760px) 1fr`, `align-items:start`, `padding-block:0` na seção.

**Painel da foto** (`.ed-viver-portrait`, passa a ser o primeiro filho):
- `position:sticky; top:48px; height:min(calc(100svh - 48px),960px); overflow:hidden`. Borda reta, sem degradê lateral, sem máscara.
- `img`: `object-fit:cover; object-position:50% 14%`. Sem `filter`, a foto já vem em P&B.
- Degradê só embaixo: 32% da altura, `transparent → #000a`, para a legenda.
- Legenda "A Próxima Década" (texto existente): Marcellus 28/1,1, branca, `left:32px; bottom:30px`, alinhada à esquerda. Não passa por cima do rosto.
- Barra de leitura na borda direita do painel: 2 px, fundo `#ffffff26`, preenchimento branco ligado à rolagem da seção (`scaleY 0→1`, `scrub:.5`). Substitui o trilho vertical dos momentos (que sai).
- Sticky solta no fim da seção sem folga: a seção termina onde o texto termina.

**Coluna de texto**: `padding: 112px clamp(40px,5vw,96px) 96px 72px`, largura útil ~720 px a 1440.

| Bloco | Medida |
|---|---|
| Rótulo "A palestra" | Geist 500 12/1, caixa-alta, tracking .16em, `#ffffffb8`, mb 22 |
| H2 | Marcellus `clamp(44px,4.4vw,72px)/1.06`, tracking −.03em; "vai viver" em `#ffd5d5`, em linha própria |
| Parágrafo | Geist 19/1,6, max 560, `#ffffffeb`, mb 72 |
| Rótulo "Três pilares da palestra" | igual ao rótulo, mb 14 |
| 3 pilares | linha `1px #ffffff4d` em cima; grade `236px 1fr`, gap 24; esquerda = nome em Marcellus 40/1,1; direita = texto Geist 15,5/1,6 (max 520); padding vertical 26. Sem ponto, sem número. |
| Rótulo "Sete momentos da experiência" | igual, mt 64, mb 14 |
| 7 momentos | **mesma grade `236px 1fr`**: esquerda = número 01–07 em **Geist 300 44/1,1**, `#ffd5d5`, tabular (a Marcellus lê "01" como "O1"); direita = título Geist 500 20/1,3 + texto 15,5/1,6. Mesma linha em cima e mesmo padding dos pilares. |
| Autores e referências | linha existente (marquee lento), 12 px caixa-alta, borda superior `1px #ffffff4d`, mt 48 |

Pilares e momentos formam **uma lista só de 10 itens** para o destaque: ativo = o item cujo centro está mais perto de 55% da altura da janela. Ativo: opacidade 1 e linha superior de 2 px branca (desenha em `scaleX 0→1`, .6 s). Inativo: opacidade **.72** (contraste do texto ≥ 4,5:1 sobre `#990d17`; não baixar disso). Transição .4 s.

Altura alvo da seção a 1440: **≈ 2.200 px** (v3: 2.265). A altura da página não passa de 13.000 px.

## 4. Linha do tempo da rolagem (desktop)

| Quando | O que acontece | Tempo / easing |
|---|---|---|
| Seção entra (topo a 85% da janela) | painel abre de baixo para cima: `clip-path inset(0 0 100% 0) → inset(0)`; foto `scale 1,10 → 1,00` | 1,1 s `expo.out`; foto 1,8 s `power3.out` |
| +0,15 s | H2 em duas linhas com máscara (mesmo gesto dos outros títulos), depois parágrafo sobe 24 px | .9 s stagger .12; parágrafo .8 s `power3.out` |
| Cada item da lista chega a 85% da janela | linha desenha, nome/número e texto sobem 16 px | .8 s; .7 s `power3.out` |
| Durante toda a seção | foto faz push-in lento: `scale 1,00 → 1,07`, `transform-origin 50% 22%` (o rosto se aproxima ~7%) | `scrub:.8`, sem easing |
| Durante toda a seção | barra de leitura enche | `scrub:.5` |
| Troca de item ativo | opacidade e linha como acima | .4 s |

Gestos: só os já existentes no vocabulário (máscara de título, subida, desenho de linha) + o push-in. Nada gira, nada pisca, nada parallax em texto.

**Movimento reduzido**: sem clip-path, sem scale, sem push-in, sem barra animada; todos os itens em opacidade 1; foto estática.

## 5. Desktop 1024–1279

Mesma tela dividida: painel `38vw` (mín. 400), coluna esquerda da grade `168px`, nome do pilar Marcellus 34, número Geist 300 38, H2 `clamp(40px,4.4vw,56px)`. Resto igual.

## 6. Tablet 768–1023 e celular ≤ 767

Uma coluna. A foto vira **faixa de largura total no topo**, não fica fixa:
- Faixa: `height: min(72svh, 760px)` no tablet; **560 px** a 390 (celular); `object-position:50% 16%`. Colada ao cabeçalho (a seção começa sem padding-top).
- Rótulo + H2 **sobre a faixa**, embaixo à esquerda (`left/right:24px; bottom:28px`), branco, degradê `transparent → #000c` nos 62% de baixo. H2 40/46 no celular, 52/58 no tablet. O queixo fica acima do texto (rosto termina a ~47% da altura).
- Legenda "A Próxima Década": **no alto à esquerda** da faixa (`top:68px; left:24px`), Marcellus 20, para não bater no H2. Sem barra de leitura.
- Abaixo da faixa, fundo vermelho: parágrafo (16/1,6 no celular), rótulo, **3 pilares empilhados** (nome Marcellus 34 em cima, texto 15,5 embaixo, linha 1px em cima, padding 22). Todos os pilares em opacidade 1 (sem destaque por rolagem no celular).
- **Momentos**: mantêm o trilho horizontal com snap (`grid-auto-columns:82%`, gap 12), mas com `align-items:start` e sem `min-height`; número Geist 300 32; cartão ativo (o que está no snap) opacidade 1 e fio superior de 2 px `#ffd5d5`, os outros .72. Contador "01 / 07" existente fica.
- Entrada: faixa abre com `clip-path` (1 s) + `scale 1,10 → 1,00`; sem sticky e sem push-in.
- Altura alvo a 390: **≈ 1.900 px** (v3: ≈ 2.350).

## 7. O que sai

Retrato recortado com degradê de máscara; legenda centralizada sobre o corpo; trilho vertical dos momentos e seu preenchimento; pontos vermelhos dos pilares; recuo de 48 px do texto dos momentos; `max-height:55svh` do retrato no celular; regras antigas de `.ed-viver-portrait` espalhadas no CSS (apagar, não sobrescrever: há 3 blocos conflitantes em `home-editorial.css`).

## 8. Conferir antes de entregar

1. Rosto inteiro visível a 1440×900, 1920×1080, 1280×720 e 390×844; queixo e cabeça nunca cortados pelo cabeçalho (48 px) nem pelo degradê.
2. Zero estouro lateral em 390, 768, 1024, 1440, 1920. Zero erro de console.
3. Pilares e momentos alinhados no mesmo eixo (coluna direita começa no mesmo `x`).
4. Contraste ≥ 4,5:1 em todos os textos, inclusive no estado inativo.
5. Sticky solta no fim sem faixa vermelha embaixo do painel; seguinte seção (depoimentos, preto) encosta limpa.
6. Movimento reduzido: tudo estático e legível.
7. Alturas: seção ≈ 2.200 (1440) e ≈ 1.900 (390); página ≤ 13.000 / 12.500.

## 9. Para a Revisão

- Foto nova vem do evento ZMP; só ela aparece, sem logo e sem outra pessoa. Se a cliente preferir outra foto do acervo, a reserva é a C (Fecomercio, em fala).
- Nenhum texto foi alterado. "A Próxima Década" segue como legenda.
