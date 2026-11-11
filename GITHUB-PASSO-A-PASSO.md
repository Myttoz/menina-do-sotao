# GitHub — passo a passo do projeto “A Menina do Sótão”

Este arquivo explica, em ordem, o que fazer para:

1. guardar o projeto no GitHub (sincronizar trabalho e casa);
2. tornar o repositório público e ativar o **GitHub Pages** para gerar o link HTTPS.

Conta usada como referência: **myttoz**
Nome do repositório: **menina-do-sotao**
Link do site (depois de ativar o Pages): **https://myttoz.github.io/menina-do-sotao/**

---

## Parte 1 — Criar o repositório no GitHub (pelo navegador)

> O repositório já foi criado como **privado**. Para usar o GitHub Pages no
> plano gratuito, ele será tornado **público** na Parte 5.

1. Abra <https://github.com> e entre na conta **myttoz**.
2. Clique no **+** no canto superior direito e escolha **New repository**.
3. Em **Repository name**, digite: `menina-do-sotao`
4. Em **Description** (opcional), escreva:
   `Site de jogos terapêuticos inspirado no livro A Menina do Sótão.`
5. Marque **Private**.
6. **Não** marque “Add a README file”, “Add .gitignore” nem “Choose a license”.
   O projeto local já tem esses arquivos; marcar agora cria conflito.
7. Clique em **Create repository**.
8. Na tela seguinte, copie a URL que aparece em **Quick setup**, no formato:
   `https://github.com/myttoz/menina-do-sotao.git`

Guarde essa URL. Ela será usada no passo 3.

---

## Parte 2 — O que já está pronto neste computador

Neste notebook (Linux, pasta do projeto), o Git já foi iniciado e o primeiro
commit foi criado. O repositório remoto também já foi configurado com o nome
`origin`.

Para conferir, abra o terminal na pasta do projeto:

```bash
cd "/home/infra/Documentos/Pessoal/APPWEB-Menina-do--sotao"
git status
git log --oneline -1
git remote -v
```

O `git remote -v` deve mostrar a URL do repositório privado.

---

## Parte 3 — Enviar o projeto para o GitHub (primeira vez)

No terminal deste notebook, dentro da pasta do projeto, rode:

```bash
cd "/home/infra/Documentos/Pessoal/APPWEB-Menina-do--sotao"
git push -u origin main
```

O Git vai pedir:

- **Username:** `myttoz`
- **Password:** aqui **não** é a senha da conta. É um **Personal Access Token (PAT)**.

### Como criar o token (se ainda não tiver)

1. No GitHub, clique na sua foto → **Settings**.
2. No menu lateral, desça até **Developer settings**.
3. Clique em **Personal access tokens** → **Tokens (classic)**.
4. Clique em **Generate new token (classic)**.
5. Em **Note**, escreva: `Notebook trabalho - menina-do-sotao`
6. Em **Expiration**, escolha 90 dias (ou o prazo que preferir).
7. Em **Select scopes**, marque somente **repo**.
8. Clique em **Generate token**.
9. Copie o token na hora (ele aparece uma única vez) e cole no lugar da senha.

Se o terminal não aceitar colar com `Ctrl+V`, use `Ctrl+Shift+V` ou clique com o
botão direito → **Paste**.

Depois do push, atualize a página do repositório no GitHub: os arquivos devem
aparecer.

---

## Parte 4 — Levar para o Windows (casa)

1. Instale o Git para Windows: <https://git-scm.com/download/win>
   (pode deixar todas as opções padrão).
2. Abra o **Git Bash** ou o **PowerShell**.
3. Escolha onde guardar, por exemplo:

```powershell
cd D:\
mkdir _App_Menina-do-sotao
cd D:\_App_Menina-do-sotao
```

4. Clone o repositório:

```powershell
git clone https://github.com/myttoz/menina-do-sotao.git .
```

O ponto `.` no final faz o clone cair direto na pasta atual.

5. Entre na pasta e confira:

```powershell
git status
```

6. Abra o OpenCode nessa pasta:

```powershell
opencode
```

7. Na primeira vez, o Git vai pedir usuário e token de novo. Use `myttoz` e um
   PAT (pode ser o mesmo, se ainda estiver válido).

### Rotina nos dois computadores

**Antes de começar a trabalhar:**

```bash
git pull
```

**Depois de terminar:**

```bash
git add -A
git commit -m "Descreva aqui o que mudou"
git push
```

Regra de ouro: **não edite a mesma coisa nos dois computadores ao mesmo tempo**.
Sempre `git pull` antes e `git push` depois.

---

## Parte 5 — Tornar o repositório público e ativar o GitHub Pages

> Esta parte foi antecipada: o link precisa estar no ar antes dos jogos 6 e 2.

O site é estático (HTML + CSS + JS), então não precisa de servidor nem banco.
No plano gratuito, o GitHub Pages só publica repositórios **públicos**.

### 5.1 — Mudar a visibilidade para público

1. Abra o repositório: <https://github.com/myttoz/menina-do-sotao>
2. Clique em **Settings** (engrenagem no topo do repositório).
3. Role a página até o fim, até a caixa vermelha **Danger Zone**.
4. Clique em **Change repository visibility** → **Change to public**.
5. O GitHub pede para digitar o nome do repositório para confirmar:
   `myttoz/menina-do-sotao`
6. Clique em **I understand, change repository visibility**.

Pronto: o repositório fica público e o código pode ser visto por qualquer
pessoa. Não há senhas, tokens ou dados pessoais no projeto.

### 5.2 — Ativar o GitHub Pages

1. Ainda em **Settings**, clique em **Pages** no menu lateral esquerdo.
2. Em **Source**, escolha **Deploy from a branch**.
3. Em **Branch**, escolha `main` e a pasta `/ (root)`.
4. Clique em **Save**.
5. Aguarde de 1 a 3 minutos. Atualize a página de tempos em tempos.
6. Quando ficar pronto, aparece uma faixa verde com o texto
   **“Your site is live at ...”** e o link:

   **https://myttoz.github.io/menina-do-sotao/**

7. Clique em **Visit site** ou copie o link e abra no celular.

### 5.3 — Onde achar o link depois

- Repositório → **Settings** → **Pages** → faixa “Your site is live at...”.
- Ou no menu **Actions** → aba **Pages** → último deploy.
- O link também está no topo do `README.md` do projeto.

### 5.4 — Atualizar o site depois de mudar o código

Basta enviar as alterações para o GitHub:

```bash
cd "/home/infra/Documentos/Pessoal/APPWEB-Menina-do--sotao"
git add -A
git commit -m "Descreva o que mudou"
git push
```

O GitHub Pages republica sozinho em 1 a 3 minutos. Se o navegador teimar em
mostrar a versão antiga, recarregue com **Ctrl+Shift+R** (ou limpe o cache no
celular).

### Opção B — Netlify (se quiser manter o repositório privado no futuro)

1. Crie uma conta em <https://www.netlify.com> (pode entrar com o GitHub).
2. Clique em **Add new site** → **Import an existing project**.
3. Escolha **GitHub** e autorize o Netlify.
4. Selecione o repositório `menina-do-sotao`.
5. Em **Build command**, deixe vazio.
6. Em **Publish directory**, digite `.` (um ponto).
7. Clique em **Deploy site**.
8. O Netlify gera um link HTTPS, por exemplo:
   `https://menina-do-sotao.netlify.app`
9. Você pode trocar o nome em **Site configuration** → **Change site name**.

Vantagens: mantém o repositório privado, HTTPS automático e funciona em
Android, iOS e qualquer navegador. Para atualizar, basta dar `git push`; o
Netlify publica sozinho.

### Opção C — Netlify Drop (mais rápido, sem conectar o GitHub)

1. Abra <https://app.netlify.com/drop>.
2. Arraste a pasta do projeto (sem o ZIP e sem `.git`) para a página.
3. O link HTTPS é gerado na hora.
4. Serve para uma apresentação pontual; para atualizar, arraste de novo.

---

## Parte 6 — Checklist antes de mostrar para a psicóloga

- [ ] Jogos 6 e 2 abrindo e funcionando no celular.
- [ ] Link HTTPS aberto no Android e no iPhone.
- [ ] Link aberto no notebook dela (Chrome, Edge ou Safari).
- [ ] Testar sem internet móvel instável: o site não depende de servidor.
- [ ] Conferir se os créditos a Helenice Aredes estão visíveis.
- [ ] Conferir se o botão “Meu cantinho” salva o nome e o companheiro.
- [ ] Conferir se o aviso “em breve” aparece nos jogos ainda não prontos.
- [ ] Levar um QR Code do link (pode gerar em <https://qr.io> ou similar).

---

## Problemas comuns

| Problema | Solução |
|---|---|
| `remote: Repository not found` | A URL está errada ou o token não tem permissão `repo`. Confira `git remote -v` e gere outro PAT. |
| `Authentication failed` | Use o **token**, não a senha. Tokens expiram; gere outro. |
| `Updates were rejected` | Alguém alterou o repositório. Rode `git pull --rebase` e depois `git push`. |
| Página do Pages dá 404 | Espere alguns minutos; confira se escolheu a branch `main` e a pasta `/ (root)`. |
| Site abre sem imagens | Confira se a pasta `assets/` foi enviada e se os nomes dos arquivos estão em minúsculas. |
| Link do Netlify abre, mas o Pages não | Repositório privado no plano gratuito. Use Netlify ou torne o repositório público. |
