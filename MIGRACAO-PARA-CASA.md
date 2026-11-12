# Migração do projeto "A Menina do Sótão" para o notebook pessoal + nuvem

Este guia é para você levar o projeto **do notebook da empresa para o seu notebook pessoal**
e, de lá, publicar a **versão pública** (só os jogos 1 e 2) no GitHub Pages, mantendo a
versão **completa** (8 jogos) só com você.

---

## 0. Resumo em 5 linhas

| Onde | O quê | Como |
|---|---|---|
| **Notebook da empresa** (aqui) | projeto completo, 8 jogos | você continua trabalhando aqui |
| **Seu notebook pessoal** | projeto completo, 8 jogos | cópia da pasta + `git` (passo 2) |
| **GitHub — repositório privado** | projeto completo (código e imagens) | backup na nuvem, só você vê (passo 3) |
| **GitHub — repositório público** | **só os jogos 1 e 2** | site no ar para apresentar (passo 4) |
| **Backup local** | um `.zip` do projeto | se o GitHub falhar (passo 5) |

> O site **não tem servidor, banco de dados nem login**. Tudo é HTML + CSS + JS e os
> dados da criança ficam no aparelho (localStorage). "Servidor" aqui é só o comando
> `python3 -m http.server`, que serve a pasta para você testar.

---

## 1. O que copiar (do notebook da empresa para o pessoal)

A pasta do projeto é esta:

```
/home/infra/Documentos/Pessoal/APPWEB-Menina-do--sotao
```

Ela tem ~5 MB (com as imagens) + o histórico do Git.

### Opção A — via pen drive / HD externo (mais simples)

1. Copie a pasta inteira para um pendrive:
   ```bash
   cd /home/infra/Documentos/Pessoal
   zip -r /media/SEU_PENDRIVE/menina-do-sotao.zip APPWEB-Menina-do--sotao -x "*/.git/objects/pack/tmp_*"
   ```
   > O `-x` evita copiar arquivos temporários do Git. **A pasta `.git` (oculta) é
   > importante** — é o histórico e o backup. O `zip` inclui ela.

2. No notebook pessoal, descompacte:
   ```bash
   unzip ~/Downloads/menina-do-sotao.zip -d ~/Documentos/Pessoal/
   cd ~/Documentos/Pessoal/APPWEB-Menina-do--sotao
   ls -la          # deve mostrar a pasta .git
   ```

### Opção B — pela nuvem (GitHub privado, ver passo 3)

Se preferir não usar pen drive: faça o passo 3 (repositório privado) **aqui** no notebook
da empresa e depois clone no pessoal.

### O que tem dentro (para conferir)

```
APPWEB-Menina-do--sotao/
├── index.html          ← a página (com os 8 jogos)
├── styles.css          ← o visual
├── script.js           ← a lógica dos 8 jogos
├── config.js           ← CONFIGURAÇÃO: define quais jogos ficam públicos
├── assets/             ← imagens (originais do livro + geradas com IA)
├── tools/              ← scripts auxiliares
│   ├── gerar-imagens.py        ← gera imagens com IA (Pollinations)
│   ├── gerar-site-publico.py   ← monta a versão pública (só 1 e 2)
│   └── refs/                   ← imagens do livro usadas como referência
├── ../menina-do-sotao-site/  ← versão pública (gerada, fora do projeto)
├── CONTINUA-EM-CASA.txt    ← instruções para continuar o projeto
├── GUIA-GITHUB-RAPIDO.md
└── .git/               ← histórico do Git (backup)
```

---

## 2. Deixar o projeto funcionando no seu notebook pessoal

### 2.1 Conferir se o Git veio junto

```bash
cd ~/Documentos/Pessoal/APPWEB-Menina-do--sotao
git log --oneline -3      # deve mostrar os commits
git status                # deve estar "limpo"
```

Se `git` reclamar de "dubious ownership" (o dono da pasta era outro usuário):

```bash
git config --global --add safe.directory ~/Documentos/Pessoal/APPWEB-Menina-do--sotao
```

### 2.2 Testar o site localmente

```bash
cd ~/Documentos/Pessoal/APPWEB-Menina-do--sotao
python3 -m http.server 8123
```

Abra no navegador: **http://localhost:8123**

Links diretos dos jogos:

```
http://localhost:8123/#jogo-1   (Quem sou eu?)
http://localhost:8123/#jogo-2   (O que eu preciso agora?)
http://localhost:8123/#jogo-3   (A chave do sótão)
http://localhost:8123/#jogo-4   (O que tem em meu sótão?)
http://localhost:8123/#jogo-5   (Recadinho do Coração)
http://localhost:8123/#jogo-6   (Meus dragões)
http://localhost:8123/#jogo-7   (Tabuleiro dos dragões)
http://localhost:8123/#jogo-8   (Caixa de ferramentas)
```

> Para parar o servidor: aperte `Ctrl + C` no terminal.

### 2.3 (Opcional) Rodar sem servidor nenhum

Abrir o arquivo direto também funciona: `file:///caminho/APPWEB-Menina-do--sotao/index.html`.
Só o botão **Imprimir recadinhos** (que abre uma aba nova) pode se comportar diferente
nesse modo — por isso recomendo usar o `http.server`.

---

## 3. Backup na nuvem — repositório PRIVADO (o projeto completo)

Este é o backup principal: **todo** o projeto, com histórico, só visível por você.

### 3.1 Criar o repositório privado no GitHub

1. Entre em **https://github.com/new**
2. **Nome do repositório:** `menina-do-sotao` (ou outro que você goste)
3. **Visibilidade: Private (Privado)** ← importante!
4. **NÃO** marque "Add a README" (o projeto já tem um)
5. Clique **Create repository**

### 3.2 Mandar o projeto para lá (no notebook da empresa, agora)

```bash
cd /home/infra/Documentos/Pessoal/APPWEB-Menina-do--sotao
git remote add origin https://github.com/SEU_USUARIO/menina-do-sotao.git
git push -u origin carta-na-manga
```

Se pedir senha: use um **Personal Access Token** (não a senha da conta).
- GitHub → canto superior direito → **Settings** → **Developer settings** →
  **Personal access tokens** → **Tokens (classic)** → **Generate new token**
- Marque `repo` → gere → **copie o token** (só aparece uma vez)
- No terminal, cole o token no lugar da senha

### 3.3 No seu notebook pessoal — clonar

```bash
cd ~/Documentos/Pessoal
git clone https://github.com/SEU_USUARIO/menina-do-sotao.git
cd menina-do-sotao
git checkout carta-na-manga     # o branch com todos os jogos
```

Pronto: seu notebook pessoal agora tem o projeto **e** o histórico completo.

### 3.4 Mesma coisa com a pasta copiada pelo pen drive

Se você copiou pelo zip (opção A) e quer ligar essa cópia ao GitHub:

```bash
cd ~/Documentos/Pessoal/APPWEB-Menina-do--sotao
git remote add origin https://github.com/SEU_USUARIO/menina-do-sotao.git
git fetch origin
git branch --set-upstream-to=origin/carta-na-manga carta-na-manga
git push
```

---

## 4. Publicar o site — repositório PÚBLICO (só os jogos 1 e 2)

Aqui fica o **link para apresentar o projeto**. A versão pública não tem o código dos
jogos 3 a 8 — só os jogos 1 e 2, como você pediu.

### 4.1 Gerar a versão pública

No notebook (em qualquer um dos dois):

```bash
cd ~/Documentos/Pessoal/APPWEB-Menina-do--sotao
python3 tools/gerar-site-publico.py --jogos 1,2 --saida ../menina-do-sotao-site
```

Isso cria a pasta **`../menina-do-sotao-site`** (irmã do projeto) com:
- só os jogos **1** e **2** (o código dos outros é removido de verdade)
- os cartões dos outros jogos escondidos, com a nota *"Mais jogos em breve"*
- `config.js` já configurado com `jogosPublicos: ['1', '2']`

> O `--saida` é importante: o site público é gerado **fora** da pasta do
> projeto, para não criar um repositório Git aninhado nem mexer no que já
> está funcionando.
>
> Se um dia quiser publicar mais jogos (ex.: 1, 2 e 5), é só:
> `python3 tools/gerar-site-publico.py --jogos 1,2,5 --saida ../menina-do-sotao-site`

### 4.2 Criar o repositório público no GitHub

1. **https://github.com/new**
2. Nome: **`menina-do-sotao-site`** (este é o que vira o link público)
3. Visibilidade: **Public**
4. Sem README
5. Create repository

### 4.3 Colocar o conteúdo dentro dele

**Jeito mais simples (pelo navegador, sem Git):**

1. Abra o repositório novo no GitHub
2. Clique **uploading an existing file**
3. **Arraste o conteúdo da pasta `../menina-do-sotao-site`** (ou o conteúdo dela) para a janela
4. Commit em **"Site público — jogos 1 e 2"**

> O GitHub não aceita arrastar uma pasta com subpastas em alguns navegadores. Se
> acontecer, use o jeito do terminal abaixo.

**Jeito pelo terminal (recomendado):**

```bash
cd ~/Documentos/Pessoal/APPWEB-Menina-do-sotao
cd site-publico
git init
git add .
git commit -m "Site público — jogos 1 e 2"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/menina-do-sotao-site.git
git push -u origin main
```

### 4.4 Ligar o GitHub Pages (é o que cria o link)

1. No repositório **menina-do-sotao-site**, vá em **Settings** → **Pages** (menu lateral esquerdo)
2. Em **Build and deployment** → **Source**: escolha **Deploy from a branch**
3. **Branch**: `main` · **Folder**: `/ (root)` → **Save**
4. Espere 1–2 minutos e recarregue a página
5. O GitHub mostra o link no topo: **https://SEU_USUARIO.github.io/menina-do-sotao-site/**

Esse é o **link para apresentar o projeto**. ✅

### 4.5 Atualizar o site depois de mexer nos jogos 1 e 2

```bash
cd ~/Documentos/Pessoal/APPWEB-Menina-do-sotao
python3 tools/gerar-site-publico.py --jogos 1,2 --saida ../menina-do-sotao-site
cd ../menina-do-sotao-site
git add .
git commit -m "Atualização do site público"
git push
```

O GitHub Pages publica em ~1 minuto.

---

## 5. Backup extra (sem depender do GitHub)

Além do GitHub, deixe um **zip** num lugar fora dos dois notebooks (Google Drive,
OneDrive, pendrive, etc.).

O zip completo (projeto + histórico do Git + o PDF do livro) já foi gerado e está em:

```
~/Documentos/Pessoal/menina-do-sotao-backup-completo-2026-11-12.zip
```

Dentro dele tem o `LEIA-ME-BACKUP.txt` explicando como restaurar.

Para gerar um novo depois de mexer no projeto:

```bash
cd ~/Documentos/Pessoal
rm -rf /tmp/backup && mkdir -p /tmp/backup/livro
cp "~/Downloads/A menina do sotão - ebook terapêutico.pdf" /tmp/backup/livro/
cp LEIA-ME-BACKUP.txt /tmp/backup/
cp -a APPWEB-Menina-do--sotao /tmp/backup/
rm -rf /tmp/backup/APPWEB-Menina-do--sotao/site-publico
cd /tmp/backup
zip -rq ~/Documentos/Pessoal/menina-do-sotao-backup-completo-$(date +%Y-%m-%d).zip \
  LEIA-ME-BACKUP.txt livro APPWEB-Menina-do--sotao
```

Ou, com tag do Git (marca um ponto no histórico):

```bash
cd /home/infra/Documentos/Pessoal/APPWEB-Menina-do--sotao
git tag -a backup-2026-11-12 -m "Backup do projeto completo"
git push --tags
```

### Regra das 3 cópias

1. **Notebook da empresa** (trabalho do dia a dia)
2. **Notebook pessoal** (cópia de trabalho)
3. **GitHub** (privado = backup do completo; público = o site)

Se uma copier quebrar, as outras duas estão de pé. ✅

---

## 6. Trabalhando nos dois notebooks (sem dar confusão)

O fluxo mais seguro é: **cada um trabalha no seu branch e sincroniza pelo GitHub.**

### No notebook da empresa (aqui)

```bash
git checkout carta-na-manga
# ... você trabalha ...
git add -A
git commit -m "O que você fez"
git push origin carta-na-manga
```

### No notebook pessoal

```bash
git fetch origin
git checkout carta-na-manga
git pull origin carta-na-manga
```

### Se os dois mexerem ao mesmo tempo

Aparece um conflito. Resolva assim:

```bash
git pull origin carta-na-manga
# o Git avisa "CONFLICT" em algum arquivo
# abra o arquivo, escolha o que ficar, depois:
git add arquivo-que-conflitou
git commit -m "Resolve conflito"
git push
```

### Dica importante: branches separados

Se quiser evitar conflito por completo, use um branch só para cada máquina:

```bash
# no notebook da empresa
git checkout -b trabalho-empresa

# no notebook pessoal
git checkout -b trabalho-pessoal
```

Cada um faz `git push` no seu próprio branch, e o do outro vai fundindo quando quiser:

```bash
git merge origin/trabalho-empresa
```

---

## 7. Detalhes que Importam

### A chave da IA (Pollinations) **não** está no projeto — de propósito

A chave fica em `~/.config/opencode/pollinations.key` (fora do Git), por segurança.
No seu notebook pessoal, para continuar gerando imagens:

1. Crie uma chave nova em **https://enter.pollinations.ai/keys** (aba **secrets**, começa com `sk_`)
2. Salve no arquivo:
   ```bash
   mkdir -p ~/.config/opencode
   nano ~/.config/opencode/pollinations.key
   # cole a chave, salve (Ctrl+O, Enter, Ctrl+X)
   chmod 600 ~/.config/opencode/pollinations.key
   ```
3. Teste:
   ```bash
   cd ~/Documentos/Pessoal/APPWEB-Menina-do-sotao
   python3 tools/gerar-imagens.py --listar
   python3 tools/gerar-imagens.py --apenas room-sotao
   ```

> **As imagens já prontas estão no repositório** (`assets/`). O site funciona 100%
> offline, sem nenhuma chave e sem internet. A chave só é necessária para *gerar novas*
> imagens.

### Modelos de imagem: os que funcionam de graça

O script usa `black-forest-labs/flux.1-schnell` (grátis, créditos novos). Se um dia
você fizer *top-up* na Pollinations ou ligar o billing no Google AI Studio, dá para
usar modelos melhores (que aceitam a ilustração do livro como referência):

```bash
python3 tools/gerar-imagens.py --model google/gemini-nano-banana-2.1 --apenas room-sotao
```

### Ao mexer no `styles.css` ou `script.js`, bump a versão

O `index.html` carrega `styles.css?v=20261112e` e `script.js?v=20261112e`.
Se você mexer nos arquivos e o navegador não pegar a mudança, **mude o `e` para `f`**
(ou outra letra). É só um "cache breaker" — sem ele, o navegador pode ficar usando
a versão antiga e você achar que o site está quebrado.

### Onde estão as imagens do livro

As **ilustrações originais** extraídas do PDF do livro (capa, casa no cabelo,
sótão por dentro, Lelê fazendo o coração, cadeado com chave, padrão de corações,
peças do tabuleiro…) estão em `assets/livro/`, dentro do repositório **privado**,
com um README explicando a origem de cada uma. Elas **não** vão para o site
público — o build ignora essa pasta de propósito. O PDF original fica no zip
de backup.

### Feed RSS das novidades (widget no start.me)

O feed oficial do GitHub de um repositório **privado** não funciona sem login
(`…/commits/main.atom` responde 404), e o widget de RSS do start.me não faz
autenticação. Por isso o projeto gera o **próprio feed**, a partir do histórico
do Git:

```bash
cd ~/Documentos/Pessoal/APPWEB-Menina-do--sotao
python3 tools/gerar-noticias.py --saida ../menina-do-sotao-noticias/noticias.xml

cd ../menina-do-sotao-noticias
git add .
git commit -m "Atualiza as novidades"
git push origin main
```

O feed fica no repositório público `menina-do-sotao-noticias` e o start.me
aponta para:

```
https://myttoz.github.io/menina-do-sotao-noticias/noticias.xml
```

O script ignora commits cujo título contenha "chave", "token", "secret" ou
"senha" — mas sempre revise as mensagens antes de publicar.

### O site é 100% estático

- Sem servidor, sem banco de dados, sem login
- Os dados da criança (autorretrato, recadinhos, sótão) ficam **no aparelho**
  (localStorage) — nada é enviado para lugar nenhum
- Funciona offline, no celular, tablet ou computador

---

## 7b. Rotina do dia a dia (o resumo que você vai usar sempre)

### 🌐 Link público (para mostrar a qualquer pessoa)

```
https://myttoz.github.io/menina-do-sotao-site/
```

- Funciona no computador e no celular (é só abrir no navegador)
- No celular dá para usar **"Adicionar à tela de início"** (Chrome: menu ⋮ → Adicionar à tela de início) — fica com ícone e abre em tela cheia, quase como um app
- Tem **só os jogos 1 e 2**; os outros 6 ficam só com você (offline)
- Quem quiser pode salvar/printar os recadinhos — tudo roda no navegador, sem instalar nada

### 💻 Sua versão local (os 8 jogos) — no notebook pessoal

```bash
# 1. Baixar (uma vez só)
cd ~/Documentos/Pessoal
git clone https://github.com/Myttoz/menina-do-sotao.git
cd menina-do-sotao

# 2. Ligar o site (sempre que for usar)
python3 -m http.server 8123
```

Depois abra **http://localhost:8123** — e os links diretos:

```
http://localhost:8123/#jogo-3    (A chave do sótão)
http://localhost:8123/#jogo-4    (O que tem em meu sótão?)
http://localhost:8123/#jogo-5    (Recadinho do Coração)
http://localhost:8123/#jogo-6    (Quais são meus dragões?)
http://localhost:8123/#jogo-7    (Como derrotar meus dragões?)
http://localhost:8123/#jogo-8    (Caixa de ferramentas)
```

> Para parar o servidor: `Ctrl + C` no terminal.

### 🔄 Atualizar (a cada trabalho)

| Onde você está | Comando |
|---|---|
| Terminou de mexer no notebook da empresa | `git add -A` → `git commit -m "..."` → `git push origin main` |
| Chegou no notebook pessoal | `git pull origin main` |
| Mexeu no site público (jogos 1 e 2) | ver abaixo |

### 🔄 Atualizar o site público depois de mexer nos jogos 1 ou 2

```bash
cd ~/Documentos/Pessoal/menina-do-sotao
python3 tools/gerar-site-publico.py --jogos 1,2 --saida ../menina-do-sotao-site
cd ../menina-do-sotao-site
git add .
git commit -m "Atualização do site público"
git push origin main
```

O GitHub Pages publica em ~1 minuto. ✅

---

## 8. Checklist final

- [ ] Pasta do projeto copiada para o notebook pessoal (com `.git`)
- [ ] `git log` funciona no notebook pessoal
- [ ] `python3 -m http.server 8123` abre o site localmente
- [ ] Repositório **privado** no GitHub com o projeto completo (backup)
- [ ] `python3 tools/gerar-site-publico.py --jogos 1,2 --saida ../menina-do-sotao-site`
- [ ] Repositório **público** no GitHub com o conteúdo do `site-publico/`
- [ ] GitHub Pages ligado → link `https://SEU_USUARIO.github.io/menina-do-sotao-site/`
- [ ] Link testado no celular (Android/iOS)
- [ ] Zip de backup salvo fora dos notebooks
- [ ] Chave da IA recriada no notebook pessoal (só se quiser gerar mais imagens)

---

## 9. Se algo der errado

| Problema | O que fazer |
|---|---|
| "remote origin already exists" | `git remote set-url origin URL_CORRETA` |
| "Permission denied (publickey)" | Use HTTPS + Personal Access Token (passo 3.2) |
| "Your branch is behind" | `git pull` antes de `git push` |
| Conflito de merge | Edite o arquivo marcado, `git add`, `git commit`, `git push` |
| Site público não atualiza | Espere 1–2 min; force o refresh (Ctrl+Shift+R) |
| O navegador usa versão antiga | Bump o `?v=` no `index.html` (passo 7) |
| Quero voltar atrás no tempo | `git log --oneline` e `git checkout <hash>` |
