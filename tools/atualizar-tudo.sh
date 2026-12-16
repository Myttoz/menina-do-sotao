#!/usr/bin/env bash
set -e
PROJETO="$HOME/Documentos/Pessoal/menina-do-sotao"

echo "=== 1/3: configuracao publica (jogos 1 e 2) + feed de releases ==="
cd "$PROJETO"
sed -i "s/jogosPublicos: .*/jogosPublicos: ['1', '2']/" config.js
python3 tools/gerar-feed.py

echo "=== 2/3: commit + push (repo unico menina-do-sotao) ==="
git add -A
git commit -m "Atualizacao $(date +%Y-%m-%d) (publicacao: jogos 1 e 2)" || echo "(nada para commitar)"
git push origin main

echo ""
echo "✅ Publicado com jogos 1 e 2 (GitHub Pages atualiza em ~1 min)."
echo "   Offline completo: edite config.js local para os 8 jogos (sem commitar)."
echo "   Nova versao: git tag -a vX.Y.Z -m vX.Y.Z && git push origin vX.Y.Z"
echo "   depois rode o atualizarmenina de novo para o feed incluir a versao."
