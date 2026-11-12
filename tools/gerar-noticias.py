#!/usr/bin/env python3
"""
Gera um feed RSS das novidades do projeto "A Menina do Sótão".

Por que: o feed oficial do GitHub (…/commits/main.atom) NÃO funciona para
repositório PRIVADO sem autenticação — e o widget de RSS do start.me não
faz login. Então geramos o nosso feed a partir do histórico do Git.

Uso:
    python3 tools/gerar-noticias.py
    python3 tools/gerar-noticias.py --limite 30 --saida ~/Documentos/Pessoal/menina-do-sotao-noticias/noticias.xml
    python3 tools/gerar-noticias.py --abrir          # abre no navegador ao final

O arquivo gerado é um RSS 2.0 simples, que funciona em qualquer leitor
(start.me, Feedly, Inoreader, etc.).
"""

import argparse
import html
import os
import subprocess
import sys
import webbrowser
from datetime import datetime, timezone
from email.utils import format_datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# Commits com estas palavras no título são ESCONDIDOS do feed público
# (proteção: se alguém commitar algo sensível por engano).
PALAVRAS_SENSIVEIS = (
    "chave", "token", "secret", "senha", "password", "api_key", "apikey",
    "private key", "credential",
)

TITULO_FEED = "A Menina do Sótão — novidades do projeto"
LINK_PROJETO = "https://github.com/Myttoz/menina-do-sotao"
DESCRICAO_FEED = (
    "Atualizações do site de jogos terapêuticos “A Menina do Sótão”, "
    "baseado no livro de Helenice Aredes."
)


def git_log(limite: int):
    """Lê o histórico: hash | data ISO | autor | assunto"""
    formato = "%H%x1f%aI%x1f%an%x1f%s"
    try:
        saida = subprocess.run(
            ["git", "log", f"-{limite * 3}", f"--pretty=format:{formato}", "--no-merges"],
            cwd=ROOT, capture_output=True, text=True, check=True,
        ).stdout
    except subprocess.CalledProcessError as exc:
        sys.exit(f"ERRO ao ler o histórico do Git: {exc.stderr.strip()}")

    itens = []
    for linha in saida.splitlines():
        partes = linha.split("\x1f")
        if len(partes) != 4:
            continue
        hash_, data, autor, assunto = partes
        if any(palavra in assunto.lower() for palavra in PALAVRAS_SENSIVEIS):
            continue
        itens.append((hash_, data, autor, assunto))
        if len(itens) >= limite:
            break
    return itens


def gerar(saida: Path, limite: int) -> str:
    itens = git_log(limite)
    agora = datetime.now(timezone.utc)

    partes = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" '
        'xmlns:atom="http://www.w3.org/2005/Atom">',
        "<channel>",
        f"  <title>{html.escape(TITULO_FEED)}</title>",
        f"  <link>{html.escape(LINK_PROJETO)}</link>",
        f"  <description>{html.escape(DESCRICAO_FEED)}</description>",
        f"  <language>pt-BR</language>",
        f"  <lastBuildDate>{format_datetime(agora)}</lastBuildDate>",
        "  <generator>tools/gerar-noticias.py</generator>",
        '  <atom:link href="https://myttoz.github.io/menina-do-sotao-noticias/noticias.xml" '
        'rel="self" type="application/rss+xml"/>',
        "  <ttl>60</ttl>",
    ]

    for hash_, data, autor, assunto in itens:
        try:
            dt = datetime.fromisoformat(data)
        except ValueError:
            dt = agora
        link = f"{LINK_PROJETO}/commit/{hash_}"
        partes += [
            "  <item>",
            f"    <title>{html.escape(assunto)}</title>",
            f"    <link>{html.escape(link)}</link>",
            f"    <guid isPermaLink=\"false\">{hash_}</guid>",
            f"    <pubDate>{format_datetime(dt)}</pubDate>",
            f"    <dc:creator>{html.escape(autor)}</dc:creator>",
            f"    <dc:date>{dt.isoformat()}</dc:date>",
            f"    <description>{html.escape(assunto)}</description>",
            "  </item>",
        ]

    partes += ["</channel>", "</rss>", ""]
    conteudo = "\n".join(partes)

    saida.parent.mkdir(parents=True, exist_ok=True)
    saida.write_text(conteudo, encoding="utf-8")
    return conteudo


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--limite", type=int, default=20, help="quantas novidades no feed")
    ap.add_argument("--saida", default=str(ROOT / "noticias.xml"), help="arquivo a escrever")
    ap.add_argument("--abrir", action="store_true", help="abre o feed no navegador ao final")
    args = ap.parse_args()

    saida = Path(args.saida).expanduser().resolve()
    gerar(saida, args.limite)

    print(f"✅ Feed gerado: {saida}")
    print(f"   {saida.stat().st_size // 1024} KB")
    print()
    print("Próximos passos:")
    print("  1. Crie um repositório PÚBLICO (ex.: menina-do-sotao-noticias)")
    print(f"  2. Copie o arquivo para lá:  cp {saida} <pasta-do-repo>/noticias.xml")
    print("  3. No start.me, use o widget RSS com o endereço do arquivo")
    print("     https://myttoz.github.io/menina-do-sotao-noticias/noticias.xml")

    if args.abrir:
        webbrowser.open(saida.as_uri())


if __name__ == "__main__":
    main()
