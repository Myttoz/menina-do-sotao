# PROMPT — Layout do site “A Menina do Sótão · Jogos Terapêuticos”

> Cole o bloco abaixo inteiro no chat de programação.
> Anexe também o ZIP `menina-do-sotao-referencia.zip` (ou garanta que a pasta
> `menina-do-sotao/` esteja acessível no mesmo ambiente).
>
> Escopo desta fase: **apenas o layout da página inicial**. Não implementar os
> jogos ainda. O objetivo é validar a identidade visual e publicar um link.

---

## 0. Contexto

Sou psicóloga e uso o e-book **“A Menina do Sótão — Guia de Atividades
Terapêuticas para Crianças e Adolescentes”**, de **Helenice Aredes** e **Lívia
Ferreira**, com ilustrações de **Ilvan Filho**, como base para um site de jogos
terapêuticos.

O site será usado por crianças e adolescentes — em muitos casos com TDAH,
autismo ou outras dificuldades intelectuais — no computador e no celular. A
experiência precisa ser **simples, colorida, acolhedora e previsível**. O livro
já tem 8 atividades; nesta primeira fase queremos apenas **dar vida ao layout**
e promover o livro. Os jogos vêm depois.

A referência visual é o próprio e-book. As ilustrações, a paleta e o clima
precisam parecer uma extensão natural do livro, não um site genérico.

---

## 1. Objetivo desta fase

Entregar uma **página inicial responsiva**, publicada, acessível por link, que:

1. apresente a Lelê e o universo do sótão;
2. mostre os 8 jogos do livro como cartões;
3. permita que a criança escolha um nome e um companheiro, salvos **somente no
   aparelho** (sem login, sem e-mail, sem Google);
4. divulgue o livro com capa, sinopse, créditos e links de compra;
5. tenha um espaço discreto para adultos/profissionais;
6. funcione muito bem em celular e desktop;
7. seja fiel às imagens e cores do livro.

**Não implemente a lógica dos jogos nesta fase.** Ao clicar em um jogo, mostre
um aviso gentil: “Este jogo chega na próxima fase. Por enquanto, explore o
layout.” Nada de tabuleiro, quiz ou pontuação ainda.

---

## 2. Antes de começar: arquivos de referência

Já existe uma referência visual funcional nesta pasta:

```
menina-do-sotao/
├── index.html
├── styles.css
├── script.js
├── assets/            (ilustrações extraídas do PDF, fontes, texturas)
└── README.md
```

**Use essa referência como base.** Se você tem acesso à pasta, abra os arquivos,
rode o site e valide/ajuste. Se não tem, use o ZIP anexo. Se nenhum dos dois
estiver disponível, **peça o ZIP ao usuário** — não tente recriar as ilustrações.

O que já está implementado na referência e deve ser preservado:

- paleta, tipografia, cartões, hero, grade de jogos, “Meu cantinho”, faixa do
  livro, bloco “Para adultos”, rodapé e navegação inferior;
- modo calmo, três níveis de texto e som opcional com persistência local;
- perfil local com nome + companheiro (Lelê, dragão, azul, marrom);
- layout responsivo em 360, 390, 768, 1024 e 1440 px.

Seu trabalho é **validar, corrigir o que for necessário, publicar e entregar o
link**. Não comece do zero se a referência estiver disponível.

---

## 3. Regras de ouro

1. **Fidelidade ao livro acima de tudo.** Não redesenhe, não recolorize, não
   corte o rosto da Lelê e não use imagens geradas por IA. Use os arquivos
   originais extraídos do PDF.
2. **A Lelê é a protagonista.** Ela deve aparecer grande, inteira e
   reconhecível no hero. O vestido lilás com flores, o cabelo dourado ondulado,
   a pele e o sorriso não mudam.
3. **Simples para quem tem TDAH/autismo.** Uma ação principal por tela, botões
   grandes, textos curtos, nada de excesso de estímulo, nada de pressa.
4. **Colorido, mas não barulhento.** Cores do livro, contraste alto, áreas de
   respiro. Nada de neon, nada de arco-íris como fundo inteiro.
5. **Sem login.** Nome + companheiro salvos em `localStorage`. Nada de e-mail,
   Google, Facebook, senha ou servidor.
6. **Sem backend.** Site estático. Nada de analytics, cookies de terceiros ou
   envio de dados.
7. **Mobile-first de verdade.** A maioria vai usar no celular. Teste em 360 px.
8. **Nada de jogos nesta fase.** Só o layout e as interações de navegação.
9. **Português do Brasil, acolhedor e direto.** “Você”, frases curtas, sem
   infantilizar adolescentes, sem termos clínicos no texto da criança.
10. **Promova o livro.** Capa, autoria, ilustrador, links reais e créditos.

---

## 4. Identidade visual

### 4.1 Paleta (amostrada do e-book)

Use exatamente estes tokens:

```css
--cream: #FBEFDE;        /* fundo principal */
--cream-2: #FDF7EC;      /* cartões e superfícies */
--paper: #F6E8DD;        /* textura de papel */
--plum: #662B75;         /* títulos e texto forte */
--plum-deep: #4A1E55;    /* corpo de texto */
--plum-soft: #8A5B8E;    /* textos de apoio */
--mauve: #D3A9C5;        /* molduras e fundos */
--mauve-soft: #EAD6E4;   /* adesivos e detalhes */
--rose: #C082A9;         /* vestido da Lelê */
--gold: #E8C05A;         /* botões principais */
--gold-deep: #C99A32;    /* sombra dos botões */
--gold-soft: #F8E1A5;    /* faixa do livro */
--teal: #34676C;         /* contorno do tabuleiro */
--teal-bright: #24A0B7;  /* foco e detalhes */
--olive: #98935B;        /* dragão verde */
--blue: #5C7C99;         /* monstro azul */
--brown: #7D503F;        /* monstro marrom */
--pink: #F3B6C8;         /* corações */
--periwinkle: #AFC8F0;   /* corações e quiz */
```

Regras de uso:

- Fundo sempre creme (`--cream`), com textura de papel a 5% e lavagens suaves
  de mauve/dourado nas bordas.
- Títulos e texto forte em `--plum`; corpo em `--plum-deep`.
- Cartões: moldura externa em tom pastel + painel interno creme, como os
  cartões do livro.
- Botão principal: dourado com texto plum e sombra inferior sólida
  (`box-shadow: 0 5px 0 var(--gold-deep)`).
- Botão secundário: creme com borda plum.
- Nunca use texto branco sobre mauve claro (contraste insuficiente).
- O arco-íris é um detalhe: arco atrás da Lelê e uma linha fina de 6 px. Não use
  como fundo de seção.

### 4.2 Tipografia

- **Títulos:** Baloo 2 (700/800). Arredondada, grossa, próxima das chamadas do
  livro.
- **Corpo:** Nunito (400/600/700/800). Muito legível.
- **Apoio manuscrito:** Patrick Hand, só no balão de fala da Lelê e em citações
  curtas.
- **Logotipo:** use a imagem `assets/logo.webp`. Nunca redigite o logotipo.
- Tamanhos mínimos: corpo 18 px no desktop e 17–18 px no celular; textos
  pequenos nunca abaixo de 13 px.
- Entrelinha 1.5–1.65. Largura de linha confortável (45–60 caracteres).
- Não use caixa alta em textos longos; use apenas nos “eyebrows” com
  `letter-spacing`.

### 4.3 Formas e motivos do livro

- **Arco/portal:** o hero é um arco grande (como a janela do sótão), em mauve,
  com borda dourada fina. A Lelê fica dentro, em pé, com o arco-íris atrás.
- **Cartões em camadas:** moldura pastel + painel creme interno, cantos bem
  arredondados (20–28 px). Isso repete os cartões das atividades.
- **Adesivos:** etiquetas em formato de pílula, com borda plum e sombra sólida,
  levemente rotacionadas (“Sem pressa”, “Do seu jeito”).
- **Balão de fala:** branco/creme, contorno escuro de 2,5 px, rabicho, fonte
  Patrick Hand. A Lelê diz: “Oi! Eu sou a Lelê. Pode entrar!”
- **Fios dourados:** linhas onduladas no topo, inspiradas no cabelo da Lelê,
  em SVG, opacidade 30–55%.
- **Estrelinhas:** sparkles de 4 pontas em dourado/plum, poucos e discretos.
- **Textura:** papel creme do livro a 5% de opacidade.
- **Padrão de escudos:** usar `shields-pattern.webp` a 10% na faixa do livro.

### 4.4 Ilustrações

Use os arquivos exatamente como estão, sem filtros que alterem as cores. As
imagens têm fundo transparente quando necessário. Não troque a Lelê por
emoji, clipart, personagem genérica ou desenho novo.

Mapeamento recomendado:

| Arquivo | Uso |
|---|---|
| `logo.webp` | logotipo no cabeçalho e rodapé |
| `lele-doll.webp` | Lelê de corpo inteiro no hero |
| `lele-full.webp` | Lelê de braços abertos (reserva) |
| `lele-happy.webp` | cartão 8 — Caixa de ferramentas |
| `lele-pillow.webp` | cartão 2 — O que eu preciso agora? |
| `pawn-lele.webp` | cartão 1 e avatar |
| `pawn-dragon.webp` | avatar “Dragão” |
| `pawn-blue.webp` | avatar “Azul” |
| `pawn-brown.webp` | avatar “Marrom” |
| `dragon-green.webp` | cartão 6 — Quais são meus dragões? |
| `lele-yellowdragon.webp` | cartão 7 — Como derrotar meus dragões? |
| `lock-key.webp` | cartão 3 — A chave do sótão |
| `dollhouse.webp` | cartão 4 — O que tem no meu sótão? |
| `book-cover.webp` | capa do livro na seção de divulgação |
| `paper-texture.webp` | textura de fundo |
| `shields-pattern.webp` | padrão da faixa do livro |
| `house-attic.webp` | reserva para o jogo 3 |
| `attic-window.webp` | reserva para o jogo 4 |
| `knight-scene.webp` | reserva para o jogo 7 |
| `knight-dragon.webp` | reserva para o jogo 7 |
| `board-game.webp` | tabuleiro do livro (fase futura) |
| `cover-art.webp` | arte da capa (fase futura) |
| `cover-scene.webp` | arte da capa (fase futura) |
| `lele-bed.webp` | reserva |
| `lele-face.webp` | favicon/avatar |
| `favicon.png` | favicon |

Textos alternativos:

- Hero: “Lelê, a menina do sótão: cabelos dourados e ondulados, vestido lilás
  com flores, sorriso aberto e braços estendidos.”
- Capa: “Capa do livro A Menina do Sótão, com a Lelê de vestido lilás, um dragão
  verde, um monstro azul e um arco-íris ao fundo.”
- Arte dos cartões: `alt=""` (decorativa; o título do cartão já descreve o jogo).
- Avatares: `alt=""` (o rótulo ao lado já nomeia o personagem).
- Logotipo: `alt="A Menina do Sótão"`.

---

## 5. Estrutura da página

Ordem das seções: **Cabeçalho → Hero → Divisor arco-íris → Jogos → Meu cantinho
→ Livro → Para adultos → Rodapé → Navegação inferior (mobile)**.

### 5.1 Cabeçalho

- Fixo no topo, fundo creme translúcido com blur, borda inferior suave.
- Esquerda: logotipo (imagem, 168 px no desktop; 118 px no celular) + etiqueta
  “JOGOS TERAPÊUTICOS” em caixa alta pequena.
- Centro (desktop): links “Jogos”, “Meu cantinho”, “O livro”, “Para adultos”.
- Direita: botões redondos de 44 px:
  - **Modo calmo** (folha);
  - **Aa** (tamanho do texto);
  - **Som** (alto-falante; oculto no celular para não apertar o cabeçalho);
  - **Perfil**: chip com avatar + “Entrar” ou o nome salvo.
- No celular: logo + modo calmo + Aa + perfil. Nada de menu hambúrguer.

### 5.2 Hero

Layout desktop em 2 colunas; no celular, uma coluna centralizada.

Texto (exato):

- Eyebrow: `UM LUGAR SEGURO PARA SENTIR`
- Título: `Vem brincar no meu sótão!` (com “sótão” destacado por um traço
  dourado desenhado à mão)
- Parágrafo: `Aqui, você pode conhecer suas emoções, dar nome aos seus dragões e
  descobrir a sua força. No seu tempo, do seu jeito.`
- Botão principal: `Começar a brincar →` (leva para #jogos)
- Botão secundário: `Conhecer a Lelê` (leva para #livro)
- Nota: `Você não precisa de conta. É só entrar.`

Arte:

- Arco mauve de 420 × 470 px (desktop) / 300 × 360 px (celular), borda dourada
  fina, raio superior de 230 px.
- Arco-íris de 6 faixas atrás da Lelê.
- Lelê de corpo inteiro (`lele-doll.webp`) com 280 px (desktop) / 220 px
  (celular), flutuando suavemente (respeitar `prefers-reduced-motion`).
- Balão de fala no canto superior esquerdo: “Oi! Eu sou a Lelê. Pode entrar!”
- Dois adesivos: “Sem pressa” (dourado, canto inferior direito) e “Do seu jeito”
  (mauve, canto inferior esquerdo).

### 5.3 Divisor

Linha arco-íris de 160 × 6 px, centralizada, com as 6 cores do livro.

### 5.4 Jogos

- Eyebrow: `8 CANTINHOS PARA EXPLORAR`
- Título: `Escolha um jogo`
- Subtítulo: `Cada jogo é uma porta para você se conhecer melhor. Pode começar
  por onde quiser.`
- Grade: 4 colunas no desktop, 2 no celular. Cada cartão:
  - moldura pastel + painel creme;
  - número em círculo dourado;
  - ilustração do livro;
  - título;
  - descrição curta;
  - link “Jogar →” alinhado ao fundo.
- Nota final: `Não existe jeito certo. Você pode fazer no seu tempo e pedir
  ajuda quando quiser.`

Conteúdo dos 8 cartões (usar exatamente):

| # | Título | Descrição | Imagem | Tom |
|---|---|---|---|---|
| 1 | Quem sou eu? | Monte seu autorretrato e celebre o que te faz único. | `pawn-lele.webp` | rosa |
| 2 | O que eu preciso agora? | Um quiz gentil para descobrir o que seu coração pede hoje. | `lele-pillow.webp` | azul-pervinca |
| 3 | A chave do sótão | Quem pode entrar em cada cômodo da sua confiança? | `lock-key.webp` | dourado |
| 4 | O que tem no meu sótão? | Encha sua caixinha com o que te faz bem. | `dollhouse.webp` | verde-sálvia |
| 5 | Recadinho do coração | Escreva um carinho para alguém especial. | corações em SVG | rosa-claro |
| 6 | Quais são meus dragões? | Dê nome e tamanho para o que te incomoda. | `dragon-green.webp` | oliva |
| 7 | Como derrotar meus dragões? | Jogue o tabuleiro e encontre suas estratégias. | `lele-yellowdragon.webp` | mauve |
| 8 | Caixa de ferramentas | Guarde o que te acalma e te dá coragem. | `lele-happy.webp` | azul-petróleo |

Cores dos cartões (pares moldura/fundo):

```css
.tint-rose   { --tint: #F7DDE8; --tint-2: #EFC6D9; }
.tint-peri   { --tint: #E4EBF8; --tint-2: #CBD9F1; }
.tint-gold   { --tint: #F8E9C2; --tint-2: #F1D99A; }
.tint-sage   { --tint: #E7ECD9; --tint-2: #D3DCB9; }
.tint-pink   { --tint: #FBE3EA; --tint-2: #F5C6D5; }
.tint-olive  { --tint: #ECECD9; --tint-2: #D9D7AE; }
.tint-mauve  { --tint: #F1DFEB; --tint-2: #E2C4D8; }
.tint-teal   { --tint: #DDECEC; --tint-2: #BFDCDD; }
```

### 5.5 Meu cantinho

Painel em gradiente mauve, com moldura pontilhada interna, avatar em círculo
dourado e formulário.

Texto:

- Eyebrow: `SEU ESPAÇO`
- Título: `Meu cantinho`
- Texto: `Como você quer ser chamado? Escolha um nome e um companheiro para
  guardar seu caminho.`
- Campo: placeholder `Seu nome ou apelido` (máx. 20 caracteres).
- Legenda: `Escolha seu companheiro`
- Opções: Lelê, Dragão, Azul, Marrom (imagens `pawn-*.webp`).
- Botão: `Guardar neste aparelho`
- Microcopy: `Fica salvo só neste aparelho. Nada vai para a internet.`
- Link discreto: `Agora não`

Comportamento:

- Salvar `{ name, avatar }` em `localStorage` na chave `lele:v1:profile`.
- Atualizar o chip do cabeçalho com o nome e o avatar escolhidos.
- Se o nome estiver vazio, mostrar um aviso gentil e focar o campo.
- Sem senha, sem e-mail, sem conta. A criança pode pular (“Agora não”).

### 5.6 Livro

Faixa dourada com o padrão de escudos, em 2 colunas no desktop e 1 no celular.

- Esquerda: capa do livro (`book-cover.webp`) com leve inclinação 3D
  (`rotateY(-10deg)`), sombra e selo “LIVRO ORIGINAL”.
- Direita:
  - Eyebrow: `A HISTÓRIA QUE MORA AQUI`
  - Título: `A Menina do Sótão`
  - Texto: `Lelê é alegre, animada e espoleta. Como um vento forte, sente muita
    alegria — e também muita raiva e medo. No sótão, ela encontra um lugar
    seguro para sentir, entender e se fortalecer.`
  - Citação: `“Algumas histórias não terminam quando o livro se fecha.”`
  - Créditos: `Livro de Helenice Aredes · Ilustrações de Ilvan Filho`
  - Botões:
    - `Comprar e-book` → https://go.hotmart.com/S103121350R
    - `Livro físico` → https://go.hotmart.com/T102451786K
  - Abrir os links em nova aba com `rel="noopener"`.

### 5.7 Para adultos

Um `<details>` recolhível, discreto, para não poluir a página da criança.

- Resumo: `Para adultos: como acompanhar` + ícone de pessoas + “+”.
- Conteúdo: `Este é um espaço feito para a criança. Acompanhe se ela quiser,
  sem pressa e sem corrigir. As atividades do livro foram adaptadas para o
  navegador e podem ser feitas em conjunto.`
- Links: `Guia do profissional`, `Como usar os jogos`, `Privacidade`
  (placeholders nesta fase).
- Aviso: `As atividades não substituem acompanhamento psicológico.`

### 5.8 Rodapé

Fundo plum, texto creme, 4 colunas no desktop e empilhado no celular.

- Coluna 1: logotipo em branco + `Jogos terapêuticos inspirados no livro
  “A Menina do Sótão”.`
- Coluna 2: `Jogar` → Todos os jogos, Meu cantinho.
- Coluna 3: `O livro` → Conhecer, Comprar e-book, Livro físico, Para adultos.
- Coluna 4: `Créditos` → `Criado por Helenice Aredes e Lívia Ferreira.
  Ilustrações de Ilvan Filho.` + Instagram:
  - https://instagram.com/psicologaliviaferreiras
  - https://instagram.com/ilvan_filho
  - https://instagram.com/psicologa_helenicearedes
- Linha final: `Seus dados ficam neste aparelho. Nada é enviado para a internet.`
  + `© 2026 A Menina do Sótão.`

### 5.9 Navegação inferior (somente mobile)

Barra fixa com 4 itens: **Início, Jogos, Cantinho, Livro**. Ícones de linha +
rótulo. Alvo mínimo de 48 px. Item ativo com pílula dourada. Respeitar
`env(safe-area-inset-bottom)`. Adicionar `padding-bottom` no body para não
cobrir o conteúdo.

---

## 6. Responsividade

Testar em: **360, 390, 768, 1024, 1440 px**.

Desktop (≥ 1081 px):

- largura máxima 1180 px, gutters de 24 px;
- header 84 px; hero em 2 colunas; grade 4 × 2; livro em 2 colunas;
- rodapé em 4 colunas.

Tablet (681–1080 px):

- hero em 1 coluna, texto centralizado;
- grade 2 colunas;
- “Meu cantinho” e livro em 1 coluna;
- rodapé em 2 colunas.

Celular (≤ 680 px):

- header 72 px; logo 118 px; som oculto;
- hero centralizado; arco 300 × 360; Lelê 220 px;
- botões ocupam a largura toda;
- grade 2 colunas, cartões compactos;
- “Meu cantinho” centralizado, avatar no topo;
- livro em 1 coluna, capa 210 px;
- rodapé em 1 coluna;
- navegação inferior visível.

Regras:

- Zero rolagem horizontal em qualquer largura.
- Não usar `position: fixed` para elementos que possam cobrir conteúdo, exceto
  header e bottom nav.
- Testar com o texto em 125% (botão Aa) e garantir que nada quebre.

---

## 7. Acessibilidade e neurodiversidade

Isso não é opcional. O público inclui crianças com TDAH, autismo e dificuldades
intelectuais.

- **Alvos de toque** ≥ 48 × 48 px; espaçamento ≥ 8 px.
- **Texto** ≥ 16 px (ideal 18 px); contraste mínimo 4.5:1.
- **Uma ação principal por tela.** O botão dourado é sempre o caminho mais
  óbvio.
- **Nada de tempo, cronômetro, ranking ou “você errou”.** O tom é “você pode”,
  “do seu jeito”, “sem pressa”.
- **Nada de autoplay** de som/vídeo; som começa desligado.
- **Nada de flashing**, parallax agressivo ou animações rápidas.
- **Modo calmo:** desliga animações, esconde adesivos, reduz a opacidade das
  decorações e deixa o fundo mais liso. Persistir em `localStorage`.
- **Aa:** três níveis (100%, 112,5%, 125%), persistidos. Usar `rem` para que o
  texto realmente cresça.
- **Som:** botão opcional, com chime suave; persistir. No celular, pode ficar
  oculto no header e ser acessado depois no “Meu cantinho”.
- **`prefers-reduced-motion`:** respeitar e desligar flutuação/twinkle.
- **Foco visível:** outline de 3 px em teal, com offset.
- **Navegação por teclado:** todos os links/botões acessíveis; skip link.
- **Semântica:** header, nav, main, section, footer; um H1 por página; headings
  em ordem.
- **Alt text:** descritivo para a Lelê e a capa; `alt=""` para arte decorativa
  dos cartões e avatares.
- **Nunca usar cor como única informação.** Números, rótulos e ícones ajudam.
- **Textos curtos.** Evitar parágrafos com mais de 3 linhas no celular.
- **Linguagem simples.** Sem metáforas não explicadas; “dragões” é uma metáfora
  do livro e pode ser explicada no jogo depois.
- **Sem pop-ups** na entrada. O perfil é opcional e inline.
- **Privacidade:** nada de analytics, pixels, cookies de terceiros ou envio de
  nome para servidor.

---

## 8. Interações e armazenamento local

Nesta fase, implementar apenas:

1. **Scroll suave** para âncoras (respeitando reduced motion).
2. **Modo calmo** (toggle no header).
3. **Tamanho do texto** (Aa, 3 níveis).
4. **Som** (toggle; chime suave; default off).
5. **Perfil local** (nome + avatar; salvar/ler; atualizar chip).
6. **Bottom nav** com item ativo conforme a seção visível.
7. **Para adultos** (`<details>` nativo).
8. **Clique nos jogos:** toast “Este jogo chega na próxima fase. Por enquanto,
   explore o layout.” (não navegar para lugar nenhum).

Chaves de `localStorage` (prefixo `lele:v1:`):

```
lele:v1:profile  → { "name": "...", "avatar": "lele|dragon|blue|brown" }
lele:v1:calm     → true | false
lele:v1:font     → 0 | 1 | 2
lele:v1:sound    → true | false
```

Tratar `localStorage` indisponível (modo privado) sem quebrar a página.

---

## 9. Conteúdo e links reais

- **E-book (Hotmart):** https://go.hotmart.com/S103121350R
- **Livro físico (Hotmart):** https://go.hotmart.com/T102451786K
- **Instagram:**
  - https://instagram.com/psicologaliviaferreiras
  - https://instagram.com/ilvan_filho
  - https://instagram.com/psicologa_helenicearedes
- **Créditos obrigatórios:**
  - E-book terapêutico: Helenice Aredes e Lívia Ferreira
  - Ilustrações: Ilvan Filho
  - Obra original: *A Menina do Sótão*, de Helenice Aredes

Não inventar URLs, não trocar os links, não remover os créditos.

---

## 10. O que NÃO fazer

- ❌ Redesenhar a Lelê, os dragões ou os monstros.
- ❌ Usar IA para gerar imagens, stock photos, emojis como personagens ou
  cliparts genéricos.
- ❌ Alterar as cores do vestido, do cabelo, da pele ou dos dragões.
- ❌ Usar fundo escuro, neon, gradientes corporativos ou estética “SaaS”.
- ❌ Usar texto branco sobre mauve claro.
- ❌ Criar login, senha, e-mail, Google/Facebook, backend ou analytics.
- ❌ Implementar os jogos, tabuleiro, quiz ou pontuação nesta fase.
- ❌ Usar mais de 3 fontes (Baloo 2, Nunito, Patrick Hand) + o logotipo.
- ❌ Adicionar pop-ups, banners, carrosséis automáticos ou vídeos.
- ❌ Usar animações rápidas, flashing ou parallax.
- ❌ Deixar links quebrados ou imagens 404.
- ❌ Publicar sem testar no celular.

---

## 11. Critérios de aceite

A entrega só está pronta quando:

- [ ] A página parece uma extensão do livro: creme, plum, mauve, dourado,
      cartões pastel e ilustrações originais.
- [ ] A Lelê aparece inteira, reconhecível e sem distorção no hero.
- [ ] Os 8 jogos aparecem com os títulos e descrições exatos.
- [ ] A seção do livro tem capa, sinopse, créditos e os 2 links da Hotmart.
- [ ] Os créditos e Instagram estão corretos.
- [ ] Funciona em 360, 390, 768, 1024 e 1440 px, sem rolagem horizontal.
- [ ] Botões com ≥ 48 px; texto ≥ 16 px (ideal 18 px).
- [ ] Contraste adequado; nada de branco sobre mauve.
- [ ] Modo calmo, Aa e perfil persistem após recarregar.
- [ ] `prefers-reduced-motion` respeitado.
- [ ] Navegação por teclado e foco visível.
- [ ] Todas as imagens têm alt text ou `alt=""`.
- [ ] Nenhum erro no console; nenhum 404.
- [ ] A página abre sem login e sem backend.
- [ ] O link público funciona no celular e no desktop.

---

## 12. Entrega e link

Entregue:

1. **Link público** (HTTPS) para visualização, funcionando no celular e no
   desktop. Opções: Netlify Drop, Vercel, GitHub Pages ou o preview do seu
   ambiente.
2. **Código-fonte** completo (HTML/CSS/JS + assets) ou repositório.
3. **Resumo** do que foi implementado e de qualquer desvio em relação a este
   briefing.
4. **Print ou confirmação** de teste em 390 px e 1440 px.

Preferência para esta fase: **site estático** (HTML + CSS + JS puro), sem build,
para publicar rápido e abrir em qualquer lugar. Se usar React/Vite, garanta
build estático e deploy do `dist/`.

Se estiver em um ambiente com preview, **gere o link e me envie**. Se não
conseguir publicar, entregue os arquivos e o passo a passo de publicação
(Netlify Drop é o mais simples: arrastar a pasta).

---

## 13. Tom e intenção

O site deve parecer **entrar no sótão da Lelê**: um lugar quente, seguro,
colorido e sem pressa. Não é um consultório, não é um teste, não é um jogo de
competição. É um convite gentil para a criança se conhecer.

- Fale com a criança, não sobre ela.
- Use “você”, “seu tempo”, “do seu jeito”.
- Não use “paciente”, “diagnóstico”, “tratamento” no texto da criança.
- Para adultos, o tom pode ser mais direto e profissional.
- O livro é a raiz de tudo: cite, mostre a capa, dê crédito, facilite a compra.

**Comece agora.** Primeiro valide a referência, depois publique e me mande o
link. Se algo do briefing estiver ambíguo, tome a decisão mais simples e
acolhedora — e registre a decisão no resumo final.

---

## 14. Status em 11/11/2026

- Layout da página inicial concluído e testado em 360, 390, 768, 1024 e 1440 px,
  inclusive com texto em 125%, modo calmo, perfil local e toasts.
- A Lelê do hero foi substituída pela versão limpa extraída da página 5 do PDF
  (`assets/lele-doll-v2.webp`).
- Helenice Aredes aparece em destaque como psicóloga criadora da obra, na seção
  do livro e no rodapé.
- Itens ainda não implementados aparecem com o selo “em breve”, sem links mortos.
- A publicação pública foi **adiada** por decisão do projeto: o link será
  liberado depois dos jogos 6 e 2, para a apresentação à psicóloga.
- Próximos jogos: **6 — Quais são meus dragões?** e **2 — O que eu preciso agora?**.
