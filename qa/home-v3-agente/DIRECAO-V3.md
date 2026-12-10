# Direção de arte e de movimento · Home Virtù v3 (cartão #66)

Autor: Design · 09/12/2026 · Versão 1 da direção (pode ser implementada já; ajustes finos saem do print, não de nova rodada).
Liberdade criativa total dada pelo Leandro: tudo aqui é decisão tomada, sem pergunta. Copy aprovada: **nenhum texto muda**; só ordem, composição, tipografia, tamanho e efeito.

Imagens de apoio (nesta pasta, `imagens-apoio/`): `faixa-de-fotos.png`, `capas-albuns.png`, `mapa-de-ritmo.png`. Fotos já tratadas: `assets-v3/` (receita em `tratar-fotos.sh`).

---

## 0. De onde partir (base)

Partir de **`home-v3-codex-20261209`** (`git merge --ff-only home-v3-codex-20261209` na branch `home-v3-agente`; se não for fast-forward, `git merge`). Motivo: já traz correções que a v2 não tinha (a hero volta a tocar/pausar corretamente; prévia muda do notebook que não some o botão de som; paddings menores; números já sobem sobre o fim do vídeo; depoimentos em 2 colunas; remove o "flowing menu" que cobria o texto das jornadas). **Não aproveitar do Codex:** a caixa de vidro CLARA dos números (vira faixa de vidro escuro, seção 3), o `margin-top:-168px` (vira estrutura própria) e a opacidade de foto `saturate(.7)` (tudo vira P&B).

Passo zero do Frontend: merge da base, `git tag home-v3-base` (marcador local), e daí etapas conforme seção 13.

## 1. Ideia central: "casa de espetáculo"

A página é um palco. Preto = plateia apagada (vídeo, depoimentos). **Vermelho = holofote** (só 3 momentos: palestra, assinatura, proposta). Papel = programa impresso (clientes, notebook, formatos, bio). Marcellus é a voz da marca; Geist é a voz de leitura. Fotos sempre P&B, vermelho só como mancha (blend multiply no hover e no fundo da assinatura). Movimento: **7 gestos, sempre os mesmos** (seção 9). Nada de cursor customizado, partículas, parallax em tudo, 3D além do notebook.

Menos trocas de cor: a v2 trocava de fundo 9 vezes; a v3 troca 6, e cada fundo tem uma razão.

## 2. Ordem final das seções

| # | Seção (id atual) | Fundo | Altura desktop 1440 | Altura celular 390 | O que muda |
|---|---|---|---:|---:|---|
| 1 | Abertura pelo V | vermelho | — | — | **igual** |
| 2 | Hero + números (`.ed-hero` + `.ed-passage`) | vídeo P&B + vidro | 900 | 900 | números DENTRO da primeira tela, faixa de vidro escuro ancorada no fim do vídeo |
| 3 | Faixa de fotos contínua (NOVA estrutura; fotos já existentes) | preto | 330 | 300 | rente à faixa dos números, sem espaço |
| 4 | Clientes (`.home-clients`) | papel | 360 | 330 | rótulo pequeno, setores em Marcellus |
| 5 | Veja no palco + notebook (`.ed-video`, id `filme`) | papel (continua) | 1250 | 900 | notebook abre pela rolagem; botão de som permanente |
| 6 | O que o seu público vai viver (`.ed-viver`, id `palestra`) | **vermelho** | 1900 | 1700 | retrato sticky inteiro; pilar ≠ momento |
| 7 | Depoimentos (`.ed-depo`) | **preto** | 1750 | 1500 | 1 destaque + 4 curtos + vídeos agrupados; nada repetido |
| 8 | Palcos de 2026 (`.ed-eventos`) | preto (continua) | 1100 | 900 | capas P&B padronizadas; 6 visíveis; celular em trilho |
| 9 | Formatos (`.ed-formats`) + Jornadas (`.ed-journeys`) | **papel** | 800 + 760 | 1250 + 680 | formatos com foto certa; jornadas rebaixadas (linhas de 88 px) |
| 10 | Assinatura (`.ed-signature`) | **vermelho** | 1440 (palco fixo 160svh) | 640 | UM rosto; retrato apoiado no chão da seção |
| 11 | Bio "Uma visão de liderança…" (`.ed-about`) | papel | 640 | 600 | leitura calma, sem efeito pesado |
| 12 | Proposta (`.ed-prop`) | **vermelho** | 900 | 1350 | formulário numa coluna no celular |
| 13 | Rodapé | preto | 520 | 520 | condensado |

Altura total estimada: desktop **≈ 12.650 px** (v2: 16.800; Codex: 13.500). Celular **≈ 11.600 px** (v2: 22.976). Meta de aceite: ≤ 13.000 desktop e ≤ 12.500 celular.

Tonalidades: papel `#f3f1ec`, tinta (texto no papel) `#20201f`, **preto de palco `#0f0e0d`**, vermelho oficial `#990d17`, vermelho de realce em ponto pequeno `#f1656b`. Sem outras cores.

## 3. Hero + números (a mudança central)

### 3.1 Composição desktop (1440×900)
- Vídeo P&B da hero ocupa 100svh, atrás do cabeçalho. `.ed-opening-shade`: gradiente de cima 0,25 → meio 0,15 → **últimos 30% subindo a 0,72 de preto** (garante contraste sob o vidro).
- Coluna esquerda (x=96): eyebrow "Agenda 2027 aberta" (12px, .19em, ponto `#f1656b`) a y≈330; **H1 em 2 linhas, Marcellus 400, 132px/0,98, ls −0,045em, as duas linhas em romano e branco** ("Cavalheri" sem itálico sintetizado); abaixo "A Próxima Década" Marcellus 40px e "A liderança que o agora exige" Geist 17px.
- Coluna direita (x=880..1344, borda esquerda 1px branca a 30%): parágrafo 17/1,65 branco 88%; botão "Consultar agenda 2027" 56px, fundo vermelho oficial, texto branco, largura 100% da coluna.
- Linha "Explore a próxima década ↓" (esq.) e "Pausar vídeo" (dir.) a **y = 900 − 144 − 48 = 708**, 12px, acima da faixa.
- **Faixa de números: altura 144 px, colada no fundo da hero (bottom 0), largura total**, 4 colunas dentro de `.ed-wrap` (1280). Fundo vidro escuro: `background:linear-gradient(180deg,#ffffff24,#ffffff0f); backdrop-filter:blur(28px) saturate(1.2); border-top:1px solid #ffffff47`. Divisórias verticais 1px `#ffffff2e`. Número em **Marcellus 56px** branco (`clamp(40px,4.6vw,68px)`); legenda 14px `#ffffffd1`, máx. 2 linhas. Padding 28/24.
- Sem espaço vazio: a faixa é o fim da hero; a faixa de fotos (seção 3 da ordem) começa na linha seguinte, sem margem.

### 3.2 Composição celular (390×844)
- Cabeçalho 72. H1 `clamp(60px,15.5vw,92px)` (≈60px) em 2 linhas; "A Próxima Década" 30px; parágrafo 16/1,6; **botão 56px largura total**; depois a faixa de números **2×2** (cada célula 112 px: número 40px, legenda 13,5px/2 linhas; divisórias em cruz 1px). Faixa total 224 px, ancorada no fim do vídeo. Hero termina em ≈ 900. "Explore…" some no celular; "Pausar vídeo" fica pequeno no canto sup. direito da faixa (44×44 de área).

### 3.3 Linha do tempo (desktop; celular só os itens 1–5)
Depois do evento `virtu:intro-complete` (t=0):
1. t 0,00–0,90s: H1, linha 1 e linha 2 sobem de `translateY(105%)` para 0 em máscara (`overflow:clip` por linha), `power4.out`, atraso 0,12s entre linhas.
2. t 0,45s: "A Próxima Década" fade+sobe 14px, 0,7s.
3. t 0,70s: subtítulo **digitado** (28 ms/caractere, cursor `|` some ao fim; texto completo em `aria-label`).
4. t 0,90s: coluna direita sobe 18px + fade, 0,8s; botão entra 0,2s depois.
5. t 1,00s: faixa de números sobe de `translateY(100%)` a 0 em 0,9s `expo.out`; **contagem** de t=1,20s a 3,00s (1,8s, `power2.out`): só a parte numérica (20, 300, 10.000, 30), sufixo e texto ("milhões", "+", "mil") fixos; separador de milhar com `toLocaleString('pt-BR')`.
6. Rolagem (ScrollTrigger em `.ed-hero`, `start:'top top'`, `end:'bottom top'`, `scrub:.7`, só ≥1024px e sem movimento reduzido): vídeo `scale 1→1.1` e `y 0→6vh`; bloco de texto `y 0→−10vh` e `opacity 1→0` até 65% do trecho; `.ed-opening-shade` +0,15; faixa de vidro **fica ancorada ao fim da hero e sai da tela junto**, o blur sobe 28→40px. Quando a faixa sai, a faixa de fotos já está embaixo, **sem trecho vazio**.
7. Movimento reduzido: tudo no estado final, sem contagem, sem digitação, sem escala.

### 3.4 Faixa de fotos contínua (logo abaixo dos números)
- Altura = largura do cartão ÷ 1,5. **Largura do cartão `min(33.4vw, 560px)`** → no mínimo 3 fotos inteiras lado a lado a partir de 1100px (1440: 481×321; 1920: 560×373). Intervalo entre fotos 12px; fundo `#0f0e0d`; borda superior 0 (colada na faixa de vidro).
- Fotos (nesta ordem, 10, repetidas em loop): `p04-palco-luz, p01-contato, p08-plateia-mao, p06-salao-luzes, p03-vermelho-perto, p05-turma, p10-compromisso, p02-empresas, p07-conversa, p09-plateia` (pasta `assets-v3/palcos/`).
- Movimento: `translateX` contínuo, **sem pausa, sem setas, sem arrastar**; 60 px/s; acopla à velocidade de rolagem: `velocidade = 60 × (1 + clamp(|v|/900, 0, 2.5))`, direção segue a rolagem com suavização 0,12. Duplicar a trilha uma vez (2×) para loop sem emenda.
- Granulação: `::after` com SVG noise inline, opacidade .06. Hover (mouse): `::before` vermelho `#990d17` com `mix-blend-mode:multiply`, opacidade 0→.38 em 0,4s. Sem hover no toque.
- Celular: **2 linhas em sentidos opostos**, cartão 56vw (≈218×145), 12px de intervalo entre linhas; faixa total ≈ 300px. Sem movimento reduzido: as duas linhas ficam estáticas, rolagem manual horizontal permitida (`overflow-x:auto`, snap).
- Imagens `loading="lazy"` a partir da 4ª; `width/height` explícitos; `decoding="async"`.

## 4. Clientes (papel) e transição

- Corte seco preto→papel (sem degradê). Linha de 2px `#990d17` por 160px no canto esquerdo do topo (assinatura gráfica reaproveitada nas seções de papel).
- Rótulo "Liderança transformada em": 12px, .19em, uppercase, **fixo em todos os tamanhos** (corrige o 29px do celular). Setores: **Marcellus `clamp(26px,3vw,44px)`/1,15**, uma linha no desktop, quebra em 2 linhas no celular; palavras sobem em stagger 0,08s (gesto 1).
- Logos: loop atual, 56px de altura, `filter:grayscale(1)`, opacidade .72 → 1 no hover; 40s por volta. Padding da seção 56 / 48 (celular 40 / 40). **Mantém como está** (aprovado).

## 5. Veja no palco + notebook (papel)

- Desktop: grade 12 colunas. Esq. (1–6): rótulo "Veja no palco", **H2** com revelação por palavra ligada à rolagem (opacidade .25→1, `scrub:.5`, gesto 2). Dir. (8–12): parágrafo 19/1,6 e os 3 atributos (60 min · +15 · 100%) numa linha com divisórias; os números **não** contam (frases sem fonte: não chamar atenção para eles).
- Notebook: largura 88% (máx. 1040), margem superior 56. `perspective:1600px`. ScrollTrigger `start:'top 85%'`, `end:'top 25%'`, `scrub:.8`: tampa `rotationX 78°→0°`, brilho da tela `.15→1`, base `scaleX .94→1`. **Aos ≥92% de progresso e a tela visível**: o vídeo toca **mudo** (prévia). Barra de navegador de vidro sobre o vídeo (sem barra de pesquisa), 36px, `backdrop-filter:blur(18px)`, sem cobrir controles.
- **Botão "Assistir com som ↗"**: permanente enquanto o vídeo estiver mudo; canto superior direito da tela, 44px de altura, vidro escuro + anel que pulsa 3 vezes (2,4s cada) ao iniciar a prévia. Clicar liga o som, reinicia do início e troca o rótulo por estado (`Som ligado`); nunca sobrescrever a escolha manual. Pausa fora da tela e em aba oculta (já existe).
- CTA "Quero na minha empresa" centralizado abaixo do notebook, 56px.
- Celular: H2, parágrafo, atributos em 3 colunas (cada ~110px), notebook em largura total (tampa 40°→0°), CTA largura total.

## 6. O que o seu público vai viver (vermelho)

**Hierarquia: pilar = Marcellus grande sem número; momento = número + sans.**

- Desktop 1440: grade 12 col. Texto em 1–6 (x 96..640); **retrato sticky em 8–12**: caixa `top:96px; height:calc(100svh - 128px); width:min(36vw,520px)`, imagem `hero-cover-portrait` **inteira** (`object-fit:contain; object-position:center bottom`, **sem zoom de 125%**), base com degradê de 18% para o vermelho (chão), legenda "A Próxima Década" Marcellus 30px sobre o chão. Converter o PNG (1,6 MB) para WebP 1024×1536 (~150 KB).
- Coluna de texto, de cima para baixo: rótulo "A palestra" → **H2** "O que o seu público vai viver" (gesto 1) → parágrafo 19/1,6 → rótulo "Três pilares da palestra" → **3 pilares**: cada linha com borda superior 1px branca 30% que se desenha (`scaleX 0→1`, 0,8s), nome Marcellus 44px, texto 16/1,6 por baixo; cada pilar marcado por um ponto `#f1656b` 8px (nada de número) → rótulo "Sete momentos da experiência" → **7 momentos**: número "01–07" tabular 14px (`#ffffffb3`), título Geist 500 22/1,3, texto 15,5/1,6; trilho vertical 2px à esquerda (`#ffffff26`) com preenchimento `#ffd5d5` ligado à rolagem (`scrub:.5`); **momento ativo** (centro mais perto de 55% da altura da janela) = opacidade 1, demais .42 (transição 0,4s); nunca esconder texto.
- "Autores": faixa de nomes em 13px, uppercase .12em, **1 linha em marquee lento (80s)** no desktop; no celular lista corrida estática, 12px, 3 linhas no máximo. Remover o bloco alongado atual.
- Tablet 768–1023: **coluna única**; retrato entre o H2/parágrafo e os pilares, `width:min(60vw,420px)`, `aspect-ratio:4/5; object-fit:cover; object-position:50% 12%` (rosto inteiro, sem corte lateral — corrige o achado de 768px).
- Celular: H2 + parágrafo; retrato quadrado 342×342 (`object-position:50% 10%`); pilares empilhados (cada 130px); **7 momentos em trilho horizontal manual**: cartão 84vw, snap, indicador "01 / 07" (os números já existem) e barra de progresso de 2px. Altura da seção ≈ 1700.
- Tempo: 1 única progressão ligada ao conteúdo (trilho + momento ativo). Sem 7 telas presas, sem efeito por item além de fade.

## 7. Depoimentos (preto)

- Fundo `#0f0e0d`, texto papel. **Aspas em sans (Geist 400), nunca serifa**, tamanho 96px `#990d17`→ no preto usar `#f1656b`.
- Desktop: H2 "Histórias que vão além do palco" (colunas 1–8). **Destaque**: depoimento do Maxwell (o completo) em Geist 400 `clamp(26px,2.4vw,36px)/1,45`, colunas 1–9, revelação por palavra ligada à rolagem (gesto 2); autoria **17px/500 + cargo 14px** (nome e empresa legíveis). **Quatro curtos** (Amanda, Syr, Ilza, Participante) em 4 colunas, borda superior 1px branca 30%, texto 17/1,6, autoria 15px; entram com fade+sobe 14px, stagger 0,08s.
- **Cada fala aparece UMA vez** (remover a repetição do Maxwell curto e do Syr dentro do completo; o Frontend confere o HTML e deixa a versão completa).
- Vídeos agrupados com rótulo "Depoimentos em vídeo": **horizontais (2) em 2 colunas** 16:9; **verticais (3) em 3 colunas** 9:16, largura máx. 300px. Barra de navegador de vidro (36px) sobre o vídeo, sem endereço. Um vídeo por vez (já existe). `preload="none"`, pôster visível. Revelação por `clip-path` (gesto 4).
- Celular: destaque 22/1,5; curtos num **trilho manual** (cartão 86vw, snap); horizontais empilhados em largura total; verticais em trilho manual (cartão 64vw). Sem troca automática de falas. Altura ≈ 1500.

## 8. Palcos de 2026 (preto) — "gostou: manter"

- Rótulo "Palcos de 2026" + H2 "Onde a Veridiana esteve este ano". **Capas P&B padronizadas** (`assets-v3/albuns/`, 3:2, 1200×800), uma por evento: felice, copercampos, tributo, solito, agronitro, grazziotin, zmp, unimed, sicredi, bomfuturo, tjac.
- Desktop: **3 colunas × 2 linhas = 6 visíveis**; coluna do meio desce 32px (≥1100px). Legenda: empresa Marcellus 26px, "cidade · data" 14px, "N fotos" 12px uppercase. Revelação de cada cartão: foto por `clip-path inset(0 0 100% 0)→0` + `scale 1.12→1` (1,1s `expo.out`), paralaxe interna ±4%. Hover: foto `scale 1.04` + multiply vermelho .38.
- **"Ver todos os 11 álbuns"**: expande os 5 restantes no mesmo lugar (`grid-template-rows:0fr→1fr`, 0,6s), não abre outra página. O cartão final "O próximo palco pode ser o da sua empresa" + "Solicitar proposta" vira o 12º cartão (fundo vermelho, Marcellus 30px).
- O visualizador de álbum (diálogo, setas, Esc) **continua igual**.
- Celular: **trilho horizontal manual com os 11 + cartão final**, cartão 78vw, snap, contador "1 / 12". Altura ≈ 900.
- Observação para o Coord: a capa **Sicredi** mostra a marca "CoopMov" (confirmar se o álbum é o do evento certo antes de publicar).

## 9. Vocabulário de movimento (só estes 7 gestos)

| # | Gesto | Onde | Parâmetros |
|---|---|---|---|
| 1 | Linhas/palavras que sobem em máscara | H1, H2, setores, pilares | `translateY(105%→0)`, 0,9s `power4.out`, stagger 0,06–0,12s, `once:true`, `start:'top 85%'` |
| 2 | Palavras que acendem com a rolagem | H2 do notebook, destaque do Maxwell, parágrafo da bio | opacidade .25→1, `scrub:.5`, `start:'top 85%'`, `end:'bottom 60%'` (**1 por seção**) |
| 3 | Frase digitada | subtítulo da hero; "Palestrante · Mentora · Autora" | 28–40 ms/caractere, cursor `|`, texto completo em `aria-label` |
| 4 | Foto que se revela | álbuns, vídeos, cards de formato | `clip-path` + `scale 1.12→1`, 1,1s `expo.out`, `once:true` |
| 5 | Contagem | só os 4 números da hero | 1,8s `power2.out`, inicia após a abertura |
| 6 | Faixa contínua acoplada à rolagem | faixa de fotos, nome da assinatura, autores | velocidade base + coeficiente da velocidade de rolagem |
| 7 | Fade+sobe | textos corridos, cartões | 14–18px, 0,7s `power3.out`, stagger 0,08s |

Easings: `--ease-out: cubic-bezier(.16,1,.3,1)`, `--ease-in-out: cubic-bezier(.65,0,.35,1)`. Duração de microinteração 0,25–0,45s. **Regra:** nenhum elemento usa 2 gestos ao mesmo tempo. **Pontos de entrada** sempre entre `top 90%` e `top 80%`. Com `prefers-reduced-motion: reduce`: sem 1, 2, 3, 5, 6; imagens aparecem direto; um único fade de 150ms permitido. O botão "Pausar movimento" da assinatura continua.

## 10. Assinatura (vermelho) e bio (papel)

- **Palco fixo** (`.ed-signature`, desktop ≥1024): altura total de rolagem **160svh** com conteúdo `position:sticky; top:0; height:100svh`. Camadas (de trás para frente):
  1. fundo vermelho `#990d17`;
  2. foto **`p06-salao-luzes`** (salão escuro com luzes do público; **sem rosto grande e sem telão com texto**) a 100% de largura, `mix-blend-mode:multiply`, opacidade .55, `scale 1→1.06` ligado à rolagem — substitui as 3 fotos de palco com rostos e telão (achado da auditoria);
  3. **nome "VERIDIANA CAVALHERI"** Marcellus caixa-alta, `22vw`, cor papel `#f3f1ec`, 1 linha que anda de `x:0` a `x:-38%` (gesto 6; teto de velocidade 1,8×);
  4. **retrato `hero-cover-portrait`** centralizado, altura `92svh`, **apoiado na borda inferior do palco** (a base do retrato corta exatamente na linha em que o vermelho acaba; degradê 14% no pé; sombra de chão elíptica 24px). **Nunca flutuando.**
  5. legenda "Palestrante · Mentora · Autora" digitada (gesto 3) no canto inferior esquerdo; botão "Pausar movimento" no superior direito (44px).
- Um único rosto grande na cena (o retrato). Sem zoom de rosto no fundo.
- Celular: sem sticky; bloco de 640px de altura em vermelho; nome em marquee CSS (40s, `font-size:26vw`, 1 linha), retrato 78vw centrado apoiado no fundo do bloco; legenda estática (digitada só se `no-preference`).
- **Bio (papel, `.ed-about`)**: esquerda rótulo "Quem é" + H2 "Uma visão de liderança que permanece" (gesto 1); direita parágrafos 17/1,7 e botão "Entrar em contato" 56px contornado. O primeiro parágrafo usa o gesto 2. Sem imagem (a Veridiana já está no palco acima). Padding 96/96.

## 11. Formatos, jornadas, proposta, rodapé

- **Formatos** (papel): 3 colunas, foto 3:2 P&B (hover: multiply vermelho .3), título Marcellus 32px, texto 16/1,6, "Solicitar proposta ↗" alinhado no fundo dos 3 cartões (`flex`). **Fotos:** Presencial `p08-plateia-mao`, Online **`p01-contato`** (ela falando diante de uma tela: coerente com "ao vivo para equipes distribuídas"; resolve o achado da foto errada), Imersão In Company `p07-conversa`. Cada CTA **seleciona o formato no formulário** (Online → Online) e rola até a proposta.
- **Jornadas** (papel, rebaixadas): H2 menor (`clamp(34px,3.6vw,52px)`), rótulo "Encontre sua jornada ↘". Seis linhas de **88 px** (miniatura P&B 64×44, título Marcellus 32px, "+"); acordeão nativo, só uma aberta; hover/foco: fundo `#990d1710` e título desloca 8px (0,3s). Sem banda animada. Numeração 01–06 em 13px tabular.
- **Proposta** (vermelho): desktop 2 colunas (H2 Marcellus `clamp(40px,4.6vw,68px)` e parágrafo à esq.; formulário à dir. com campos de **linha inferior** 1px papel 60%, texto 17px, altura 56). Celular: **1 coluna**; Nome, Empresa, E-mail, WhatsApp, Formato, Nº, Data/cidade em sequência; botão "Solicitar proposta agora" papel com texto vermelho 56px; aviso "A mensagem será aberta no WhatsApp…" 14px (não 12).
- **Rodapé** (preto): logo claro 140px; 4 grupos em 2×2 no celular; menos espaçamento; ≈ 520px.

## 12. Tipografia (hierarquia)

| Papel | Fonte | Desktop | Celular | Observação |
|---|---|---|---|---|
| Display (H1) | Marcellus 400 | `clamp(64px,9.2vw,132px)`/.98, ls −.045em | `15.5vw` (≈60px) | sem itálico sintetizado |
| H2 | Marcellus 400 | `clamp(34px,4.4vw,68px)`/1,04, ls −.03em, `text-wrap:balance` | 36px/1,08 | |
| H3 / pilar / formato | Marcellus 400 | `clamp(26px,2.6vw,44px)`/1,1 | 28px | |
| Número da hero | Marcellus | `clamp(40px,4.6vw,68px)` | 40px | |
| Lead | Geist 400 | `clamp(19px,1.7vw,24px)`/1,5 | 18px | |
| Texto | Geist 400 | 17/1,65 | 16/1,6 | mínimo 14px |
| Citação | Geist 400 | `clamp(26px,2.4vw,36px)`/1,45 (destaque), 17 (curtas) | 22 / 17 | **aspas sans** |
| Rótulo | Geist 400 | 12px, .19em, uppercase | 12px | |
| Autoria | Geist 500 | 17 + 14 (cargo) | 16 + 14 | |

Ênfase por cor (vermelho `#990d17` no papel, `#f1656b` no preto) ou quebra, **não por itálico**. Largura de leitura ≤ 62ch. Marcellus só peso 400 (carregada). Contraste ≥ 4,5:1 em texto corrido; sobre vídeo/foto, sempre com o degradê local do `shade`.

## 13. Etapas sugeridas (um commit por etapa)

0. Base: merge de `home-v3-codex-20261209`.
1. Infra de prints headless (1440/1920/768/390; rolagem a cada 700px; movimento reduzido).
2. Tokens (cores, tipografia, easings) e copiar `assets-v3/` para `dist/assets/home-v3/`.
3. Hero + faixa de números (vidro escuro) + faixa de fotos contínua.
4. Clientes + notebook (botão de som permanente).
5. Viver (retrato sticky inteiro, pilares x momentos, trilho de leitura, celular em trilho).
6. Depoimentos (sem repetição, grupos).
7. Palcos de 2026 (capas P&B, 6 visíveis, trilho no celular).
8. Formatos (foto certa, CTA preenche formato) + jornadas (88px).
9. Assinatura (palco fixo, um rosto, retrato no chão) + bio.
10. Proposta (1 coluna no celular) + rodapé.
11. Polimento por print e tag `home-v3-AAAAMMDD`.

## 14. O que CORTAR (checklist)

- Caixa de vidro clara dos números e o `margin-top:-168px`; o `ed-passage-light` e o trecho de ~540 px sem conteúdo.
- Banda "flowing" das jornadas (hover) e qualquer hover que cubra texto.
- Zoom de 125% do retrato; "dois rostos" na assinatura (as 3 fotos de palco com rosto e telão com texto).
- Falas repetidas (Maxwell curto; Syr dentro do completo).
- Lista longa de autores como bloco; vira faixa/linha única.
- `saturate(.7)` em fotos: tudo P&B; sem foto colorida na home.
- Itálico sintetizado (Cavalheri, ênfases).
- Aspas serifadas.
- Efeito "digitar" fora dos 2 lugares definidos; palavras acendendo em mais de 1 trecho por seção.
- Banda de números com contagem em "60 min / +15 / 100%".

## 15. Aceite visual (para o print de cada marco)

- Primeira tela 1440×900 e 1920×1080: nome, texto, botão **e faixa de números** visíveis juntos; nenhuma parte "vazia" > 0,5 tela em qualquer rolagem de 100px.
- 390×844: botão e faixa 2×2 na primeira tela; zero texto cortado ("Cavalheri" inclusive); sem rolagem horizontal da página.
- Notebook: ao parar a rolagem com a tela visível, o botão "Assistir com som ↗" está visível; clicar liga o som.
- Retrato da seção vermelha inteiro em 768, 1024 e 1440; assinatura com um rosto só.
- Todas as fotos P&B, sem serrilhado a 2× (arquivos de `assets-v3/` já em 1800/1200 px).
- Movimento reduzido: página inteira legível e sem animação; sem salto ao alternar.
- Altura total dentro da meta (seção 2).

## 16. Pendências para o Coord / Revisão (não bloqueiam o Design)

1. Números e frases de risco mantidos como estão: 20 milhões, 300+, 10.000+, 30 mil horas, 60 min / +15 / 100% (e "Gallup 70%", "94º entre 184 países", frases no texto dos momentos).
2. Capa do álbum Sicredi exibe a marca "CoopMov": confirmar identidade do evento.
3. As fotos P&B da faixa vêm de arquivos que o site já usava (`fotos/*.jpg`, `curated/*`, `palco.jpg`, `plateia.jpg`, `albuns/*`); a Solito só tem 1367 px (única foto ≥1000 px com ela legível), a AgroNitro é plano amplo (as com rosto têm 607–1200 px de largura).
4. Retrato `hero-cover-portrait.png` é a única foto de estúdio; manter.
5. Não usei imagem gerada. Nenhuma imagem de terceiros.
