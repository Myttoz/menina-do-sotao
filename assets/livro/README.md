# Ilustrações originais do livro — "A Menina do Sótão"

Esta pasta guarda as **ilustrações originais** extraídas do PDF do livro
*"A Menina do Sótão — ebook terapêutico"*, de **Helenice Aredes**
(ilustrações de **Lívia Ferreira** e **Ilvan Filho**).

**Autoria:** todo o material desta pasta é obra da autora e do ilustrador do livro.
Esta pasta fica **apenas no repositório privado** — o build público
(`tools/gerar-site-publico.py`) **não** copia esta pasta.

---

## Como estas imagens foram extraídas

A partir do PDF do livro, com o comando:

```bash
pdfimages -f <página> -l <página> -png "A menina do sotão - ebook terapêutico.pdf" prefixo
```

Nenhuma imagem foi gerada por IA aqui: são todas do livro.

---

## O que tem em cada arquivo

| Arquivo | O que é | Página do livro |
|---|---|---|
| `capa.webp` | a capa do livro | 1 |
| `casa-no-cabelo.webp` | a casa no cabelo da Lelê, com o penhasco | 10 (início da Atividade 3) |
| `sotao-interior.webp` | o sótão por dentro: arco-íris, notas, borboletas | 13 (Atividade 4) |
| `lele-coracao.webp` | a Lelê fazendo um coração com as mãos | 15 (Atividade 5) |
| `cadeado-e-chave.webp` | o cadeado e a chave entre as mechas | 13 (Atividade 4) |
| `casa-de-boneca.webp` | a casa de boneca (foto) | 10 (Atividade 3) |
| `lele-voando.webp` | a Lelê voando, cabelo ao vento | 10 |
| `lele-na-janela.webp` | a Lelê na janela | 6 (Atividade 1) |
| `lele-preocupada.webp` | a Lelê com medo | 7 |
| `padrao-coracoes.webp` | o padrão de corações (faixa do topo da página) | 15 |
| `dado-do-jogo.webp` | a máscara do dado para montar | 21 (Atividade 7) |
| `peca-lele.webp` | a peça da Lelê no tabuleiro | 21 |
| `pecas-leleme-dragoes.webp` | Lelê e os dragões, peças do tabuleiro | 21 |

---

## Onde essas imagens já são usadas no site

| Arquivo do site | Origem |
|---|---|
| `assets/capa-livro.webp` | `capa.webp` (fundo leve do recadinho impresso) |
| `assets/recadinho-livro.webp` | `lele-coracao.webp` (intro do jogo 5) |
| `assets/padrao-coracoes.webp` | `padrao-coracoes.webp` (fundo dos recadinhos) |
| `assets/sotao-livro.webp` | `sotao-interior.webp` (intro do jogo 4) |
| `tools/refs/livro-sotao.png` | `sotao-interior.webp` (referência para gerar imagens com IA) |
| `tools/refs/livro-casa-cabelo.png` | `casa-no-cabelo.webp` (referência para gerar imagens com IA) |

---

## Observações

- Os arquivos são **WebP** (otimizados) — os originais em PNG ficaram só na máquina
  onde foram extraídos.
- As versões com fundo transparente (`dado-do-jogo`, `peca-lele`,
  `pecas-leleme-dragoes`) mantiveram o canal alfa do PDF.
- O PDF original do livro fica em `~/Downloads/A menina do sotão - ebook terapêutico.pdf`
  e também dentro do **zip de backup** do projeto.
- Se for gerar mais imagens com IA a partir destas referências, use
  `tools/gerar-imagens.py` (a chave da IA fica fora do repositório).
