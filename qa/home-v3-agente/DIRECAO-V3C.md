# DIREÇÃO V3c · duas seções: "A palestra" (leve) e "Sete momentos" (própria)

Design · 10/12/2026 · só a home. Nenhum texto muda (a remoção da lista de nomes já foi feita pelo Frontend: ver `REMOVIDO-V3C.md`). Vermelho `#990d17`, Marcellus, Geist, P&B real. Nenhuma imagem gerada.

Mocks (estáticos, só medida): `imagens-apoio/momentos-mock-desktop-1440-01.png`, `momentos-mock-desktop-1440-04.png`, `momentos-mock-celular-390.png`. Para a seção 1, valem os mocks da v3b (`viver-mock-*.png`).

Ordem na página: … cliente e notebook (papel) → **A palestra (vermelho)** → **Sete momentos (papel)** → depoimentos (preto) → …
O papel entre o vermelho e o preto é de propósito: sem ele, vermelho e preto ficariam colados e os momentos perderiam o destaque.

---

## 1. "A palestra / O que o seu público vai viver" (introdução + 3 pilares)

Mantém a tela dividida da v3b e a foto A (retrato ZMP). A composição pede a mesma foto, não precisa trocar pela C.

O que muda para ficar leve:
- **Sem sticky e sem lista de 10 itens.** O painel da foto estica até a altura da seção (`align-self:stretch`), a seção tem `min-height:min(100svh,940px)`. Texto e foto cabem em uma tela.
- Coluna de texto: rótulo → H2 → parágrafo → rótulo "Três pilares da palestra" → 3 pilares. Mesmas medidas da v3b (H2 `clamp(44px,4.4vw,72px)`, parágrafo 19/1,6, grade `236px 1fr`).
- Pilares: nome em **Marcellus 44**, texto Geist 15,5/1,6, linha de 1px em cima; **todos com opacidade 1** (sem destaque por rolagem, sem trilho, sem barra de leitura).
- Movimento: só a entrada (painel abre de baixo para cima 1,1 s `expo.out`, foto `scale 1,10 → 1,00`, H2 com máscara, linhas dos pilares desenham em sequência de .12 s) e um `scale 1,00 → 1,04` suave ligado à rolagem. Movimento reduzido: estático.
- Tablet e celular: igual à v3b (faixa da foto no topo, 560 px a 390, rótulo e H2 sobre a foto, legenda no alto à esquerda, pilares empilhados).
- Altura: **≈ 940 px a 1440** (v3b: 2.265) e **≈ 1.200 a 390**.

Sai desta seção: lista dos sete momentos, trilho/barra de leitura, rastreio de item ativo, sticky.

---

## 2. "Sete momentos da experiência" (seção própria)

### Ideia
Um capítulo por vez, **palco fixo** conduzido pela rolagem. O **número gigante** é o elemento gráfico: Geist peso 200, vermelho, cortado pela borda de baixo como cartaz. O momento **04** (o metamodelo: "Governança, cultura e liderança") vira **vermelho de tela cheia**: é o ponto de virada da palestra, e a cor fala disso sem texto novo. Os outros seis ficam em papel.

Por que Geist 200 e não Marcellus no número: a Marcellus desenha "01" parecido com "OI". Títulos continuam em Marcellus.

### Desktop ≥ 1024 (referência 1440×900)

Palco `.ed-momentos .stage`, fixado (pin) com altura `calc(100svh - 48px)` logo abaixo do cabeçalho; fundo papel `#f3f1ec`, tinta `#20201f`.

| Elemento | Medida |
|---|---|
| Número | Geist 200, `font-size:min(60vh,38vw)`, `line-height:.8`, tracking −.06em, cor `#990d17`; `left:48px; bottom:-.1em` (corta ~10% embaixo, nunca o suficiente para perder a leitura) |
| Coluna de texto | largura 520 px (600 a ≥1920), `left:calc(100% - 520px - 64px)`, centrada na vertical (~46%) |
| Rótulo "Sete momentos da experiência" | Geist 500 12/1, caixa-alta, tracking .16em, opacidade .7, `top:96px` da coluna (fixo em todos os capítulos) |
| Título | Marcellus `clamp(40px,3.8vw,72px)/1.08`, tracking −.03em, mb 24 |
| Texto | Geist 19/1,65, max 470 |
| Linha do tempo | embaixo da coluna, `bottom:56px`: linha de 1 px (`currentColor` 25%), preenchimento de 2 px ligado à rolagem, 7 marcas só com os números (Geist 12, tabular; ativa 600 e cor cheia, as outras 50%), cada marca com fundo da cor do palco e padding 0 8px |
| Capítulo 04 | fundo `#990d17`, texto `#fff`, número `#ffd5d5`, marcas `#ffffffb0` |

Rolagem:
- Pino: `ScrollTrigger pin:true`, distância = **6 passos × `max(240px, 30svh)`** (≈ 1.620 px a 900). Variável `--momentos-passo` para ajuste.
- Capítulo ativo = `round(progresso × 6)`. `snap` em múltiplos de 1/6 (duração .2–.6 s, `power2.inOut`, `delay:.08`), para cada capítulo parar inteiro.
- Troca de capítulo (≈ .8 s, direção segue a rolagem; ao subir, inverte):
  - número antigo sai para cima, novo entra de baixo, dentro de uma máscara (`overflow:hidden`): .7 s `expo.inOut` / entrada .8 s `expo.out` com atraso .1;
  - título sobe com máscara .7 s, texto sobe 18 px e aparece .6 s, atraso .2; o antigo some em .25 s;
  - fundo: paper → vermelho entrando em 04 e vermelho → paper saindo, .7 s `power2.inOut`; texto e número trocam de cor junto.
- Linha do tempo: preenchimento com `scrub:.3`; as marcas são `<button>` (clicar leva ao capítulo; `aria-label` "Momento 03: O líder no centro", `aria-current` na ativa).
- Os 7 `<article>` ficam todos no DOM, empilhados na mesma célula da grade; os inativos só com `opacity:0` e `pointer-events:none` (leitor de tela continua lendo todos; não usar `display:none`).

### 768–1023 (tablet)
Mesmo pino, em coluna única: número no alto (`font-size:34vh`), texto embaixo (padding 48), linha do tempo abaixo. Passo `max(240px,30svh)`.

### Celular ≤ 767 (versão própria, sem pino)
Carrossel horizontal de **cartões de capítulo**:
- Seção papel, padding 56 em cima e 48 embaixo; rótulo (12 px) acima.
- Trilho com `scroll-snap-type:x mandatory`, cartões `flex:0 0 84%` (o seguinte aparece 16% e convida a deslizar), gap 12, `height:min(560px,68svh)`.
- Cartão: fundo `#fff`, borda 1 px `#20201f1f`, raio 6, padding 24/22, em coluna: **número Geist 200 ~176 px vermelho no alto**, título Marcellus 32/1,1 e texto Geist 16,5/1,6 embaixo (fluxo normal, nada absoluto, para o título de duas linhas do 04 não colidir).
- Cartão 04: fundo `#990d17`, texto branco, número `#ffd5d5`.
- Progresso: 7 segmentos de 2 px embaixo (ativo `#990d17`), clicáveis; sai o contador "01 / 07" antigo.
- Entrada: primeiro cartão desliza 24 px e aparece (.8 s). Sem pino, sem parallax.

### Sem JS, movimento reduzido, impressão
Sem pino e sem troca animada: sete blocos empilhados (número 160 px à esquerda, título e texto à direita; o 04 em vermelho de largura total). Tudo legível, sem animação.

---

## 3. Custo de altura (real)

| | v3b | v3c |
|---|---|---|
| Desktop 1440×900: seção "A palestra" | 2.265 | ≈ 940 |
| Desktop 1440×900: sete momentos | (dentro da seção anterior) | ≈ 2.470 (palco 852 + 6 × 270 de rolagem do pino) |
| **Página desktop** | 12.987 | **≈ 14.100 (+ ~1.100, +9%)** |
| **Página celular 390** | 12.373 | **≈ 11.970** (seção 1 ≈ 1.200; momentos ≈ 750) |

O pino custa ≈ 1.620 px só de rolagem no desktop; é o preço do efeito. Se o Leandro quiser a página desktop perto de 13.500, usar `--momentos-passo:22svh` (≈ 13.600); abaixo disso a troca fica apressada. Celular fica abaixo do alvo de 12.500.

## 4. O que sai

Lista numerada em linhas dos momentos (padrão que ele achou ruim); trilho vertical e item ativo por rolagem; barra de leitura; sticky da foto; contador "01 / 07"; trilho horizontal antigo de cartões com `min-height`. Apagar as regras antigas (`.ed-mvs`, `.ed-mv*`, `.ed-viver-portrait` sticky), não sobrescrever.

## 5. Conferir antes de entregar

1. Seção 1 cabe numa tela a 1440×900 e 1920×1080; rosto inteiro visível; zero estouro lateral.
2. Sete capítulos: cada um para inteiro (snap) e legível; 04 em vermelho; ao subir a ordem inverte sem pular.
3. Contraste ≥ 4,5:1 em todo texto (papel/tinta e vermelho/branco).
4. Pino solta no fim sem faixa vazia e a seção seguinte (preto) encosta limpa; sem salto de altura no último capítulo.
5. Celular: cartão 04 sem colisão de título e texto; trilho desliza e o segmento acompanha; cartão seguinte aparece 16%.
6. Movimento reduzido: tudo estático e legível. Zero erro de console.
7. Alturas medidas e informadas (desktop e celular) com o custo do pino.

## 6. Perguntas para o Coord (não removi nada além da lista de nomes)

Se algum destes for o "feio / montagem" que o Leandro quis dizer, é só dizer e sai:
1. **Faixa contínua de fotos P&B** entre os números e os clientes.
2. **"Palcos de 2026"** (grade de capas de álbum, com a expansão "ver mais").
3. **Legenda "A Próxima Década"** sobre a foto da seção 1.
