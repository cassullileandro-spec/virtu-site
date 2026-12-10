#!/bin/bash
# Curadoria P&B padronizada da home v3 (Design). Rodar na raiz do worktree: bash qa/home-v3-agente/tratar-fotos.sh
# Origem: dist/assets (somente leitura). Saída: qa/home-v3-agente/assets-v3/ (copiar para dist/assets/home-v3/).
# Tratamento único: recorte 3:2 -> cinza -> contraste leve + curva (preto levantado 2%, branco 96%) -> webp q80.
set -e
A=dist/assets; O=qa/home-v3-agente/assets-v3; T=$(mktemp -d)
# tratar <origem> <saida.webp> <largura-saida> <fx> <fy>   (fx/fy = posição do recorte 0..1)
tratar(){ src="$1"; out="$2"; ow="$3"; fx="$4"; fy="$5"; oh=$((ow*2/3))
  ffmpeg -y -loglevel error -i "$src" -vf "crop='if(gte(iw/ih,1.5),ih*1.5,iw)':'if(gte(iw/ih,1.5),ih,iw/1.5)':'(iw-out_w)*$fx':'(ih-out_h)*$fy',scale='min($ow,iw)':-2:flags=lanczos,format=gray,eq=contrast=1.07:gamma=1.02,curves=all='0/0.02 0.5/0.5 1/0.96',format=rgb24" -frames:v 1 "$T/x.png"
  cwebp -quiet -q 80 -m 6 "$T/x.png" -o "$O/$out"; echo "$out $(sips -g pixelWidth -g pixelHeight "$O/$out" | awk '/pixel/{printf $2" "}')"; }
# Faixa de fotos (carrossel contínuo): 10 fotos, 1800x1200
tratar $A/fotos/contato-hero.jpg palcos/p01-contato.webp 1800 .5 .5
tratar $A/fotos/empresas-hero.jpg palcos/p02-empresas.webp 1800 1 .5
tratar $A/curated/stage-1105.webp palcos/p03-vermelho-perto.webp 1800 .5 .5
tratar $A/palco.jpg palcos/p04-palco-luz.webp 1800 .5 .5
tratar $A/fotos/oficina-turma.jpg palcos/p05-turma.webp 1800 .05 .5
tratar $A/curated/stage-363.webp palcos/p06-salao-luzes.webp 1800 .5 .5
tratar $A/fotos/trabalhe-hero.jpg palcos/p07-conversa.webp 1800 .9 .5
tratar $A/fotos/palestra-influencia-real.jpg palcos/p08-plateia-mao.webp 1800 .27 .5
tratar $A/plateia.jpg palcos/p09-plateia.webp 1800 .5 .5
tratar $A/curated/stage-91.webp palcos/p10-compromisso.webp 1800 1 .5
# Capas dos 11 álbuns (uma por evento, Veridiana legível, mesmo tratamento), 1200x800
R=$A/reference/palestra/albuns
tratar $R/felice/03.webp albuns/felice.webp 1200 .5 .5
tratar $R/copercampos/02.webp albuns/copercampos.webp 1200 .5 .5
tratar $R/tributo/06.webp albuns/tributo.webp 1200 .5 .5
tratar $R/solito/06.webp albuns/solito.webp 1200 .5 .5
tratar $R/agronitro/01.webp albuns/agronitro.webp 1200 .5 .5
tratar $R/grazziotin/06.webp albuns/grazziotin.webp 1200 .5 .5
tratar $R/zmp/02.webp albuns/zmp.webp 1200 .5 .22
tratar $R/unimed/01.webp albuns/unimed.webp 1200 .5 .72
tratar $R/sicredi/02.webp albuns/sicredi.webp 1200 .5 .5
tratar $R/bomfuturo/02.webp albuns/bomfuturo.webp 1200 .5 .5
tratar $R/tjac/02.webp albuns/tjac.webp 1200 .5 .5
rm -rf "$T"
