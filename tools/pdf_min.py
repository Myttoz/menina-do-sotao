#!/usr/bin/env python3
"""
pdf_min — gerador de PDF em Python puro, sem bibliotecas externas.

Monta documentos A4 com texto, retângulos e linhas, usando as fontes
base do PDF (Helvetica), que não precisam ser embutidas.

Uso:

    from pdf_min import Documento

    doc = Documento()
    doc.pagina()
    doc.texto(50, 750, "Título", tam=18, negrito=True, cor=(0.4, 0.17, 0.46))
    doc.retangulo(50, 700, 500, 40, cor=(0.98, 0.96, 0.92), borda=(0.8, 0.7, 0.85))
    doc.salvar("proposta.pdf")
"""

from pathlib import Path

A4_W, A4_H = 595.0, 842.0

# cores usadas com frequência (0-255)
PLUM = (102, 43, 117)
PLUM_CLARO = (138, 91, 142)
OURO = (232, 192, 90)
OURO_ESCURO = (201, 154, 50)
CREME = (253, 247, 236)
CREME_2 = (246, 232, 221)
CINZA = (120, 110, 125)
PRETO = (40, 30, 45)
BRANCO = (255, 255, 255)
VERDE = (52, 103, 108)


# Apenas o que NAO existe em latin-1. As letras acentuadas (á à â ã ç é í ó õ ú)
# existem em latin-1/WinAnsi e por isso SAO preservadas.
TROCAS = {
    "\u2014": "-", "\u2013": "-", "\u2022": "-", "\u00a0": " ",
    "\u201c": '"', "\u201d": '"', "\u2018": "'", "\u2019": "'",
    "\u2026": "...", "\u2713": "*", "\u2714": "*", "\u25cf": "-",
}


def _ascii(texto: str) -> str:
    """Converte para caracteres aceitos em latin-1 (fontes base do PDF)."""
    for de, para in TROCAS.items():
        texto = texto.replace(de, para)
    return texto.encode("latin-1", "replace").decode("latin-1")


def _escapar(texto: str) -> str:
    texto = _ascii(texto)
    return (texto.replace("\\", r"\\").replace("(", r"\(").replace(")", r"\)"))


def _rgb(cor):
    return f"{cor[0] / 255:.3f} {cor[1] / 255:.3f} {cor[2] / 255:.3f}"


class Documento:
    def __init__(self, titulo="Documento", autor="", margem=48):
        self.titulo = titulo
        self.autor = autor
        self.margem = margem
        self.paginas = []  # lista de listas de comandos

    # ------------------------------------------------------------ páginas ---
    def pagina(self):
        """Começa uma nova página (A4)."""
        self.paginas.append([])
        return self

    @property
    def atual(self):
        if not self.paginas:
            self.pagina()
        return self.paginas[-1]

    # --------------------------------------------------------- primitivas ---
    def texto(self, x, y, txt, tam=10, negrito=False, cor=PRETO, largura=None, alinhamento="left"):
        """Escreve texto na posição (x, y) — y é medido de baixo para cima.
        Se 'largura' for dado, quebra o texto em linhas automáticamente."""
        fonte = "F2" if negrito else "F1"
        if largura:
            for i, linha in enumerate(self._quebrar(txt, largura, tam)):
                self.texto(x if alinhamento == "left" else x, y - i * (tam * 1.32), linha,
                           tam=tam, negrito=negrito, cor=cor)
            return

        cmd = (f"BT /{fonte} {tam} Tf {_rgb(cor)} rg "
               f"{x:.1f} {y:.1f} Td ({_escapar(txt)}) Tj ET")
        self.atual.append(cmd)

    def _quebrar(self, texto, largura, tam):
        """Quebra o texto em linhas que cabem em 'largura' pontos."""
        # largura média aproximada de um caractere Helvetica ~0.5 * tamanho
        max_chars = max(8, int(largura / (tam * 0.50)))
        palavras = texto.split()
        linhas, atual = [], ""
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

    def texto_direita(self, x_direita, y, txt, tam=10, negrito=False, cor=PRETO):
        """Alinha o texto pela direita, terminando em x_direita."""
        larg = len(txt) * tam * 0.50
        self.texto(x_direita - larg, y, txt, tam=tam, negrito=negrito, cor=cor)

    def texto_centrado(self, x_centro, y, txt, tam=10, negrito=False, cor=PRETO):
        larg = len(txt) * tam * 0.5
        self.texto(x_centro - larg / 2, y, txt, tam=tam, negrito=negrito, cor=cor)

    def retangulo(self, x, y, larg, alt, cor=None, borda=None, espessura=0.8):
        partes = []
        if cor:
            partes.append(f"{_rgb(cor)} rg")
        if borda:
            partes.append(f"{_rgb(borda)} RG {espessura} w")
        modo = "B" if (cor and borda) else ("f" if cor else "S")
        partes.append(f"{x:.1f} {y:.1f} {larg:.1f} {alt:.1f} re {modo}")
        self.atual.append(" ".join(partes))

    def linha(self, x1, y1, x2, y2, cor=(220, 210, 225), espessura=0.8):
        self.atual.append(
            f"{_rgb(cor)} RG {espessura} w {x1:.1f} {y1:.1f} m {x2:.1f} {y2:.1f} l S"
        )

    # ------------------------------------------------------------ saída ----
    def salvar(self, caminho):
        caminho = Path(caminho)
        objetos = []  # lista de bytes de cada objeto (1-based)

        def add(dado):
            objetos.append(dado)
            return len(objetos)

        n_paginas = len(self.paginas)
        id_catalog = add(b"")   # 1
        id_pages = add(b"")     # 2
        id_fonte1 = add(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>")
        id_fonte2 = add(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>")

        ids_paginas = []
        for comandos in self.paginas:
            fluxo = "\n".join(comandos).encode("latin-1", "replace")
            id_fluxo = add(b"<< /Length " + str(len(fluxo)).encode() + b" >>\nstream\n" + fluxo + b"\nendstream")
            id_pagina = add(
                f"<< /Type /Page /Parent {id_pages} 0 R /MediaBox [0 0 {A4_W:.0f} {A4_H:.0f}] "
                f"/Resources << /Font << /F1 {id_fonte1} 0 R /F2 {id_fonte2} 0 R >> >> "
                f"/Contents {id_fluxo} 0 R >>".encode("latin-1")
            )
            ids_paginas.append(id_pagina)

        objetos[id_catalog - 1] = f"<< /Type /Catalog /Pages {id_pages} 0 R >>".encode()
        objetos[id_pages - 1] = (
            f"<< /Type /Pages /Kids [{' '.join(f'{i} 0 R' for i in ids_paginas)}] /Count {n_paginas} >>"
        ).encode()

        info = add(
            f"<< /Title ({_escapar(self.titulo)}) /Author ({_escapar(self.autor)}) "
            f"/Producer (pdf_min) >>".encode("latin-1")
        )

        saida = bytearray(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
        offsets = [0]
        for i, obj in enumerate(objetos, start=1):
            offsets.append(len(saida))
            saida += f"{i} 0 obj\n".encode() + obj + b"\nendobj\n"

        pos_xref = len(saida)
        saida += f"xref\n0 {len(objetos) + 1}\n".encode()
        saida += b"0000000000 65535 f \n"
        for off in offsets[1:]:
            saida += f"{off:010d} 00000 n \n".encode()
        saida += (
            f"trailer\n<< /Size {len(objetos) + 1} /Root {id_catalog} 0 R /Info {info} 0 R >>\n"
            f"startxref\n{pos_xref}\n%%EOF\n"
        ).encode("latin-1")

        caminho.write_bytes(bytes(saida))
        return caminho
