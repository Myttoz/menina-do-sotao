#!/usr/bin/env bash
set -e
PROJETO="$HOME/Documentos/Pessoal/menina-do-sotao"
PUBLICO="$HOME/Documentos/Pessoal/menina-do-sotao-site"

echo "=== 1/3: salvando no projeto privado ==="
cd "$PROJETO"
git add -A
git commit -m "Atualização $(date +%Y-%m-%d)" || echo "(nada para commitar)"
git push origin main

echo "=== 2/3: regerando o site público (jogos 1 e 2) ==="
python3 tools/gerar-site-publico.py --jogos 1,2 --saida "$PUBLICO"

echo "=== 2b/3: gerando o feed de releases e copiando para o site público ==="
python3 tools/gerar-feed.py
cp -f releases.rss releases.xml "$PUBLICO/"

echo "=== 3/3: enviando o site público ==="
cd "$PUBLICO"
git add .
git commit -m "Atualiza o site público" || echo "(nada para commitar)"
git push origin main

echo ""
echo "✅ Tudo sincronizado: backup privado + site público + GitHub Pages"
