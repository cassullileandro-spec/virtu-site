#!/bin/bash
# Copia/gera os arquivos das composições do Design (Shared/.../sobre-composicoes) para dist/assets/sobre/.
# Rodar de novo quando o Design trocar um recorte (mesmos nomes). Recortes: cópia fiel (rosto = mesmos pixels) + versão 800 px só para tela 1x.
set -e
S=/Users/leandrocassulli/OpenBot/Shared/prints-virtu-lote1/direcao/sobre-composicoes
A="$(cd "$(dirname "$0")/../.." && pwd)/dist/assets/sobre"
for id in 522 258 551 538 512 584; do
  cp "$S/recortes/recorte-$id.webp" "$A/vx-$id-full.webp"
  w=$(sips -g pixelWidth "$A/vx-$id-full.webp" | awk '/pixelWidth/{print $2}')
  cwebp -quiet -q 80 -alpha_q 90 -resize 800 0 "$A/vx-$id-full.webp" -o "$A/vx-$id-800.webp"
  echo "recorte $id: ${w}px"
done
cwebp -quiet -q 78 -resize 2400 0 "$S/fundos/fundo-1176.jpg" -o "$A/vx-fundo-1176-2400.webp"
cwebp -quiet -q 76 -resize 1200 0 "$S/fundos/fundo-1176.jpg" -o "$A/vx-fundo-1176-1200.webp"
cwebp -quiet -q 78 -resize 1600 0 "$S/fundos/fundo-1175.jpg" -o "$A/vx-fundo-1175-1600.webp"
cwebp -quiet -q 76 -resize 900 0 "$S/fundos/fundo-1175.jpg" -o "$A/vx-fundo-1175-900.webp"
