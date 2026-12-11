#!/bin/bash
# Copia os recortes do Design (WebP com alfa; rosto = mesmos pixels do original) e gera a plateia desfocada para dist/assets/palestra/.
# Rodar de novo quando o Design avisar que trocou os arquivos (mesmos nomes). Uso: bash qa/palestra/copiar-palestras.sh
set -e
cd "$(dirname "$0")/../.."
SRC=/Users/leandrocassulli/OpenBot/Shared/prints-virtu-lote1/direcao/palestras/assets-finais
OUT=dist/assets/palestra; mkdir -p "$OUT"
cp "$SRC/recorte-eu-estudio-vermelho.webp" "$OUT/eu-full.webp"
cp "$SRC/recorte-cinco-estudio-branco.webp" "$OUT/cinco-full.webp"
cp "$SRC/recorte-livro-antifraca.webp" "$OUT/livro-full.webp"
cwebp -quiet -q 80 -alpha_q 90 -resize 600 0 "$OUT/eu-full.webp" -o "$OUT/eu-600.webp"
cwebp -quiet -q 80 -alpha_q 90 -resize 600 0 "$OUT/cinco-full.webp" -o "$OUT/cinco-600.webp"
cwebp -quiet -q 82 -alpha_q 90 -resize 400 0 "$OUT/livro-full.webp" -o "$OUT/livro-400.webp"
# Plateia: padrão = feminina em cor (Anti Fraca _MG_2503). Alternativa de costas (Copercampos 1174), para trocar se a Revisão pedir:
#   PLATEIA=costas bash qa/palestra/copiar-palestras.sh      (ou PLATEIA=/caminho/de/outra-foto.jpg)
# Em qualquer caso só a versão DESFOCADA vai para o site; a original nítida nunca é copiada para dist/.
case "${PLATEIA:-feminina}" in
  feminina) PL=$(ls "$SRC"/plateia-feminina-cor-ORIGINAL*.jpg | head -1);;
  costas) PL="$SRC/../_fonte/src/plateia-costas-1174.jpg";;
  *) PL="$PLATEIA";;
esac
echo "plateia: $PL"
node qa/palestra/borrar-plateia.cjs "$PL" /tmp/plateia-borrada.png 1600 6
cwebp -quiet -q 70 /tmp/plateia-borrada.png -o "$OUT/plateia-borrada-1600.webp"
cwebp -quiet -q 70 -resize 800 0 /tmp/plateia-borrada.png -o "$OUT/plateia-borrada-800.webp"
ls -la "$OUT"

# ---- RODADA 2 (blocos internos; Design: direcao/palestras/rodada2/DIRECAO-RODADA2.md) ----
R2=/Users/leandrocassulli/OpenBot/Shared/prints-virtu-lote1/direcao/palestras/rodada2/assets-finais
if [ -d "$R2" ]; then
  for pair in "recorte-cinco-faixas-terno-branco:cinco-faixas" "recorte-cinco-cultura-terno-branco:cinco-cultura" "recorte-cinco-convite-colete-bege:cinco-convite"; do
    src="${pair%%:*}"; dst="${pair##*:}"
    cp "$R2/$src.webp" "$OUT/$dst-full.webp"
    cwebp -quiet -q 80 -alpha_q 90 -resize 600 0 "$OUT/$dst-full.webp" -o "$OUT/$dst-600.webp"
  done
  # EU-2 (convite da EU): foto ORIGINAL inteira dentro do arco, SEM recorte (versão refeita pelo Design); reduzida, nunca ampliada (1365 px de largura)
  cwebp -quiet -q 82 "$R2/foto-eu-convite-ORIGINAL-1365x2048.jpg" -o "$OUT/eu-convite-foto.webp"
  # plateias SEMPRE pré-desfocadas (os originais têm rostos/marcas de terceiros e nunca vão para dist/); o CSS soma o blur do Design por cima
  for pair in "plateia-de-costas-ORIGINAL-aplicar-blur-no-css:plateia-costas" "salao-luzes-celular-ORIGINAL-aplicar-blur-no-css:salao-luzes"; do
    src="${pair%%:*}"; dst="${pair##*:}"
    node qa/palestra/borrar-plateia.cjs "$R2/$src.jpg" /tmp/$dst.png 1200 8
    cwebp -quiet -q 70 /tmp/$dst.png -o "$OUT/$dst-borrado-1200.webp"
  done
fi
ls -la "$OUT"
