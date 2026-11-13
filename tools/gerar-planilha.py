#!/usr/bin/env python3
"""
Gera a planilha de orçamento/precificação do projeto "A Menina do Sótão".

Arquivo: orcamento-menina-do-sotao.xlsx  (+ uma cópia .csv)

Para usar em OUTROS projetos: copie este arquivo, troque o dicionário
PROJETO abaixo e rode de novo. As fórmulas continuam funcionando.

    python3 tools/gerar-planilha.py
"""

import csv
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from xlsx_min import (  # noqa: E402
    Planilha, X_CABECALHO, X_CINZA, X_DESTAQUE, X_DINHEIRO, X_DINHEIRO_BOLD,
    X_INTEIRO, X_NORMAL, X_NOTA, X_NUMERO, X_PORCENTO, X_SUBTOTAL, X_TEXTO_ITALICO, X_TITULO, X_TOTAL,
    X_TOTAL_NUM,
)

ROOT = Path(__file__).resolve().parent.parent
SAIDA = ROOT / "orcamento-menina-do-sotao.xlsx"

# =============================================================================
# DADOS DO PROJETO  (troque aqui para reutilizar em outros trabalhos)
# =============================================================================

PROJETO = {
    "nome": "A Menina do Sótão — site de jogos terapêuticos",
    "cliente": "Helênice Aredes (autora do livro) — uso com a psicóloga",
    "referencia": "8 jogos baseados nas 8 atividades do ebook \"A Menina do Sótão\"",
    "entregue_em": "2026-11-12",
}

# (etapa, horas, observação)
ETAPAS = [
    ("Levantamento — leitura do livro e das 8 atividades", 8, "Conteúdo fiel à fonte, com cada atividade mapeada"),
    ("Arquitetura da informação e fluxos dos 8 jogos", 6, "Steps, guardado local, links profundos, acessibilidade"),
    ("Design system, CSS responsivo e tipografia", 12, "Paleta do livro, 360px→1440px, modo calmo, fonte ampliada"),
    ("Implementação dos 8 jogos (HTML + CSS + JS puro)", 34, "Lógica de cada atividade + persistência local"),
    ("Ilustrações: curadoria do livro + geração com IA + ajustes", 8, "12+ artes do livro e 30+ geradas, revisadas uma a uma"),
    ("Página de impressão dos recadinhos (cartão presentável)", 4, "Aba própria, com capa do livro no fundo"),
    ("Testes: responsivo, acessibilidade e diagnóstico automático", 10, "Checagem em 4 larguras, fluxo de cada jogo"),
    ("Publicação: GitHub Pages, domínio, HTTPS, guia de uso", 4, "Documentação de instalação e de uso pela psicóloga"),
    ("Documentação: guia de migração, manual e material de apoio", 4, "Manual da psicóloga + treinamento de uso"),
]

# (pacote, o que inclui, preço, forma de pagamento, entrega)
PACOTES = [
    ("Piloto — jogos 1 e 2", "Os 2 jogos já prontos (Quem sou eu? + O que eu preciso agora?), "
     "publicação no ar, domínio e manual de uso", 2000, "À vista (5% de desconto) ou 2x", "5 dias úteis"),
    ("Essencial — site completo", "Os 8 jogos prontos, publicação com domínio próprio no nome "
     "da editora, manual de uso e 1 mês de garantia", 4500, "50% na assinatura + 50% na entrega", "7 dias úteis"),
    ("Completo — site + ajustes (RECOMENDADO)", "Tudo do Essencial + 2 rodadas de ajustes de conteúdo "
     "e texto + 3 meses de suporte + modelo de cartões de recadinho para impressão + treinamento em vídeo",
     5900, "50% na assinatura + 50% na entrega", "10 dias úteis"),
    ("Parceria — evolução contínua", "Tudo do Completo + 1 novo jogo/material a cada trimestre + "
     "suporte prioritário + revisão anual do conteúdo", 8900, "50% + 50% + mensalidade", "15 dias úteis"),
]

# (plano, o que inclui, preço mensal)

PLANOS = [
    ("Essencial", "Domínio + hospedagem + backup + 1 alteração por mês + resposta em 48h", 99),
    ("Profissional", "Tudo do Essencial + 3 alterações por mês + conteúdo novo a cada 2 meses + "
     "relatório mensal + resposta em 24h", 179),
    ("Sob demanda", "Sem mensalidade: ajustes avulsos a R$ 45/hora", 0),
]

MERCADO = [
    ("Landing page (1 página)", 1200, 3000, "Base do mercado brasileiro, 2025-2026"),
    ("Site institucional (5-8 páginas)", 2500, 6000, "Pequenas empresas e profissionais"),
    ("Site interativo com conteúdo exclusivo", 6000, 15000, "É a faixa deste projeto"),
    ("Aplicativo web sob medida (com backend)", 15000, 45000, "Fora do escopo atual"),
    ("Valor/hora — freelancer brasileiro", 90, 200, "Sênior fica entre 150 e 200"),
    ("Valor/hora — agência", 200, 400, "Com equipe e cara de estúdio"),
    ("Valor/hora — UI/UX especializado", 150, 300, "Só a parte de design"),
    ("Manutenção anual (8-15% do valor do projeto)", 520, 1185, "Referência: 8% a 15% ao ano"),
]

CUSTOS_EXTERNOS = [
    ("Domínio .com.br (registro.br)", 40, "por ano", "Pago pela cliente — use o CNAME no GitHub Pages"),
    ("Domínio .com", 85, "por ano", "Se preferir .com — renovação anual"),
    ("Hospedagem (GitHub Pages ou Cloudflare Pages)", 0, "por mês", "Plano grátis; o site é 100% estático"),
    ("Hospedagem dedicada (VPS/Hostinger)", 40, "por mês", "Só se ela quiser stats/Backups no servidor"),
    ("E-mail de contato (domínio)", 0, "por mês", "Pode usar um e-mail gratuito (Zoho, Gmail)"),
]

# =============================================================================
# MONTAGEM DA PLANILHA
# =============================================================================


def montar():
    p = Planilha()

    # ---------------------------------------------------------- RESUMO -----
    p.add_sheet("RESUMO", larguras={"A": 34, "B": 18, "C": 62}, congelar=(1, 1))
    s = "RESUMO"
    p.set(s, "A1", PROJETO["nome"], X_TITULO)
    p.set(s, "A2", PROJETO["referencia"], X_TEXTO_ITALICO)
    p.set(s, "A4", "ITEM", X_CABECALHO)
    p.set(s, "B4", "VALOR", X_CABECALHO)
    p.set(s, "C4", "OBSERVAÇÃO", X_CABECALHO)

    linhas = [
        ("Horas estimadas de trabalho", "=ORCAMENTO!C13", X_INTEIRO, "Soma das etapas da aba ORCAMENTO"),
        ("Valor-hora de mercado (referência)", "=CONFIG!B4", X_DINHEIRO, "Freelancer brasileiro, projeto interativo"),
        ("Valor-hora efetivo (após desconto e complexidade)", "=CONFIG!B7", X_DINHEIRO, "Aba CONFIG — mexa aqui e tudo se recalcula"),
        ("Valor do projeto a preço de mercado", "=CONFIG!B9", X_DINHEIRO, "Quanto custaria contratar no mercado"),
        ("Valor do projeto com sua taxa (1º projeto)", "=CONFIG!B10", X_DINHEIRO, "Sua proposta — abaixo do mercado, não de graça"),
        ("", None, X_NORMAL, ""),
        ("Pacote recomendado", "Completo — site + ajustes", X_DESTAQUE, "R$ 8.900 — ver aba PRECOS"),
        ("Valor do pacote recomendado", "=PRECOS!C6", X_DINHEIRO, "Entrega + 2 rodadas de ajustes + 3 meses de suporte"),
        ("Mensalidade sugerida (Profissional)", "=PRECOS!C16", X_DINHEIRO, "Opcional — a manutenção é por demanda"),
        ("", None, X_NORMAL, ""),
        ("Custo anual para a cliente (domínio .com.br)", "=CONFIG!B14", X_DINHEIRO, "Pago por ela, direto ao registrador (ou .com: aba CONFIG)"),
        ("Custo mensal de hospedagem", "=CONFIG!B16", X_DINHEIRO, "Zero — site estático em plano grátis"),
        ("Mensalidade: parte que é seu tempo de trabalho", "=PRECOS!F16", X_DINHEIRO, "O resto da mensalidade cobre o domínio"),
        ("", None, X_NORMAL, ""),
        ("Entrada sugerida (50%)", "=PRECOS!C6*0.5", X_DINHEIRO, "Na assinatura do escopo"),
        ("Parcela final (50%)", "=PRECOS!C6*0.5", X_DINHEIRO, "Na entrega, com os ajustes inclusos"),
    ]
    for i, (rotulo, valor, estilo, obs) in enumerate(linhas, start=5):
        p.set(s, f"A{i}", rotulo, X_NORMAL if rotulo else X_NORMAL)
        if valor is not None:
            if isinstance(valor, str) and valor.startswith("="):
                p.set_formula(s, f"B{i}", valor[1:], estilo)
            else:
                p.set(s, f"B{i}", valor, estilo)
        p.set(s, f"C{i}", obs, X_CINZA)

    p.set(s, "A21", "COMO USAR", X_CABECALHO)
    p.set(s, "A22", "1. Abra a aba CONFIG e ajuste a taxa/hora, o desconto e as horas.", X_NOTA)
    p.set(s, "A23", "2. A aba RESUMO e a aba ORCAMENTO se recalculam sozinhas.", X_NOTA)
    p.set(s, "A24", "3. Na aba PRECOS, ajuste os pacotes e a mensalidade.", X_NOTA)
    p.set(s, "A25", "4. Para outro projeto: copie este arquivo e troque o dicionário PROJETO no tools/gerar-planilha.py.", X_NOTA)
    p.set(s, "A26", f"Gerado em {PROJETO['entregue_em']} · {PROJETO['cliente']}", X_TEXTO_ITALICO)

    # --------------------------------------------------------- CONFIG -----
    p.add_sheet("CONFIG", larguras={"A": 44, "B": 16, "C": 58}, congelar=(3, 1))
    s = "CONFIG"
    p.set(s, "A1", "PARÂMETROS — mexa só nas células da coluna B", X_TITULO)
    p.set(s, "A2", "Valores em reais (R$). As fórmulas se recalculam quando você abrir no Excel/LibreOffice.", X_TEXTO_ITALICO)
    p.set(s, "A3", "PARÂMETRO", X_CABECALHO)
    p.set(s, "B3", "VALOR", X_CABECALHO)
    p.set(s, "C3", "PARA QUE SERVE", X_CABECALHO)

    config = [
        ("Taxa-hora de mercado (referência)", 150, X_DINHEIRO, "Freelancer brasileiro sênior, projeto interativo"),
        ("Desconto de primeiro projeto", 0.30, X_PORCENTO, "Seu argumento de entrada — não é desconto permanente"),
        ("Multiplicador de complexidade", 1.15, X_NUMERO, "Conteúdo exclusivo + público específico → mais pesquisa"),
        ("Taxa-hora efetiva (calculada)", "=B4*(1-B5)*B6", X_DINHEIRO, "É o que você cobra de fato"),
        ("Horas estimadas (vem do ORCAMENTO)", "=ORCAMENTO!C13", X_INTEIRO, "Total de horas de trabalho"),
        ("Valor do projeto a preço de mercado", "=B4*B8", X_DINHEIRO, "Quanto custaria contratar normalmente"),
        ("Valor do projeto com sua taxa", "=B7*B8", X_DINHEIRO, "A sua proposta"),
        ("Margem para alterações inclusas", 0.15, X_PORCENTO, "Reserva para o que ela pedir de diferente"),
        ("Número de alterações inclusas", 8, X_NUMERO, "Dentro da margem acima"),
        ("Valor de cada alteração avulsa", "=B7*1.2", X_DINHEIRO, "Depois de estourar as inclusas"),
        ("Custo do domínio .com.br (por ano)", 40, X_DINHEIRO, "Pago pela cliente"),
        ("Custo do domínio .com (por ano)", 85, X_DINHEIRO, "Pago pela cliente"),
        ("Hospedagem (por mês)", 0, X_DINHEIRO, "GitHub Pages / Cloudflare Pages: grátis"),
        ("Hospedagem dedicada (por mês)", 40, X_DINHEIRO, "Opcional, se quiser servidor próprio"),
        ("Chance de conversão da proposta", 0.40, X_PORCENTO, "Quanto das propostas você espera fechar"),
        ("Valor esperado por proposta (antes de custo)", "=B10*B18", X_DINHEIRO, "Preço × chance de fechar"),
    ]
    for i, (rotulo, valor, estilo, obs) in enumerate(config, start=4):
        p.set(s, f"A{i}", rotulo, X_NORMAL)
        if isinstance(valor, str) and valor.startswith("="):
            p.set_formula(s, f"B{i}", valor[1:], estilo)
        else:
            p.set(s, f"B{i}", valor, estilo)
        p.set(s, f"C{i}", obs, X_CINZA)

    # ------------------------------------------------------- ORCAMENTO -----
    p.add_sheet("ORCAMENTO", larguras={"A": 5, "B": 48, "C": 9, "D": 13, "E": 14, "F": 52}, congelar=(3, 1))
    s = "ORCAMENTO"
    p.set(s, "A1", "ORÇAMENTO DE MÃO DE OBRA", X_TITULO)
    p.set(s, "A2", "Horas estimadas × valor/hora. O valor/hora vem da aba CONFIG.", X_TEXTO_ITALICO)
    cabecalhos = ["#", "ETAPA", "HORAS", "VALOR/HORA", "SUBTOTAL", "OBSERVAÇÃO"]
    for col, titulo in zip("ABCDEF", cabecalhos):
        p.set(s, f"{col}3", titulo, X_CABECALHO)

    for i, (etapa, horas, obs) in enumerate(ETAPAS, start=1):
        linha = 3 + i
        p.set(s, f"A{linha}", i, X_NUMERO)
        p.set(s, f"B{linha}", etapa, X_NORMAL)
        p.set(s, f"C{linha}", horas, X_INTEIRO)
        p.set_formula(s, f"D{linha}", "CONFIG!$B$7", X_DINHEIRO)
        p.set_formula(s, f"E{linha}", f"C{linha}*D{linha}", X_DINHEIRO)
        p.set(s, f"F{linha}", obs, X_CINZA)

    total = 4 + len(ETAPAS)
    p.set(s, f"A{total}", "", X_TOTAL)
    p.set(s, f"B{total}", "TOTAL", X_TOTAL)
    p.set_formula(s, f"C{total}", f"SUM(C4:C{total - 1})", X_TOTAL_NUM)
    p.set(s, f"D{total}", "", X_TOTAL)
    p.set_formula(s, f"E{total}", f"SUM(E4:E{total - 1})", X_TOTAL)
    p.set(s, f"F{total}", "Valor que você vai cobrar por este projeto", X_TOTAL)

    p.set(s, f"B{total + 2}", "Comparação com o mercado", X_CABECALHO)
    p.set(s, f"C{total + 2}", "", X_CABECALHO)
    p.set(s, f"D{total + 2}", "", X_CABECALHO)
    p.set(s, f"B{total + 3}", "Valor a preço de mercado", X_NORMAL)
    p.set_formula(s, f"E{total + 3}", "CONFIG!B9", X_DINHEIRO)
    p.set(s, f"B{total + 4}", "Sua proposta (com desconto de 1º projeto)", X_NORMAL)
    p.set_formula(s, f"E{total + 4}", "CONFIG!B10", X_DINHEIRO)
    p.set(s, f"B{total + 5}", "Economia para a cliente", X_NORMAL)
    p.set_formula(s, f"E{total + 5}", f"CONFIG!B9-CONFIG!B10", X_DINHEIRO)

    # ---------------------------------------------------------- PRECOS -----
    p.add_sheet("PRECOS", larguras={"A": 34, "B": 58, "C": 14, "D": 34, "E": 16}, congelar=(3, 1))
    s = "PRECOS"
    p.set(s, "A1", "PACOTES E MENSALIDADE", X_TITULO)
    p.set(s, "A2", "Preços sugeridos. Ajuste ao seu contexto — e ao seu orçamento de tempo.", X_TEXTO_ITALICO)
    for col, titulo in zip("ABCDE", ["PACOTE", "O QUE INCLUI", "PREÇO (R$)", "FORMA DE PAGAMENTO", "PRAZO"]):
        p.set(s, f"{col}3", titulo, X_CABECALHO)

    for i, (nome, inclui, preco, forma, prazo) in enumerate(PACOTES, start=4):
        p.set(s, f"A{i}", nome, X_DESTAQUE if "RECOMENDADO" in nome else X_NORMAL)
        p.set(s, f"B{i}", inclui, X_NORMAL)
        p.set(s, f"C{i}", preco, X_DINHEIRO_BOLD)
        p.set(s, f"D{i}", forma, X_NORMAL)
        p.set(s, f"E{i}", prazo, X_NORMAL)

    linha_planos = 13
    p.set(s, f"A{linha_planos}", "PLANOS DE MANUTENÇÃO (mensalidade, opcional)", X_CABECALHO)
    for col, titulo in zip("ABCDEF", ["PLANO", "O QUE INCLUI", "R$/MÊS", "DOMÍNIO",
                                       "HOSPEDAGEM", "MÃO DE OBRA"]):
        p.set(s, f"{col}{linha_planos + 1}", titulo, X_CABECALHO)
    for i, (nome, inclui, preco) in enumerate(PLANOS, start=linha_planos + 2):
        p.set(s, f"A{i}", nome, X_NORMAL)
        p.set(s, f"B{i}", inclui, X_NORMAL)
        p.set(s, f"C{i}", preco, X_DINHEIRO_BOLD)
        if preco:
            # o dominio (.com.br, 40/ano) sai do seu bolso e a manutencao e o preco
            p.set_formula(s, f"D{i}", "CONFIG!B14/12", X_DINHEIRO)
            p.set_formula(s, f"E{i}", "CONFIG!B16", X_DINHEIRO)
            p.set_formula(s, f"F{i}", f"C{i}-D{i}-E{i}", X_DINHEIRO)
        else:
            p.set(s, f"D{i}", "—", X_CINZA)
            p.set(s, f"E{i}", "—", X_CINZA)
            p.set(s, f"F{i}", "Só paga quando precisar", X_CINZA)

    linha_obs = linha_planos + 2 + len(PLANOS) + 1
    p.set(s, f"A{linha_obs}", "A mensalidade cobre o dominio, a hospedagem e o seu tempo de trabalho.", X_NOTA)
    p.set(s, f"A{linha_obs + 1}", "O dominio fica registrado no nome da cliente; você só o administra e renova.", X_NOTA)
    p.set(s, f"A{linha_obs + 2}", "Se ela preferir o .com (CONFIG!B15), o valor do dominio no plano muda.", X_NOTA)

    p.set(s, "A18", "PROPOSTA DE VALOR (o que você diz)", X_CABECALHO)
    p.set(s, "A19", "“Fiz um site terapêutico completo para o seu livro: 8 jogos que a criança usa sozinha, "
                    "com os dados salvos no próprio aparelho e nada enviado para a internet.”", X_NOTA)
    p.set(s, "A20", "“Normalmente esse tipo de projeto fica entre R$ 6 mil e R$ 15 mil. Como é o primeiro projeto "
                    "que eu entrego, estou fazendo por R$ 8.900, já com domínio e 3 meses de suporte.”", X_NOTA)
    p.set(s, "A21", "“O site é da sua editora: o domínio e o código ficam com você.”", X_NOTA)

    # ---------------------------------------------------------- MERCADO ----
    p.add_sheet("MERCADO", larguras={"A": 44, "B": 14, "C": 14, "D": 48}, congelar=(3, 1))
    s = "MERCADO"
    p.set(s, "A1", "REFERÊNCIAS DE MERCADO (Brasil, 2025-2026)", X_TITULO)
    p.set(s, "A2", "Faixas praticadas por freelancers e agências pequenas. Use como argumento, não como ameaça.",
          X_TEXTO_ITALICO)
    for col, titulo in zip("ABCD", ["SERVIÇO", "MÍNIMO (R$)", "MÁXIMO (R$)", "OBSERVAÇÃO"]):
        p.set(s, f"{col}3", titulo, X_CABECALHO)
    for i, (nome, mini, maxi, obs) in enumerate(MERCADO, start=4):
        p.set(s, f"A{i}", nome, X_NORMAL)
        p.set(s, f"B{i}", mini, X_DINHEIRO)
        p.set(s, f"C{i}", maxi, X_DINHEIRO)
        p.set(s, f"D{i}", obs, X_CINZA)

    p.set(s, "A14", "CUSTOS EXTERNOS (pagos pela cliente, não por você)", X_CABECALHO)
    for col, titulo in zip("ABCD", ["ITEM", "VALOR", "PERÍODO", "OBSERVAÇÃO"]):
        p.set(s, f"{col}15", titulo, X_CABECALHO)
    for i, (nome, valor, periodo, obs) in enumerate(CUSTOS_EXTERNOS, start=16):
        p.set(s, f"A{i}", nome, X_NORMAL)
        p.set(s, f"B{i}", valor, X_DINHEIRO)
        p.set(s, f"C{i}", periodo, X_CINZA)
        p.set(s, f"D{i}", obs, X_CINZA)

    # ------------------------------------------------------- PAGAMENTOS ----
    p.add_sheet("PAGAMENTOS", larguras={"A": 34, "B": 14, "C": 16, "D": 56})
    s = "PAGAMENTOS"
    p.set(s, "A1", "FORMAS DE PAGAMENTO", X_TITULO)
    for col, titulo in zip("ABCD", ["FORMA", "DESCONTO/ENTRADA", "PARCELAS", "QUANDO"]):
        p.set(s, f"{col}3", titulo, X_CABECALHO)
    formas = [
        ("À vista (PIX)", 0.05, 1, "Na entrega — 5% de desconto (PIX é o meio mais barato para ela)"),
        ("50% na assinatura + 50% na entrega", 0.00, 2, "RECOMENDADO: protege os dois lados em projeto com ajustes"),
        ("2x sem juros", 0.00, 2, "Cartão de crédito"),
        ("3x sem juros", 0.00, 3, "Cartão de crédito — o custo do parcelamento é seu"),
        ("Mensalidade de manutenção", 0.00, 12, "Plano de suporte, cobrado por mês (ver aba PRECOS)"),
    ]
    for i, (forma, desconto, parcelas, quando) in enumerate(formas, start=4):
        p.set(s, f"A{i}", forma, X_NORMAL)
        p.set(s, f"B{i}", desconto, X_PORCENTO)
        p.set(s, f"C{i}", parcelas, X_NUMERO)
        p.set(s, f"D{i}", quando, X_CINZA)

    p.set(s, "A11", "PROPOSTA DE EXEMPLO (valor total do pacote Completo)", X_CABECALHO)
    p.set(s, "A12", "Valor total", X_NORMAL)
    p.set_formula(s, "B12", "PRECOS!C6", X_DINHEIRO_BOLD)
    p.set(s, "A13", "Entrada (50%)", X_NORMAL)
    p.set_formula(s, "B13", "PRECOS!C6*0.5", X_DINHEIRO)
    p.set(s, "A14", "Parcela final (50%)", X_NORMAL)
    p.set_formula(s, "B14", "PRECOS!C6*0.5", X_DINHEIRO)
    p.set(s, "A15", "À vista com 5% de desconto", X_NORMAL)
    p.set_formula(s, "B15", "PRECOS!C6*0.95", X_DINHEIRO)

    # -------------------------------------------------------- ESTRATEGIA ---
    p.add_sheet("ESTRATEGIA", larguras={"A": 34, "B": 22, "C": 66})
    s = "ESTRATEGIA"
    p.set(s, "A1", "ESTRATÉGIA DE PREÇO — como pensar antes de propor", X_TITULO)
    p.set(s, "A2", "Leia antes de cada proposta. Os números abaixo são deste projeto; "
                    "troque pelos seus em cada novo trabalho.", X_TEXTO_ITALICO)
    for col, titulo in zip("ABC", ["PASSO", "VALOR", "COMO USAR"]):
        p.set(s, f"{col}3", titulo, X_CABECALHO)

    linhas = [
        ("1. Valor de mercado (âncora)", "R$ 6.000 a 15.000",
         "Site interativo com conteúdo exclusivo. Diga a faixa ANTES de dar o seu preço: "
         "“no mercado sairia entre 6 e 15 mil”."),
        ("2. Seu preço de 1º projeto", "=PRECOS!C6",
         "Cerca de 40% abaixo da faixa de mercado. É a condição de entrada — "
         "e é o que faz ela fechar agora."),
        ("3. Suas horas investidas", 50,
         "Conte as horas de trabalho real (inclui aprender, testar, publicar). "
         "Isso é o que sustenta o preço quando ela perguntar “por que tão caro?”."),
        ("4. Valor/hora efetivo", "=PRECOS!C6/B6",
         "Se der mais de R$ 100/h, o negócio está saudável mesmo sendo o primeiro projeto."),
        ("5. Custo fixo mensal (seu)", "=CONFIG!B14/12+CONFIG!B16",
         "Domínio ÷ 12 + hospedagem. Hoje: ~R$ 3,33/mês."),
        ("6. Horas/mês de ajustes previstos", 2,
         "Estime pelo que já aconteceu: se ela pede 1 mudança por semana, são 4h/mês."),
        ("7. Valor/hora do seu tempo", 45,
         "Valor de aprendizado no começo. Sobe conforme você ganha experiência e portfólio."),
        ("8. Custo dos ajustes/mês", "=B9*B10",
         "Horas × valor/hora. É isso que a mensalidade precisa cobrir."),
        ("9. Mensalidade mínima (cobre custo + 1h)", "=CONFIG!B14/12+CONFIG!B16+B11",
         "Abaixo disso você trabalha de graça. arredonde para R$ 99 ou R$ 149."),
        ("10. Mensalidade recomendada", "=PRECOS!C16",
         "Plano Profissional: cobre o custo e sobra tempo para evoluir o produto."),
        ("11. Ganho no 1º ano", "=PRECOS!C6+B13*12",
         "Entrega + 12 meses de mensalidade. É o número real do seu ano."),
        ("12. Ganho se ela fechar a Parceria", "=PRECOS!C7+B13*12",
         "A Parceria (jogo novo por trimestre) é o que transforma o projeto em recorrência."),
    ]
    for i, (rotulo, valor, uso) in enumerate(linhas, start=4):
        p.set(s, f"A{i}", rotulo, X_NORMAL)
        if isinstance(valor, str) and valor.startswith("="):
            p.set_formula(s, f"B{i}", valor[1:], X_DINHEIRO)
        elif isinstance(valor, (int, float)):
            p.set(s, f"B{i}", valor, X_NUMERO)
        else:
            p.set(s, f"B{i}", valor, X_DINHEIRO)
        p.set(s, f"C{i}", uso, X_CINZA)

    p.set(s, "A17", "COMO FALAR NA HORA", X_CABECALHO)
    falas = [
        ("Âncora", "“Um site assim, com conteúdo exclusivo, está entre R$ 6 mil e R$ 15 mil no mercado.”"),
        ("Seu preço", "“Como é o meu primeiro projeto, estou fazendo por R$ 5.900 — já com domínio, manual e 3 meses de suporte.”"),
        ("Mensalidade", "“Depois da entrega, a gestão do site (domínio, publicação e ajustes) fica R$ 99 por mês. Sem pegadinha: o código é dela.”"),
        ("Se ela pedir desconto", "“Consigo manter o valor se a entrega for em duas etapas: hoje os jogos 1 e 2, e o resto no mês que vem.”"),
        ("Se ela não quiser mensalidade", "“Tudo bem: o site e o domínio ficam no nome dela. Os ajustes futuros ficam R$ 45/hora.”"),
    ]
    for i, (titulo, fala) in enumerate(falas, start=18):
        p.set(s, f"A{i}", titulo, X_CABECALHO)
        p.set(s, f"B{i}", fala, X_NOTA)

    # ----------------------------------------------------------- NOTAS -----
    p.add_sheet("NOTAS", larguras={"A": 30, "B": 110})
    s = "NOTAS"
    p.set(s, "A1", "COMO USAR ESTA PLANILHA", X_TITULO)
    notas = [
        ("Reaproveitar", "Copie o arquivo e troque o dicionário PROJETO em tools/gerar-planilha.py. "
                         "As fórmulas continuam válidas."),
        ("Células de entrada", "Só mexa na coluna B da aba CONFIG. O resto (RESUMO, ORCAMENTO, "
                                "PAGAMENTOS) se recalcula sozinho."),
        ("Escopo", "Defina sempre o que está INCLUÍDO e o que NÃO está, e quantas rodadas de ajuste "
                   "a cliente tem direito. Sem isso, você trabalha de graça."),
        ("Reserva de horas", "Some 10-15% de folga nas horas. Sempre aparece um \u201cajuste\u201d não previsto."),
        ("Meu primeiro projeto", "Posicione o desconto como condição de entrada (prova de portfólio), "
                                 "não como \u201ctrabaalho barato\u201d. Depois cobre o preço de mercado."),
        ("Custos externos", "Domínio e hospedagem são cobrados da cliente, direto ao registrador. "
                            "Você não deve pagar nem embutir isso no seu preço."),
        ("Forma de pagamento", "50% na assinatura e 50% na entrega é o padrão para projeto com ajustes."),
        ("Mensalidade", "É opcional. Ofereça; se ela não quiser, cobre as alterações avulsas por hora."),
        ("Não prometa", "Prazo de entrega só vale com escopo fechado. Depois de aprovado, mudança de "
                        "escopo = novo orçamento."),
        ("Prova de valor", "Lembre que a entrega inclui manual, treinamento e 3 meses de suporte. "
                          "Isso é o que diferencia de um site feito em uma tarde."),
    ]
    for i, (titulo, texto) in enumerate(notas, start=3):
        p.set(s, f"A{i}", titulo, X_CABECALHO)
        p.set(s, f"B{i}", texto, X_NOTA)

    return p


def main():
    p = montar()
    caminho = Path(p.save(SAIDA))
    print(f"✅ Planilha criada: {caminho} ({caminho.stat().st_size // 1024} KB)")

    # cópia CSV da aba ORCAMENTO (fácil de importar em qualquer planilha)
    csv_path = SAIDA.with_suffix(".csv")
    with open(csv_path, "w", newline="", encoding="utf-8-sig") as arq:
        writer = csv.writer(arq)
        writer.writerow(["ORÇAMENTO — " + PROJETO["nome"]])
        writer.writerow(["Etapa", "Horas", "Valor/hora (R$)", "Subtotal (R$)", "Observação"])
        total_horas = 0
        for etapa, horas, obs in ETAPAS:
            total_horas += horas
            writer.writerow([etapa, horas, "(ver CONFIG)", "(ver CONFIG)", obs])
        writer.writerow(["TOTAL", total_horas, "", "", ""])
        writer.writerow([])
        writer.writerow(["PACOTOS SUGERIDOS"])
        for nome, inclui, preco, forma, prazo in PACOTES:
            writer.writerow([nome, inclui, preco, forma, prazo])
        writer.writerow([])
        writer.writerow(["PLANOS DE MANUTENÇÃO"])
        for nome, inclui, preco in PLANOS:
            writer.writerow([nome, inclui, f"R$ {preco}/mês", "", ""])
    print(f"✅ Versão CSV criada: {csv_path}")


if __name__ == "__main__":
    main()
