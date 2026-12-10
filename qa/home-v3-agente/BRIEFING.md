# Home Virtù · versão 3 (cartão #66) · briefing do Coord-Clientes

Cliente: Veridiana Cavalheri (Virtù). Quem pediu: Leandro (único aprovador). Só a HOME (`dist/index.html` e seus arquivos `home-*.css/js`); nenhuma outra página.

## O que o Leandro disse (21:55, citação)
"Tá muito ruim ainda algumas coisas, aquela parte dos números pode subir antes. Tem muita coisa estranha, faz uma versão nova pra mim, sempre pensa nos efeitos e tudo mais."
Antes: "tem que ser algo foda pra uma palestrante, ela tem uma empresa disso"; "design nível máximo"; "a copy já está aprovada"; "nível awards"; "ela tem que ficar encantada"; "não quero que o site fique todo emperiquitado, que é feio".

## Pedidos dele ao longo do dia (conversa do Codex, 09/12)
- Abertura pelo V (preload vermelho, logo Virtù branca vira máscara do vídeo, o V abre e vira a tela toda): GOSTOU. Manter. Sem botão de "pular abertura".
- Vídeo preto e branco da Veridiana no hero: GOSTOU. Manter. Números em seguida, "no estilo do site", com efeito de vidro sobre o vídeo (não seção branca solta); "mergulhar" no vídeo/imagem na transição; sem trecho vazio.
- Carrossel de fotos: rolagem infinita, no mínimo 3 fotos lado a lado, sem pausa nem setas, sem espaço entre ele e a faixa dos números, fotos de ALTA QUALIDADE (nada pixelado), imponentes e recentes, padronizadas (curadoria); o Figma tem a página "Acervo · Fotos de eventos" (~1.600 camadas) e há fotos em `~/Documents/Trabalho/Clientes/Veridiana/Fotos palestras (Drive)/` (203 classificadas).
- Logos de clientes ("liderança transformada em..."): "como estão tá ok".
- Vídeo da palestra: efeito de rolagem em que o notebook (MacBook) abre e a tela acende e o vídeo começa. Barra tipo navegador Apple com efeito de vidro SOBRE o vídeo, sem barra de pesquisa.
- "O que o seu público vai viver": diagramação clara; Veridiana grande, parada (sticky) no lado direito e as informações rolando; numeração sem repetir 1-2-3 e depois 1-2-3-4-5-6 (deixar claro o que é pilar e o que é momento); quando acaba o texto a página continua.
- Depoimentos: padrão único de fonte/tamanho; aspas SEM fonte serifada (usar a sans); agrupar texto com texto e vídeo com vídeo; vídeos horizontais e verticais organizados.
- "Onde Veridiana esteve": ele gostou. Formatos de palestra: gostou. "Visão de liderança permanece": efeito bom; Veridiana flutuando e cortada NÃO ficou bonito.
- Movimento: palavras aparecendo conforme rola, frases digitadas, fluidez. Referências que ele mandou: jordigarreta.com, meermohsin.me (hero com rosto da Veridiana e nome passando atrás, fotos de palestras mescladas), jjettas.com (movimento e narrativa), piangers.com (hero de palestrante), reactbits.dev e transitions.dev.
- Tipografia: serifadas = Marcellus (local). Vermelho oficial. Fotos de palestra em preto e branco.
- Gostou da home antiga na parte que separava as informações sobre palestras: trazer essa clareza de volta.

## O que fazer agora (feedback sobre a v2)
1. Subir a seção de números: logo depois da abertura, sobre o final do vídeo do hero (sem a longa passagem/espaço vazio de ~540 px).
2. Rever o ritmo entre as seções; tirar o que ficou pesado ou estranho; poucos elementos disputando atenção; efeitos desenhados junto com o layout (a rolagem conduz as animações).
3. No celular a home chegava a ~23 mil px: encurtar (depoimentos e eventos eram 11 telas).
4. Corrigir o que a auditoria achou: botão "Online" chegando com "Presencial"; vídeo mudo sem destaque do botão de som; retrato cortado em 768 px; dois rostos grandes competindo na assinatura; depoimentos repetidos.
Documentos de apoio (somente leitura): `qa/audit-home-20261209/relatorio.md`, `qa/bibliotecas-motion-20261209/analise.md` (e `index.html` do catálogo), prints da v2 em `qa/home-refinada-20261209/`, e a conversa do Codex citada pelo Chefe.

## MANTER (o que já funciona)
Abertura pelo V; vídeo P&B do hero; retrato sticky e nome em movimento; vermelho oficial; Marcellus local; logos; "Onde Veridiana esteve"; formatos; formulário/WhatsApp (Online seleciona Online); preferência de movimento reduzido.

## REGRAS (não negociáveis)
- COPY APROVADA: não alterar nenhum texto. Pode mudar ordem, composição, tipografia, tamanho, efeito. Se um texto atrapalhar o design, NÃO mude: anote e me diga.
- Elementos de marca só os que já existem (Figma `DtC8cjFITfeoEF3ejiVW8D`, materiais, fotos reais da Veridiana). Não inventar logo, cliente, depoimento nem número. Não usar imagem copiada de outro site.
- Números e frases a revisar (NÃO mudar; Coord leva à Revisão): "20 milhões visualizações/mês nas redes", "300+ projetos", "10.000+ líderes", "30 mil horas", "mais de 300 projetos", "60 min / +15 autores / 100% customizada". Os materiais divergem (20/25/30 mil horas; 300/400/1.000 projetos). Na seção de números use exatamente o que já está na home.
- Imagens novas, se precisar: só pelo `gerar-imagem.sh` (ChatGPT), nunca pela ferramenta de imagem do OpenBot. Preferir fotos reais tratadas.
- Acessibilidade: movimento reduzido sem animação pesada, contraste, foco, vídeo com som só por ação do visitante.
- Desempenho: peso de imagens e vídeo controlado; nada de carregar tudo na abertura; sem travar em celular.
- Não ocupar o computador do Leandro: NADA de Computer Use nem de mexer no Chrome dele. Conferir com navegador sem janela (puppeteer-core headless; ver `qa/*.cjs` e `/Users/leandrocassulli/.npm/_npx/0f94ee7615faf582/node_modules/puppeteer-core`, Chrome em `/Applications/Google Chrome.app`).
- Git: trabalhar SÓ neste worktree: `/Users/leandrocassulli/Documents/Trabalho/Clientes/Veridiana/Site e materiais/site-virtu-home-v3` (branch `home-v3-agente`, a partir da tag `home-v2-20261209`). NÃO editar `.../site-virtu/` (o Codex do Leandro está trabalhando lá). Um commit por etapa com mensagem clara; cada versão entregue ganha tag `home-v3-AAAAMMDD` (próxima `home-v4-...`). Push só da BRANCH. NÃO publicar em gh-pages nem domínio. Só a home muda: `git diff --stat home-v2-20261209` não pode mostrar outras páginas.
- Entrega: prints desktop (1440 e 1920) e celular (390 e 768) das seções, com a rolagem em vários pontos e com movimento reduzido; arquivo de prévia local (caminho completo, abrindo por `python3 -m http.server` ou direto) e resumo do que mudou e do que ficou igual.

## Divisão
- Design: direção de arte e de movimento da v3 (ordem das seções, composição desktop e mobile, linha do tempo das animações por seção, escolha de fotos/curadoria padronizada, tratamento P&B, tipografia/hierarquia). Entrega `qa/home-v3-agente/DIRECAO-V3.md` (+ imagens de apoio) e manda ao Frontend e ao Coord.
- Frontend: implementa no worktree, em etapas com commits, conferindo com screenshots headless; começa pela infraestrutura de conferência (script de prints) e pela subida dos números enquanto a direção fecha.
- Coord-Clientes (eu): revisão, Revisão e Conformidade, Kanban e entrega ao Chefe.
