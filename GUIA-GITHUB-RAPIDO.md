# Guia rápido do GitHub — A Menina do Sótão

Este é o guia de consulta rápida para o dia a dia: onde ver o link do site,
como editar o README, como enviar e baixar alterações, como criar o token e o
que fazer quando algo dá errado.

> Use `Ctrl + F` (no computador) ou a busca do visualizador (no celular) para
> achar a palavra que você precisa: **link**, **README**, **push**, **pull**,
> **token**, **Pages**, **público**, **erro**.

---

## Índice

| O que eu quero | Ir para |
|---|---|
| Ver o link do site publicado | [1. Onde está o link do site](#1-onde-está-o-link-do-site) |
| Editar o README sem instalar nada | [3. Como mudar o README pelo navegador](#3-como-mudar-o-readme-pelo-navegador) |
| Site com cara de versão antiga | [12. Zen Browser — limpar cache e cookies de um site](#12-zen-browser--limpar-cache-e-cookies-de-um-site-específico) |
| Enviar minhas alterações para o GitHub | [4. Como enviar alterações (push)](#4-como-enviar-alterações-push) |
| Baixar alterações feitas em outro computador | [5. Como baixar alterações (pull)](#5-como-baixar-alterações-pull) |
| Criar ou trocar o token de acesso | [6. Como criar o token (Personal Access Token)](#6-como-criar-o-token-personal-access-token) |
| Deixar o repositório público ou privado | [7. Repositório público x privado](#7-repositório-público-x-privado) |
| Ativar ou conferir o GitHub Pages | [8. Como ativar o GitHub Pages](#8-como-ativar-o-github-pages) |
| Abrir o projeto no Windows de casa | [9. Como clonar no Windows](#9-como-clonar-no-windows) |
| Resolver uma mensagem de erro | [10. Erros comuns](#10-erros-comuns) |
| Entender as palavras do GitHub | [11. Glossário mínimo](#11-glossário-mínimo) |

---

## 1. Onde está o link do site

O site é publicado pelo **GitHub Pages**, um serviço gratuito que transforma o
repositório em uma página na internet.

**Link oficial:**

```
https://myttoz.github.io/menina-do-sotao/
```

Para chegar até ele pelo GitHub:

1. Abra <https://github.com> e entre na conta **myttoz**.
2. Clique no repositório **menina-do-sotao**.
3. No menu de cima do repositório, clique em **Settings** (Configurações).
4. No menu da esquerda, clique em **Pages**.
5. No topo da página aparece a frase
   *“Your site is live at …”* com o link azul.
6. Clique no link. Ele abre o site em uma nova aba.

> Esse link é o mesmo que você pode salvar no celular, mandar para a psicóloga
> e usar na apresentação. Ele não muda.

### Se o link abrir uma página “404”

Isso significa que o Pages ainda não publicou o site, ou que o repositório está
privado. Confira:

1. O repositório está **público**? Veja a [seção 7](#7-repositório-público-x-privado).
2. O Pages está **ativo** na branch `main`, pasta `/ (root)`? Veja a
   [seção 8](#8-como-ativar-o-github-pages).
3. Depois de ativar, espere de **1 a 3 minutos** e recarregue a página com
   `Ctrl + Shift + R` (ou feche e abra o navegador no celular).
4. Se continuar, abra a aba **Actions** do repositório e veja se a publicação
   terminou com um ✅ verde.

---

## 2. Onde vejo o que mudou no projeto

Cada envio de alterações é um **commit**. Para ver o histórico:

1. Abra o repositório no GitHub.
2. Clique em **Commits** (ou no número de commits acima da lista de arquivos).
3. Cada linha mostra a mensagem, a data e quem fez a alteração.
4. Clique em uma mensagem para ver exatamente o que mudou (linhas verdes
   entraram, linhas vermelhas saíram).

No computador, o mesmo histórico aparece no terminal:

```bash
cd "/home/infra/Documentos/Pessoal/APPWEB-Menina-do--sotao"
git log --oneline -10
```

---

## 3. Como mudar o README pelo navegador

O README é o arquivo que aparece na página inicial do repositório, com a
apresentação do projeto. Dá para editar direto no site, sem instalar nada.

1. Abra o repositório **menina-do-sotao** no GitHub.
2. Clique no arquivo **`README.md`**.
3. Clique no ícone de **lápis** (✏️) no canto superior direito do arquivo.
   O texto abre em modo de edição.
4. Escreva ou altere o texto. A aba **Preview** mostra como vai ficar.
5. Role até o fim da página.
6. Em **Commit changes**, escreva uma frase curta explicando a mudança.
   Exemplo: `Ajusta texto de apresentação`.
7. Deixe marcada a opção **Commit directly to the `main` branch**.
8. Clique no botão verde **Commit changes**.

Pronto: a alteração já está no GitHub e o Pages publica sozinho em cerca de
1 minuto.

> **Atenção:** se você também alterou o projeto no computador e ainda não
> enviou, editar pelo navegador pode criar conflito. Nesse caso, faça o
> [pull](#5-como-baixar-alterações-pull) antes de continuar trabalhando no
> computador.

---

## 4. Como enviar alterações (push)

“Push” é enviar o que você mudou no computador para o GitHub.

### Passo a passo no terminal

1. Abra o terminal na pasta do projeto:

   ```bash
   cd "/home/infra/Documentos/Pessoal/APPWEB-Menina-do--sotao"
   ```

2. Veja o que mudou:

   ```bash
   git status
   ```

   Os arquivos alterados aparecem em vermelho; os novos, com `??`.

3. Confira o resumo das mudanças (opcional):

   ```bash
   git diff --stat
   ```

4. Marque **todos** os arquivos alterados para envio:

   ```bash
   git add -A
   ```

5. Crie o commit com uma mensagem curta e clara:

   ```bash
   git commit -m "Jogo 6: quais são meus dragões"
   ```

6. Envie para o GitHub:

   ```bash
   git push
   ```

7. Se o GitHub pedir usuário e senha:
   - **Usuário:** `myttoz`
   - **Senha:** o **token** (não é a senha da conta). Veja a
     [seção 6](#6-como-criar-o-token-personal-access-token).

### Atalho para o dia a dia

Depois de se acostumar, dá para fazer os três passos de uma vez:

```bash
git add -A && git commit -m "descrição da mudança" && git push
```

> Sempre troque o texto entre aspas pela descrição real da mudança.

---

## 5. Como baixar alterações (pull)

“Pull” é trazer para o computador o que mudou no GitHub (por exemplo, uma
edição feita pelo navegador ou em outro computador).

```bash
cd "/home/infra/Documentos/Pessoal/APPWEB-Menina-do--sotao"
git pull
```

**Quando usar o pull:**

- ao começar a trabalhar em um computador diferente;
- depois de editar o README pelo navegador;
- quando o GitHub avisar que o repositório remoto está à frente.

Se aparecer a mensagem *“Already up to date”*, está tudo sincronizado.

---

## 6. Como criar o token (Personal Access Token)

O GitHub não aceita mais a senha da conta no terminal. No lugar dela, usamos um
**token**, que é uma senha longa gerada pelo próprio GitHub.

### Criar um token novo

1. Abra <https://github.com/settings/tokens>.
2. Clique em **Generate new token** → **Generate new token (classic)**.
3. Em **Note**, escreva algo que você reconheça depois.
   Exemplo: `Notebook trabalho - menina-do-sotao`.
4. Em **Expiration**, escolha um prazo. Para uso pessoal, **90 days** é um bom
   equilíbrio entre segurança e praticidade.
5. Em **Select scopes**, marque a caixa **`repo`** (ela libera leitura e
   escrita nos repositórios).
6. Role até o fim e clique em **Generate token**.
7. **Copie o token na hora** e guarde em um lugar seguro (gerenciador de
   senhas ou um arquivo protegido). O GitHub **não mostra o token de novo**.

### Usar o token no terminal

Quando o `git push` pedir:

- **Username:** `myttoz`
- **Password:** cole o token (ele não aparece na tela enquanto você cola — é
  normal).

Para não digitar toda vez, o Git pode guardar o token:

```bash
git config --global credential.helper store
```

> Isso salva o token em um arquivo no seu usuário. Use apenas em computador
> pessoal e confiável.

### Se o token vazar ou você esquecer

1. Volte em <https://github.com/settings/tokens>.
2. Clique no token antigo → **Delete**.
3. Crie um novo seguindo os passos acima.
4. No próximo `git push`, informe o token novo.

---

## 7. Repositório público x privado

| | Público | Privado |
|---|---|---|
| Quem vê o código | Qualquer pessoa | Só você e convidados |
| GitHub Pages gratuito | ✅ Sim | ❌ Não (só em plano pago) |
| Aparece na busca do GitHub | Sim | Não |

Para este projeto usamos **público**, porque o GitHub Pages gratuito só
funciona assim.

### Mudar a visibilidade

1. Abra o repositório → **Settings**.
2. Role até o fim, na seção **Danger Zone**.
3. Clique em **Change repository visibility**.
4. Escolha **Change to public** (ou **private**).
5. Digite o nome do repositório para confirmar e siga as instruções.

> O código do site é público, mas **nenhum dado de criança é enviado para o
> GitHub**. Nome, companheiro e dragões ficam apenas no `localStorage` do
> aparelho de quem usa o site.

---

## 8. Como ativar o GitHub Pages

1. Abra o repositório → **Settings**.
2. No menu da esquerda, clique em **Pages**.
3. Em **Build and deployment** → **Source**, escolha **Deploy from a branch**.
4. Em **Branch**, selecione **`main`** e a pasta **`/ (root)`**.
5. Clique em **Save**.
6. Espere de 1 a 3 minutos. A página recarrega e mostra
   *“Your site is live at https://myttoz.github.io/menina-do-sotao/”*.
7. Abra o link para conferir.

### Conferir a publicação

1. Abra a aba **Actions** do repositório.
2. Procure o fluxo **pages build and deployment**.
3. Um ✅ verde significa que publicou. Um ❌ vermelho significa erro — clique
   para ler a mensagem.
4. Na aba **Deployments** (ao lado de Code) também aparece o link publicado.

---

## 9. Como clonar no Windows

“Clonar” é baixar o projeto do GitHub para um computador novo.

1. Instale o Git para Windows: <https://git-scm.com/download/win>.
   Aceite as opções padrão na instalação.
2. Abra o **Prompt de Comando** ou o **PowerShell**.
3. Escolha a pasta onde o projeto vai ficar e entre nela:

   ```bat
   D:
   cd \_App_Menina-do-sotao
   ```

   (Se a pasta ainda não existir, crie com `mkdir \_App_Menina-do-sotao`.)
4. Clone o repositório dentro dela:

   ```bat
   git clone https://github.com/myttoz/menina-do-sotao.git .
   ```

   O ponto final significa “baixar nesta pasta”.
5. Entre na pasta e confira:

   ```bat
   git status
   git log --oneline -3
   ```
6. Para abrir o projeto no OpenCode:

   ```bat
   opencode
   ```

### Rotina no Windows

Antes de começar:

```bat
git pull
```

Depois de terminar:

```bat
git add -A && git commit -m "descrição da mudança" && git push
```

---

## 10. Erros comuns

### “Authentication failed” ou “Support for password authentication was removed”

O GitHub não aceita a senha da conta. Use o **token** na senha
([seção 6](#6-como-criar-o-token-personal-access-token)).

### “Permission denied (publickey)”

O Git está tentando usar uma chave SSH que não existe. Troque o endereço do
repositório para HTTPS:

```bash
git remote set-url origin https://github.com/myttoz/menina-do-sotao.git
```

### “Updates were rejected because the remote contains work that you do not have”

Alguém (ou você, pelo navegador) alterou o GitHub antes. Baixe primeiro:

```bash
git pull
```

Se o Git abrir um editor pedindo mensagem de merge, salve e feche
(`Ctrl + O`, `Enter`, `Ctrl + X` no nano). Depois envie de novo com `git push`.

### “fatal: not a git repository”

Você está na pasta errada. Entre na pasta do projeto:

```bash
cd "/home/infra/Documentos/Pessoal/APPWEB-Menina-do--sotao"
```

### “error: src refspec main does not match any”

Ainda não existe commit na branch `main`. Confira com `git status` e crie o
primeiro commit com `git add -A` e `git commit -m "primeiro commit"`.

### O site não atualiza depois do push

1. Espere 1 a 3 minutos.
2. Recarregue com `Ctrl + Shift + R` (ou feche e abra a aba no celular).
3. Confira a aba **Actions** para ver se a publicação terminou.
4. Confirme que o arquivo alterado está na branch `main`.
5. Se ainda assim não atualizar, limpe o cache só do site
   (veja a [seção 12](#12-zen-browser--limpar-cache-e-cookies-de-um-site-específico)).

### “Failed to connect to github.com”

Sem internet ou com bloqueio de rede. Teste abrir <https://github.com> no
navegador. Em redes corporativas, pode ser necessário usar outra conexão.

### Esqueci qual é o meu token

O GitHub não mostra o token de novo. Crie outro e apague o antigo
([seção 6](#6-como-criar-o-token-personal-access-token)).

---

## 11. Glossário mínimo

| Palavra | O que significa |
|---|---|
| **Repositório** | A pasta do projeto guardada no GitHub. |
| **Commit** | Uma “foto” das alterações, com uma mensagem. |
| **Push** | Enviar commits do computador para o GitHub. |
| **Pull** | Trazer commits do GitHub para o computador. |
| **Clone** | Baixar o repositório inteiro para um computador novo. |
| **Branch** | Uma linha de trabalho. Aqui usamos só a `main`. |
| **Origin** | O apelido do repositório remoto (o do GitHub). |
| **Token** | Senha longa gerada pelo GitHub para usar no terminal. |
| **GitHub Pages** | Serviço que publica o site a partir do repositório. |
| **README** | Arquivo de apresentação que aparece na página do repositório. |

---

## 12. Zen Browser — limpar cache e cookies de um site específico

O Zen é baseado no Firefox, então os passos abaixo valem para os dois.
Limpar só o site é melhor do que limpar tudo: você continua logado e com os
dados dos outros sites.

### Opção A — pela barra de endereço (mais rápida)

1. Abra o site, por exemplo `https://myttoz.github.io/menina-do-sotao/`.
2. Clique no **cadeado** (🔒) à esquerda do endereço.
3. Clique em **Limpar cookies e dados do site…** (ou "Clear cookies and site
   data…") e confirme.
4. Feche a aba, abra de novo e recarregue com `Ctrl + Shift + R`.

### Opção B — pelas Configurações (mais completa)

1. Clique no menu **☰** (canto superior direito) → **Configurações**.
2. No menu da esquerda, vá em **Privacidade e Segurança**.
3. Em **Cookies e dados de sites**, clique em **Gerenciar dados…**.
4. Na caixa de busca, digite `myttoz.github.io`.
5. Selecione o site que aparecer e clique em **Remover selecionados**.
6. Clique em **Salvar alterações** → **Remover** para confirmar.

### Opção C — atalho para limpar tudo de uma vez

Se quiser limpar geral (não só do site):

- `Ctrl + Shift + Delete` abre a janela **Limpar histórico recente**.
- Marque **Cache** e, se quiser, **Cookies**, escolha o período **Tudo** e
  clique em **Limpar agora**.

### Truque para nunca passar aperto

Se suspeitar que o site está com uma versão velha, abra uma **janela privada**
(`Ctrl + Shift + P`) e visite o endereço: a janela privada não usa o cache
guardado. Se lá funcionar, é só cache — limpe pela opção A ou B.

---

## Resumo de bolso

```bash
# entrar na pasta do projeto
cd "/home/infra/Documentos/Pessoal/APPWEB-Menina-do--sotao"

# ver o que mudou
git status

# enviar alterações
git add -A && git commit -m "descrição" && git push

# baixar alterações
git pull
```

**Link do site:** https://myttoz.github.io/menina-do-sotao/

**Token:** https://github.com/settings/tokens

**Pages:** repositório → Settings → Pages

**Histórico:** repositório → Commits
