#!/usr/bin/env bash
# Compatibilidade: o fluxo antigo via tools/atualizar-tudo.sh agora é scripts/uplivro.
PROJETO="$(cd "$(dirname "$0")/.." && pwd)"
exec "$PROJETO/scripts/uplivro" "$@"
