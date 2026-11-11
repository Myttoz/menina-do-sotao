# A Menina do Sótão · Jogos Terapêuticos

Layout de referência da **fase 1** (página inicial), feito a partir do e-book
*Guia de Atividades Terapêuticas para Crianças e Adolescentes*, de Helenice Aredes
e Lívia Ferreira, com ilustrações de Ilvan Filho.

> Esta fase é o layout da página inicial. Os jogos 6 e 2 são os próximos.
> Não há login, banco de dados, analytics ou envio de dados para servidor.

## Como visualizar

Na pasta do projeto:

```bash
python3 -m http.server 8123
```

Abra `http://localhost:8123`.

Ou simplesmente abra `index.html` no navegador (alguns recursos de fonte podem
ser bloqueados pelo protocolo `file://`; o servidor local é mais fiel).

## O que já está pronto

- Página inicial responsiva (mobile-first), com:
  - cabeçalho fixo com logo, navegação, modo calmo, tamanho do texto e perfil;
  - hero com a Lelê, arco-íris, balão de fala e adesivos;
  - grade com os 8 jogos do livro (com aviso “em breve” ao clicar);
  - “Meu cantinho” com nome + companheiro salvos em `localStorage`;
  - faixa de divulgação do livro com capa, sinopse, créditos e links da Hotmart;
  - bloco “Para adultos” recolhível, com itens marcados “em breve”;
  - rodapé com créditos e redes sociais;
  - navegação inferior fixa no celular, com destaque da seção visível.
- Modo calmo, três níveis de texto e som opcional, todos persistidos localmente.
- Ilustrações extraídas do PDF, sem redesenho e sem IA.
- Fontes locais (Baloo 2, Nunito e Patrick Hand), sem depender do Google Fonts.

### Testes feitos em 11/11/2026

- Larguras de 360, 390, 768, 1024 e 1440 px: sem rolagem horizontal.
- Texto em 125%: sem estouro de layout; o nome no chip é encurtado com reticências.
- Toasts, modo calmo, perfil, prévia de avatar e persistência após recarregar: OK.
- “Para adultos” aberto: três itens com selo “em breve”, sem links mortos.
- Sem imagens quebradas e sem âncoras internas inválidas.

## Paleta (amostrada do e-book)

| Token | Hex | Uso |
|---|---|---|
| `--cream` | `#FBEFDE` | fundo principal |
| `--cream-2` | `#FDF7EC` | cartões e superfícies |
| `--paper` | `#F6E8DD` | textura de papel |
| `--plum` | `#662B75` | títulos e texto forte |
| `--plum-deep` | `#4A1E55` | corpo de texto |
| `--plum-soft` | `#8A5B8E` | textos de apoio |
| `--mauve` | `#D3A9C5` | molduras e fundos |
| `--mauve-soft` | `#EAD6E4` | adesivos e detalhes |
| `--rose` | `#C082A9` | vestido da Lelê |
| `--gold` | `#E8C05A` | botões principais |
| `--gold-deep` | `#C99A32` | sombra dos botões |
| `--gold-soft` | `#F8E1A5` | faixa do livro |
| `--teal` | `#34676C` | contorno do tabuleiro |
| `--teal-bright` | `#24A0B7` | foco e detalhes |
| `--olive` | `#98935B` | dragão verde |
| `--blue` | `#5C7C99` | monstro azul |
| `--brown` | `#7D503F` | monstro marrom |
| `--pink` | `#F3B6C8` | corações |
| `--periwinkle` | `#AFC8F0` | corações e quiz |

## Tipografia

- **Baloo 2** (700/800): títulos, botões e números.
- **Nunito** (400–800): corpo de texto.
- **Patrick Hand**: balão de fala e citações curtas.
- O logotipo é imagem (`assets/logo.webp`), não fonte.

## Estrutura

```
menina-do-sotao/
├── index.html
├── styles.css
├── script.js
├── assets/
│   ├── logo.webp
│   ├── lele-doll-v2.webp       # Lelê de corpo inteiro (hero, recorte limpo)
│   ├── lele-doll.webp          # versão antiga, mantida como referência
│   ├── lele-full.webp          # Lelê de braços abertos (recorte)
│   ├── lele-happy.webp         # cartão 8
│   ├── lele-pillow.webp        # cartão 2
│   ├── pawn-lele.webp          # cartão 1 e avatar
│   ├── pawn-dragon.webp        # avatar
│   ├── pawn-blue.webp          # avatar
│   ├── pawn-brown.webp         # avatar
│   ├── dragon-green.webp       # cartão 6
│   ├── lele-yellowdragon.webp  # cartão 7
│   ├── lock-key.webp           # cartão 3
│   ├── dollhouse.webp          # cartão 4
│   ├── book-cover.webp         # capa do livro
│   ├── paper-texture.webp      # textura de fundo
│   ├── shields-pattern.webp    # padrão da faixa do livro
│   ├── house-attic.webp        # reserva para o jogo 3
│   ├── attic-window.webp       # reserva para o jogo 4
│   ├── knight-scene.webp       # reserva para o jogo 7
│   ├── knight-dragon.webp      # reserva para o jogo 7
│   ├── board-game.webp         # tabuleiro do livro (fase futura)
│   ├── cover-art.webp          # arte da capa (fase futura)
│   ├── cover-scene.webp        # arte da capa (fase futura)
│   ├── lele-bed.webp           # reserva
│   ├── lele-face.webp          # favicon/avatar
│   ├── favicon.png
│   └── fonts/
│       ├── baloo-2-700.woff2
│       ├── nunito-400.woff2
│       └── patrick-hand-400.woff2
└── README.md
```

## Créditos

- **Criação e coordenação:** psicóloga **Helenice Aredes**
- **E-book terapêutico:** Helenice Aredes e Lívia Ferreira
- **Ilustrações:** Ilvan Filho
- **Obra original:** *A Menina do Sótão*, de Helenice Aredes
- **Instagram:** [@psicologaliviaferreiras](https://instagram.com/psicologaliviaferreiras),
  [@ilvan_filho](https://instagram.com/ilvan_filho),
  [@psicologa_helenicearedes](https://instagram.com/psicologa_helenicearedes)
- **E-book (Hotmart):** https://go.hotmart.com/S103121350R
- **Livro físico (Hotmart):** https://go.hotmart.com/T102451786K

As ilustrações pertencem aos autores/ilustrador e foram usadas aqui como
referência de layout para o projeto da psicóloga. Antes de publicar, confirme a
autorização de uso das imagens com os detentores dos direitos.

## Próximas fases (não implementadas)

1. Jogos reais, começando pelos 8 do livro.
2. Perfil local com nome + PIN de figuras (opcional, sem e-mail).
3. Progresso em estrelas, sem notas ou ranking.
4. Leitura em voz alta (Web Speech API) e modo calmo mais completo.
5. “Mapa do sótão” como caminho de progresso.
6. Versão React/Vite + empacotamento futuro para Android/iOS.
