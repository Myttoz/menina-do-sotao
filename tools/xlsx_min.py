#!/usr/bin/env python3
"""
xlsx_min — gerador de planilhas Excel (.xlsx) em Python puro, sem
bibliotecas externas. Só usa a biblioteca padrão (zipfile).

Serve para criar planilhas de orçamento/precificação com fórmulas
(números se recalculam quando a pessoa mexe nas células de entrada).

Uso básico:

    from xlsx_min import Planilha

    p = Planilha()
    p.add_sheet("ORCAMENTO")
    p.set("A1", "Etapa")
    p.set("B1", "Horas", estilo="cabecalho")
    p.set("B2", 12, estilo="numero")
    p.set_formula("C2", "B2*$B$3")
    p.set_col_width("A", 42)
    p.save("orcamento.xlsx")
"""

import zipfile
from datetime import datetime, timezone
from xml.sax.saxutils import escape

# ---------------------------------------------------------------- estilos ---
# índices de cellXfs (xfs) — mantenha em sincronia com _build_styles()
X_NORMAL = 0
X_CABECALHO = 1
X_TITULO = 2
X_DINHEIRO = 3
X_DINHEIRO_BOLD = 4
X_NUMERO = 5
X_PORCENTO = 6
X_TOTAL = 7
X_SUBTOTAL = 8
X_DESTAQUE = 9
X_TEXTO_ITALICO = 10
X_CINZA = 11
X_NOTA = 12
X_INTEIRO = 13      # numero inteiro (sem R$)
X_TOTAL_NUM = 14    # total em horas (inteiro, destaque)


def _col_letra(idx: int) -> str:
    """1 -> A, 26 -> Z, 27 -> AA"""
    letras = ""
    while idx:
        idx, resto = divmod(idx - 1, 26)
        letras = chr(65 + resto) + letras
    return letras


class Planilha:
    def __init__(self):
        self.folhas = []  # lista de dicts: nome, celulas, larguras, congelar

    # ------------------------------------------------------------ criação ---
    def add_sheet(self, nome, larguras=None, congelar=None):
        folha = {"nome": nome, "celulas": {}, "larguras": larguras or {}, "congelar": congelar}
        self.folhas.append(folha)
        return folha

    def _folha(self, nome):
        for f in self.folhas:
            if f["nome"] == nome:
                return f
        raise KeyError(f"planilha '{nome}' não existe")

    # ------------------------------------------------------------ escrita ---
    def set(self, folha, celula, valor, estilo=X_NORMAL):
        """Escreve um valor. celula = 'B3'."""
        self._folha(folha)["celulas"][celula] = ("valor", valor, estilo)

    def set_formula(self, folha, celula, formula, estilo=X_NORMAL):
        self._folha(folha)["celulas"][celula] = ("formula", formula, estilo)

    def set_col_width(self, folha, coluna, largura):
        self._folha(folha)["larguras"][coluna] = largura

    # ------------------------------------------------------------- saída ---
    def _sheet_xml(self, folha):
        larguras = ""
        if folha["larguras"]:
            partes = []
            for col, larg in folha["larguras"].items():
                partes.append(f'<col min="{_col_index(col)}" max="{_col_index(col)}" width="{larg}" customWidth="1"/>')
            larguras = "<cols>" + "".join(partes) + "</cols>"

        congelar = ""
        if folha["congelar"]:
            linha, coluna = folha["congelar"]
            congelar = (
                f'<sheetViews><sheetView workbookViewId="0">'
                f'<pane xSplit="{coluna - 1}" ySplit="{linha - 1}" topLeftCell="{_col_letra(coluna)}{linha}" '
                f'activePane="bottomRight" state="frozen"/>'
                f'</sheetView></sheetViews>'
            )

        # agrupa as células por linha
        por_linha = {}
        for celula, (tipo, valor, estilo) in folha["celulas"].items():
            col, linha = _split_ref(celula)
            por_linha.setdefault(linha, []).append((col, celula, tipo, valor, estilo))

        linhas_xml = []
        for linha in sorted(por_linha):
            celulas = sorted(por_linha[linha], key=lambda c: c[0])
            partes = []
            for _, celula, tipo, valor, estilo in celulas:
                if tipo == "formula":
                    partes.append(f'<c r="{celula}" s="{estilo}"><f>{escape(valor)}</f></c>')
                elif isinstance(valor, bool):
                    partes.append(f'<c r="{celula}" s="{estilo}" t="b"><v>{1 if valor else 0}</v></c>')
                elif isinstance(valor, (int, float)):
                    partes.append(f'<c r="{celula}" s="{estilo}"><v>{valor}</v></c>')
                elif valor is None:
                    partes.append(f'<c r="{celula}" s="{estilo}"/>')
                else:
                    texto = escape(str(valor))
                    partes.append(f'<c r="{celula}" s="{estilo}" t="inlineStr"><is><t xml:space="preserve">{texto}</t></is></c>')
            linhas_xml.append(f'<row r="{linha}">{"".join(partes)}</row>')

        return (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            + congelar
            + larguras
            + "<sheetData>"
            + "".join(linhas_xml)
            + "</sheetData></worksheet>"
        )

    def _styles_xml(self):
        return (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            '<numFmts count="2">'
            '<numFmt numFmtId="164" formatCode="&quot;R$&quot; #,##0.00"/>'
            '<numFmt numFmtId="165" formatCode="&quot;R$&quot; #,##0"/>'
            '</numFmts>'
            '<fonts count="6">'
            '<font><sz val="11"/><name val="Calibri"/></font>'
            '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>'
            '<font><b/><sz val="15"/><color rgb="FF662B75"/><name val="Calibri"/></font>'
            '<font><b/><sz val="11"/><color rgb="FF4A1E55"/><name val="Calibri"/></font>'
            '<font><i/><sz val="10"/><color rgb="FF8A5B8E"/><name val="Calibri"/></font>'
            '<font><sz val="11"/><color rgb="FF8A5B8E"/><name val="Calibri"/></font>'
            '</fonts>'
            '<fills count="6">'
            '<fill><patternFill patternType="none"/></fill>'
            '<fill><patternFill patternType="gray125"/></fill>'
            '<fill><patternFill patternType="solid"><fgColor rgb="FF662B75"/><bgColor indexed="64"/></patternFill></fill>'
            '<fill><patternFill patternType="solid"><fgColor rgb="FFFDF7EC"/><bgColor indexed="64"/></patternFill></fill>'
            '<fill><patternFill patternType="solid"><fgColor rgb="FFF6E8DD"/><bgColor indexed="64"/></patternFill></fill>'
            '<fill><patternFill patternType="solid"><fgColor rgb="FFF8E1A5"/><bgColor indexed="64"/></patternFill></fill>'
            '</fills>'
            '<borders count="2">'
            '<border><left/><right/><top/><bottom/><diagonal/></border>'
            '<border><left style="thin"><color rgb="FFD9C7E3"/></left><right style="thin"><color rgb="FFD9C7E3"/></right>'
            '<top style="thin"><color rgb="FFD9C7E3"/></top><bottom style="thin"><color rgb="FFD9C7E3"/></bottom><diagonal/></border>'
            '</borders>'
            '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
            '<cellXfs count="15">'
            '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'                                        # 0 normal
            '<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>'  # 1 cabecalho
            '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>'                        # 2 titulo
            '<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>'  # 3 dinheiro
            '<xf numFmtId="164" fontId="3" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1"/>'  # 4 dinheiro bold
            '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/>'                        # 5 numero
            '<xf numFmtId="10" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>'  # 6 porcento
            '<xf numFmtId="164" fontId="3" fillId="5" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>'  # 7 total
            '<xf numFmtId="164" fontId="0" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1"/>'  # 8 subtotal
            '<xf numFmtId="0" fontId="3" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment wrapText="1"/></xf>'  # 9 destaque
            '<xf numFmtId="0" fontId="4" fillId="0" borderId="0" xfId="0" applyFont="1"/>'                          # 10 itatico
            '<xf numFmtId="0" fontId="5" fillId="0" borderId="0" xfId="0" applyFont="1"/>'                          # 11 cinza
            '<xf numFmtId="0" fontId="0" fillId="4" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf>'  # 12 nota
            '<xf numFmtId="1" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>'  # 13 inteiro
            '<xf numFmtId="1" fontId="3" fillId="5" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>'  # 14 total horas
            '</cellXfs>'
            '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>'
            '</styleSheet>'
        )

    def save(self, caminho):
        caminho = str(caminho)
        agora = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

        content_types = [
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
            '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">',
            '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>',
            '<Default Extension="xml" ContentType="application/xml"/>',
            '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>',
            '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>',
        ]
        for i in range(1, len(self.folhas) + 1):
            content_types.append(
                f'<Override PartName="/xl/worksheets/sheet{i}.xml" '
                'ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
            )
        content_types.append("</Types>")

        workbook = [
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
            '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
            'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">',
            "<sheets>",
        ]
        for i, folha in enumerate(self.folhas, start=1):
            workbook.append(f'<sheet name="{escape(folha["nome"])}" sheetId="{i}" r:id="rId{i}"/>')
        workbook.append("</sheets>")
        workbook.append(f'<calcPr calcId="0" fullCalcOnLoad="1"/>')
        workbook.append("</workbook>")

        workbook_rels = [
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">',
        ]
        for i in range(1, len(self.folhas) + 1):
            workbook_rels.append(
                f'<Relationship Id="rId{i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" '
                f'Target="worksheets/sheet{i}.xml"/>'
            )
        workbook_rels.append(
            f'<Relationship Id="rId{len(self.folhas) + 1}" '
            'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
        )
        workbook_rels.append("</Relationships>")

        root_rels = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
            "</Relationships>"
        )

        with zipfile.ZipFile(caminho, "w", zipfile.ZIP_DEFLATED) as z:
            z.writestr("[Content_Types].xml", "".join(content_types))
            z.writestr("_rels/.rels", root_rels)
            z.writestr("xl/workbook.xml", "".join(workbook))
            z.writestr("xl/_rels/workbook.xml.rels", "".join(workbook_rels))
            z.writestr("xl/styles.xml", self._styles_xml())
            z.writestr("docProps/core.xml", _core_xml(agora))
            z.writestr("docProps/app.xml", _app_xml(len(self.folhas)))
            for i, folha in enumerate(self.folhas, start=1):
                z.writestr(f"xl/worksheets/sheet{i}.xml", self._sheet_xml(folha))

        return caminho


def _split_ref(ref):
    col = ""
    for ch in ref:
        if ch.isalpha():
            col += ch.upper()
        else:
            break
    linha = int("".join(ch for ch in ref if ch.isdigit()))
    return _col_index(col), linha


def _col_index(letras):
    n = 0
    for ch in letras:
        n = n * 26 + (ord(ch) - 64)
    return n


def _core_xml(agora):
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
        'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" '
        'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">'
        f'<dcterms:created xsi:type="dcterms:W3CDTF">{agora}</dcterms:created>'
        f'<dcterms:modified xsi:type="dcterms:W3CDTF">{agora}</dcterms:modified>'
        "</cp:coreProperties>"
    )


def _app_xml(n):
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" '
        'xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">'
        f"<Application>Planilha minima</Application><Sheets>{n}</Sheets>"
        "</Properties>"
    )
