#!/usr/bin/env python3
"""
Gera a versão PÚBLICA do site "A Menina do Sótão" — só com os jogos
escolhidos — dentro da pasta site-publico/.

Uso:
    python3 tools/gerar-site-publico.py --jogos 1,2
    python3 tools/gerar-site-publico.py --jogos 1,2,3 --saida ../site-publico

O que o script faz:
  1. copia index.html, styles.css, script.js, config.js e assets/
  2. remove do script.js as seções dos jogos que NÃO serão publicados
     (e põe funções vazias no lugar, para nada quebrar)
  3. remove do index.html os <dialog> dos jogos não publicados e
     esconde os cartões deles na lista de jogos
  4. grava config.js com a lista de jogos publicada
  5. roda checagens (seções restantes, dialogs órfãos, links quebrados)

Depois é só publicar a pasta site-publico/ no GitHub Pages.
"""

import argparse
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

ARQUIVOS = ["index.html", "styles.css", "script.js", "config.js"]

RE_CABECALHO = re.compile(r"^   Jogo (\d+) · ")
RE_FIM_SECOES = re.compile(r"^/\* ===== FIM DAS SEÇÕES DE JOGO")

STUBS = {
    "open": "function openGame{n}() {{ /* jogo nao publicado nesta versao */ }}\n",
    "close": "function closeGame{n}() {{ /* jogo nao publicado nesta versao */ }}\n",
    "saved": "function updateGame{n}SavedButton() {{ /* jogo nao publicado nesta versao */ }}\n",
    "sync": "function syncGame{n}FromHash() {{ /* jogo nao publicado nesta versao */ }}\n",
}


def fatiar_secoes(script: str):
    """Devolve [(num_jogo, inicio, fim)] em linhas. Uma seção vai do
    cabeçalho do jogo até o início da próxima seção."""
    linhas = script.splitlines(keepends=True)
    inicios = []
    for i, linha in enumerate(linhas):
        m = RE_CABECALHO.match(linha)
        if not m:
            continue
        # sobe até a linha de abertura do comentario
        j = i
        while j > 0 and not linhas[j].startswith("/* ---"):
            j -= 1
        inicios.append((int(m.group(1)), j))

    # fim das secoes de jogo: o marcador explicito no script.js
    fim_util = len(linhas)
    for i, linha in enumerate(linhas):
        if RE_FIM_SECOES.match(linha):
            fim_util = i
            break
    if fim_util == len(linhas):
        raise SystemExit(
            "ERRO: marcador 'FIM DAS SEÇÕES DE JOGO' não encontrado em script.js.\n"
            "Sem esse marcador não dá para remover os jogos com segurança."
        )

    secoes = []
    for k, (num, inicio) in enumerate(inicios):
        if k + 1 < len(inicios):
            fim = inicios[k + 1][1]
        else:
            fim = fim_util
        secoes.append((num, inicio, fim))
    return linhas, secoes


def gerar(jogos_publicos, saida: Path) -> None:
    jogos_publicos = [str(j).strip() for j in jogos_publicos if str(j).strip()]
    publicos = set(jogos_publicos)

    # Se a pasta de destino ja existe, NAO apaga o .git (histórico do
    # repositório público). Só limpa os arquivos que o build gerencia.
    if saida.exists():
        gerenciados = ["index.html", "styles.css", "script.js", "config.js", "assets"]
        for nome in gerenciados:
            alvo = saida / nome
            if alvo.is_dir():
                shutil.rmtree(alvo)
            elif alvo.exists():
                alvo.unlink()
        (saida / ".git").mkdir(exist_ok=True)
    saida.mkdir(parents=True, exist_ok=True)

    for arquivo in ARQUIVOS:
        origem = ROOT / arquivo
        if origem.exists():
            shutil.copy2(origem, saida / arquivo)
    # copia as imagens MAS NAO a pasta "livro" (arte do livro, fica so no
    # repositorio privado)
    shutil.copytree(
        ROOT / "assets",
        saida / "assets",
        ignore=shutil.ignore_patterns("livro"),
    )

    # --- script.js -------------------------------------------------------
    script = (saida / "script.js").read_text(encoding="utf-8")
    linhas, secoes = fatiar_secoes(script)
    removidos = [num for num, _, _ in secoes if str(num) not in publicos]

    # remove de tras para frente para nao invalidar as posicoes
    for num, inicio, fim in reversed(secoes):
        if str(num) in publicos:
            continue
        stubs = "".join(STUBS[chave].format(n=num) for chave in ("open", "close", "saved", "sync"))
        linhas[inicio:fim] = [f"/* Jogo {num} removido da versao publica */\n", stubs, "\n"]

    (saida / "script.js").write_text("".join(linhas), encoding="utf-8")

    # --- index.html ------------------------------------------------------
    html = (saida / "index.html").read_text(encoding="utf-8")
    for num in removidos:
        html = re.sub(
            rf'\n  <dialog class="game-dialog" id="game{num}".*?</dialog>\n',
            "\n",
            html,
            flags=re.DOTALL,
        )
        html = re.sub(
            rf'(<a class="game-card[^>]*data-game="{num}"[^>]*)(>)',
            r'\1 hidden data-jogo-oculto="1">',
            html,
        )

    if removidos:
        nota = (
            '<p class="section-note"><svg class="icon" aria-hidden="true">'
            '<use href="#i-heart"></use></svg> Mais jogos em breve — esta versão mostra '
            'apenas os jogos publicados.</p>'
        )
        ancora = '      <p class="section-note">'
        if ancora in html:
            html = html.replace(ancora, "      " + nota + "\n" + ancora, 1)
    (saida / "index.html").write_text(html, encoding="utf-8")

    # --- config.js -------------------------------------------------------
    (saida / "config.js").write_text(
        "/* Versao publica gerada por tools/gerar-site-publico.py */\n"
        "window.LELI_CONFIG = {\n"
        f"  jogosPublicos: [{', '.join(repr(j) for j in jogos_publicos)}]\n"
        "};\n",
        encoding="utf-8",
    )

    # --- checagens -------------------------------------------------------
    print(f"✅ Versão pública gerada em: {saida}")
    print(f"   Jogos publicados: {', '.join(jogos_publicos)}")
    print(f"   Jogos removidos:  {', '.join(str(n) for n in removidos) or '(nenhum)'}")
    tamanho = sum(f.stat().st_size for f in saida.rglob('*') if f.is_file()) / 1024 / 1024
    print(f"   Tamanho da pasta: {tamanho:.1f} MB")

    erros = []
    script_final = (saida / "script.js").read_text(encoding="utf-8")
    _, secoes_final = fatiar_secoes(script_final)
    restantes = sorted(num for num, _, _ in secoes_final)
    esperados = sorted(int(j) for j in publicos)
    if restantes != esperados:
        erros.append(f"seções no script: {restantes} (esperado {esperados})")

    html_final = (saida / "index.html").read_text(encoding="utf-8")
    for num in removidos:
        if f'id="game{num}"' in html_final:
            erros.append(f"dialog do jogo {num} ainda no HTML")
        if f"'game{num}'" in script_final and num in publicos:
            erros.append(f"referência ao dialog do jogo {num} no script")

    for arquivo in ("index.html", "styles.css", "script.js", "config.js"):
        if not (saida / arquivo).exists():
            erros.append(f"arquivo ausente: {arquivo}")

    if (saida / "assets" / "livro").exists():
        erros.append("a pasta assets/livro (arte do livro) foi copiada para a versão pública")

    for ref in re.findall(r'(?:src|href)="([^"?#]+)(?:\?[^"#]*)?(?:#[^"]*)?"', html_final):
        if ref.startswith(("http://", "https://", "data:", "mailto:", "#")):
            continue
        if not (saida / ref).exists():
            erros.append(f"HTML aponta para arquivo inexistente: {ref}")

    if erros:
        print("\n⚠️  Problemas encontrados:")
        for erro in erros:
            print("   -", erro)
        sys.exit(1)
    print("   Checagens: tudo certo ✅")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--jogos", default="1,2", help="números dos jogos públicos (ex.: 1,2)")
    ap.add_argument("--saida", default=str(ROOT / "site-publico"), help="pasta de saída")
    args = ap.parse_args()

    jogos = [j for j in args.jogos.replace(" ", "").split(",") if j]
    gerar(jogos, Path(args.saida).resolve())


if __name__ == "__main__":
    main()
