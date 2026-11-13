#!/usr/bin/env python3
"""
Gera a proposta comercial em PDF (2 páginas, A4) do projeto
"A Menina do Sótão".

Os valores vêm da MESMA fonte da planilha (tools/gerar-planilha.py),
então proposta e orçamento nunca divergem.

    python3 tools/gerar-proposta-pdf.py
    python3 tools/gerar-proposta-pdf.py --cliente "Nome" --preco 8900 --email eu@email.com
"""

import argparse
import importlib.util
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from pdf_min import (  # noqa: E402
    A4_H, A4_W, BRANCO, CREME, CINZA, Documento, OURO, OURO_ESCURO, PLUM, PLUM_CLARO, PRETO, VERDE,
)

ROOT = Path(__file__).resolve().parent.parent
SAIDA = ROOT / "proposta-menina-do-sotao.pdf"

spec = importlib.util.spec_from_file_location("planilha", ROOT / "tools" / "gerar-planilha.py")
planilha = importlib.util.module_from_spec(spec)
spec.loader.exec_module(planilha)
PACOTES = planilha.PACOTES

MARGEM = 48
LARG = A4_W - 2 * MARGEM

JOGOS = [
    ("1", "Quem sou eu?", "Autorretrato: o que torna a criança única."),
    ("2", "O que eu preciso agora?", "A necessidade emocional do momento."),
    ("3", "A chave do sótão", "4 níveis de intimidade: quem entra até onde."),
    ("4", "O que tem em meu sótão?", "A caixinha do sótão: o que mora em mim."),
    ("5", "Recadinho do Coração", "Recados de carinho e agradecimento, para entregar."),
    ("6", "Quais são meus dragões?", "Nomear e dar tamanho aos problemas."),
    ("7", "Como derrotar meus dragões?", "Tabuleiro com cartas de desafio."),
    ("8", "Caixa de ferramentas", "O que guardar para se acalmar e ganhar coragem."),
]

INCLUIDOS = [
    "Os 8 jogos da Atividade 1 a 8 do ebook, prontos e testados",
    "Design próprio, na paleta e no clima do livro (sem template genérico)",
    "Ilustrações: as artes originais do livro + ilustrações novas no mesmo estilo",
    "Site responsivo: celular, tablet e computador (360 px a 1440 px)",
    "Acessibilidade: botões grandes, modo calmo, fonte ampliável, leitura de tela",
    "Recadinhos do Coração com página de impressão pronta para presentear",
    "Publicação com HTTPS e domínio próprio no nome da editora",
    "Manual de uso da psicóloga + treinamento em vídeo gravado",
    "3 meses de suporte e ajustes de conteúdo",
    "Os arquivos e o histórico do projeto ficam com a editora",
]

DIFERENCIAIS = [
    "Sem app para instalar: abre no navegador e pode ficar na tela inicial.",
    "Funciona offline e sem servidor: os dados ficam no próprio aparelho.",
    "Sem rastreamento, sem propaganda e sem banco de dados: nada é coletado.",
    "Aguenta muitas crianças ao mesmo tempo (site estático servido por CDN).",
    "Feito em cima do seu livro: cada jogo é a atividade correspondente.",
]

PASSOS = [
    ("1", "Aprovação desta proposta e escolha do plano"),
    ("2", "Entrada de 50% e início (até 3 dias úteis)"),
    ("3", "Publicação no domínio dela + treinamento em vídeo"),
    ("4", "Entrega com ajustes inclusos e 3 meses de suporte"),
]


def cabecalho(doc, titulo, subtitulo, direita):
    doc.retangulo(0, A4_H - 118, A4_W, 118, cor=PLUM)
    doc.texto(MARGEM, A4_H - 52, titulo, tam=19, negrito=True, cor=BRANCO)
    doc.texto(MARGEM, A4_H - 74, subtitulo, tam=10.5, cor=(226, 206, 236))
    y = A4_H - 38
    for linha in direita:
        doc.texto_direita(A4_W - MARGEM, y, linha, tam=9, cor=(214, 190, 226))
        y -= 12


def bloco_titulo(doc, y, titulo, cor=PLUM):
    doc.texto(MARGEM, y, titulo, tam=12, negrito=True, cor=cor)
    doc.linha(MARGEM, y - 7, A4_W - MARGEM, y - 7, cor=(226, 214, 232))
    return y - 22


def quebra(texto, largura, tam):
    max_chars = max(8, int(largura / (tam * 0.50)))
    palavras, linhas, atual = texto.split(), [], ""
    for palavra in palavras:
        if len(atual) + len(palavra) + 1 <= max_chars:
            atual = f"{atual} {palavra}".strip()
        else:
            if atual:
                linhas.append(atual)
            atual = palavra
    if atual:
        linhas.append(atual)
    return linhas or [""]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cliente", default="Helênice Aredes")
    ap.add_argument("--contato", default="Myttoz")
    ap.add_argument("--email", default="")
    ap.add_argument("--preco", type=float, default=8900)
    ap.add_argument("--entrada", type=float, default=50)
    ap.add_argument("--mensalidade", type=float, default=149)
    ap.add_argument("--validade", type=int, default=15)
    args = ap.parse_args()

    doc = Documento(titulo="Proposta - Site de jogos terapeuticos A Menina do Sotao", autor=args.contato)

    # =========================================================== PAGINA 1 ===
    doc.pagina()
    cabecalho(
        doc,
        "Site de jogos terapêuticos",
        "“A Menina do Sótão” - 8 jogos baseados nas atividades do ebook",
        ["Proposta comercial", f"válida por {args.validade} dias", "novembro de 2026"],
    )

    y = A4_H - 145

    # PARA / O QUE É
    doc.retangulo(MARGEM, y - 96, LARG, 96, cor=CREME, borda=(226, 214, 232))
    doc.texto(MARGEM + 14, y - 20, "PARA", tam=8, negrito=True, cor=PLUM_CLARO)
    doc.texto(MARGEM + 14, y - 36, args.cliente, tam=11, negrito=True, cor=PRETO)
    doc.texto(MARGEM + 14, y - 50, "Autora do livro - uso com a psicóloga", tam=8.5, cor=CINZA)

    doc.texto(MARGEM + 250, y - 20, "O QUE É", tam=8, negrito=True, cor=PLUM_CLARO)
    for i, linha in enumerate([
        "Um site com 8 jogos terapêuticos, um para cada atividade do ebook.",
        "A criança usa sozinha, no celular, no tempo dela. Funciona offline",
        "e não guarda nada fora do próprio aparelho.",
    ]):
        doc.texto(MARGEM + 250, y - 36 - i * 13, linha, tam=9, cor=PRETO)
    y -= 114

    # O QUE ESTÁ INCLUÍDO
    y = bloco_titulo(doc, y, "O QUE ESTÁ INCLUÍDO NA ENTREGA")
    for item in INCLUIDOS:
        doc.retangulo(MARGEM + 5, y - 2.5, 5.5, 5.5, cor=VERDE)
        doc.texto(MARGEM + 18, y, item, tam=9.2, cor=PRETO)
        y -= 14
    y -= 10

    # OS 8 JOGOS
    y = bloco_titulo(doc, y, "OS 8 JOGOS (TODOS JÁ PRONTOS)")
    for num, titulo, desc in JOGOS:
        doc.retangulo(MARGEM, y - 11, 17, 14, cor=OURO, borda=OURO_ESCURO)
        doc.texto_centrado(MARGEM + 8.5, y - 6.5, num, tam=8.5, negrito=True, cor=PLUM)
        doc.texto(MARGEM + 24, y, titulo, tam=9.2, negrito=True, cor=PLUM)
        doc.texto(MARGEM + 205, y, desc, tam=8.6, cor=CINZA)
        y -= 16
    y -= 10

    # POR QUE FUNCIONA
    y = bloco_titulo(doc, y, "POR QUE ESTE SITE FUNCIONA")
    for item in DIFERENCIAIS:
        doc.retangulo(MARGEM + 5, y - 2.5, 5.5, 5.5, cor=OURO_ESCURO)
        doc.texto(MARGEM + 18, y, item, tam=9, cor=PRETO)
        y -= 14
    y -= 8

    # CONDIÇÕES
    y = bloco_titulo(doc, y, "CONDIÇÕES")
    condicoes = [
        f"Esta proposta vale por {args.validade} dias e pode ser ajustada no escopo antes do início.",
        "Ajustes de conteúdo durante a entrega estão inclusos conforme o plano escolhido.",
        "Mudança de escopo depois do início gera novo orçamento. O código fica com a editora.",
    ]
    for item in condicoes:
        doc.retangulo(MARGEM + 5, y - 2.5, 5.5, 5.5, cor=OURO_ESCURO)
        doc.texto(MARGEM + 18, y, item, tam=8.8, cor=PRETO)
        y -= 13.5

    # =========================================================== PAGINA 2 ===
    doc.pagina()
    cabecalho(doc, "Planos e investimento", "“A Menina do Sótão” - proposta comercial", ["página 2 de 2"])

    y = A4_H - 145

    # PLANOS
    y = bloco_titulo(doc, y, "PLANOS DE ENTREGA")
    doc.retangulo(MARGEM, y - 16, LARG, 18, cor=PLUM)
    doc.texto(MARGEM + 10, y - 11, "PLANO", tam=8.5, negrito=True, cor=BRANCO)
    doc.texto(MARGEM + 245, y - 11, "O QUE ENTRA", tam=8.5, negrito=True, cor=BRANCO)
    doc.texto_direita(A4_W - MARGEM - 12, y - 11, "VALOR", tam=8.5, negrito=True, cor=BRANCO)
    y -= 16

    for nome, inclui, preco, forma, prazo in PACOTES:
        destacado = "RECOMENDADO" in nome
        linhas = quebra(inclui, 138, 8.0)
        altura = 38 + len(linhas) * 10.5
        if destacado:
            doc.retangulo(MARGEM, y - altura, LARG, altura, cor=(253, 244, 226), borda=OURO_ESCURO, espessura=1.2)
        else:
            doc.retangulo(MARGEM, y - altura, LARG, altura, cor=BRANCO, borda=(228, 218, 234))
        doc.texto(MARGEM + 10, y - 15, nome.replace(" (RECOMENDADO)", ""), tam=9.2,
                  negrito=destacado, cor=PLUM if destacado else PRETO)
        doc.texto(MARGEM + 10, y - 28, f"entrega: {prazo}", tam=8, cor=CINZA)
        doc.texto(MARGEM + 10, y - 39, f"pagamento: {forma.split('+')[0].strip().lower()}", tam=7.6, cor=CINZA)
        for i, linha in enumerate(linhas):
            doc.texto(MARGEM + 245, y - 15 - i * 10.5, linha, tam=8.0, cor=CINZA)
        doc.texto_direita(A4_W - MARGEM - 12, y - 16, f"R$ {preco:,.0f}".replace(",", "."), tam=11,
                          negrito=True, cor=PLUM if destacado else PRETO)
        y -= altura + 4
    y -= 8

    # INVESTIMENTO
    y = bloco_titulo(doc, y, "INVESTIMENTO")
    altura_inv = 122
    doc.retangulo(MARGEM, y - altura_inv, LARG, altura_inv, cor=CREME, borda=(226, 214, 232))
    entrada = args.preco * args.entrada / 100
    final = args.preco - entrada
    itens = [
        ("Pacote recomendado", "Completo - site + ajustes", True),
        ("Valor da entrega (8 jogos + ajustes inclusos)", f"R$ {args.preco:,.0f}".replace(",", "."), False),
        (f"Entrada na assinatura ({args.entrada:.0f}%)", f"R$ {entrada:,.0f}".replace(",", "."), False),
        (f"Parcela final na entrega ({100 - args.entrada:.0f}%)", f"R$ {final:,.0f}".replace(",", "."), False),
        ("Domínio .com.br (1 ano, no nome dela)", "R$ 40", False),
        ("Hospedagem e HTTPS (plano grátis)", "R$ 0", False),
        (f"Manutenção mensal (opcional): domínio + backup + 3 alterações/mês",
         f"R$ {args.mensalidade:.0f}/mês", False),
    ]
    yy = y - 18
    for rotulo, valor, forte in itens:
        doc.texto(MARGEM + 14, yy, rotulo, tam=9, negrito=forte, cor=PRETO if forte else CINZA)
        doc.texto_direita(A4_W - MARGEM - 14, yy, valor, tam=9.4, negrito=True, cor=PLUM)
        yy -= 15
    doc.texto(MARGEM + 14, yy - 2, "Valores em reais (R$). A referência de mercado para site interativo com conteúdo exclusivo",
               tam=7.6, cor=CINZA)
    doc.texto(MARGEM + 14, yy - 13, "é de R$ 6.000 a R$ 15.000. Esta proposta fica abaixo da faixa de mercado como condição",
               tam=7.6, cor=CINZA)
    doc.texto(MARGEM + 14, yy - 24, "de primeiro projeto (prova de portfólio).", tam=7.6, cor=CINZA)
    y = yy - 44

    # PROXIMOS PASSOS
    y = bloco_titulo(doc, y, "PRÓXIMOS PASSOS")
    for num, texto in PASSOS:
        doc.retangulo(MARGEM, y - 11, 16, 14, cor=PLUM)
        doc.texto_centrado(MARGEM + 8, y - 6.5, num, tam=8.5, negrito=True, cor=BRANCO)
        doc.texto(MARGEM + 24, y, texto, tam=9.2, cor=PRETO)
        y -= 16
    y -= 6

    # RODAPE
    doc.linha(MARGEM, 56, A4_W - MARGEM, 56, cor=(226, 214, 232))
    doc.texto(MARGEM, 40, "Proposta preparada por " + args.contato, tam=8.5, negrito=True, cor=PLUM)
    if args.email:
        doc.texto(MARGEM, 28, args.email, tam=8, cor=CINZA)
    doc.texto_direita(A4_W - MARGEM, 40, f"Válida por {args.validade} dias a partir desta data", tam=8, cor=CINZA)
    doc.texto_direita(A4_W - MARGEM, 28, "Preços em reais (R$)", tam=8, cor=CINZA)

    doc.salvar(SAIDA)
    print(f"✅ Proposta gerada: {SAIDA} ({SAIDA.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
