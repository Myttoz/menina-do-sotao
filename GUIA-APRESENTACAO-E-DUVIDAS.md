# Guia de apresentação e respostas — "A Menina do Sótão"

Material de apoio para a conversa com a psicóloga (autora do livro). Leia antes
do encontro e volte aqui quando surgirem dúvidas.

---

## 1. Roteiro da apresentação (10 minutos)

| Minuto | O que mostrar | Frase-âncora |
|---|---|---|
| 0–1 | O site no celular (é como a criança vai usar) | "Quero que você imagine a criança abrindo isso no celular, sozinha, no seu tempo." |
| 1–3 | **Jogo 1 — Quem sou eu?** | "Ela monta o próprio autorretrato e vê o quanto é bonita e única." |
| 3–5 | **Jogo 2 — O que eu preciso agora?** | "Um quiz de 5 perguntas que revela a necessidade emocional do momento: vínculo, autonomia, limites, emoções ou lazer." |
| 5–7 | O site completo (mostre os 8 jogos no papel/print) | "São 8 jogos, um para cada atividade do seu livro." |
| 7–9 | Domain + quem mantém | "Fica no nome da sua editora, com manual e treinamento." |
| 9–10 | Preço e próximos passos | "Tenho duas formas de entregar; me diz qual prefere." |

**Dica:** leve o celular carregado e mostre o site funcionando. Site estático
funciona offline (basta estar no mesmo Wi-Fi) — se não tiver internet na hora,
você abre pelo `localhost` e mostra do mesmo jeito.

---

## 2. Perguntas técnicas que costumam aparecer (com as respostas)

**"Onde os dados da criança ficam?"**
No próprio aparelho, no navegador (`localStorage`). Nada é enviado para
servidor nenhum, porque o site não tem servidor. Não há banco de dados, não há
login, não há cookie de rastreamento. Se a criança usar o mesmo aparelho e
apagar os dados do navegador, o que ela fez se perde — isso é importante
saber (e é um ponto a favor da privacidade).

**"Isso é seguro? Tem LGPD?"**
O site não coleta dado nenhum: não há formulário que envie informação para
lugar algum, não há analytics, não há rastreamento. Os dados ficam no
aparelho da criança, sob controle dos pais. O único dado pessoal no site é o
nome que a própria criança digita nos jogos (opcional) e o nome do perfil
(que também é local).

**"Funciona com várias crianças ao mesmo tempo?"**
Sim, e com folga. O site é estático (só arquivos), servido por CDN. Ele não
tem banco de dados, então não há "fila" nem "conflito" de usuários: o GitHub
Pages tem limite *flexível* de 100 GB de banda por mês — a essa altura, são
dezenas de milhares de visitas. O limite real não é técnico, é de conteúdo e
de uso.

**"E se o site cair? Quanto tempo fica fora do ar?"**
Como é estático, há cópias no GitHub (histórico completo) e o repositório é
backup. Se o GitHub tiver qualquer problema, eu publico em outro lugar
(Cloudflare Pages ou Netlify, também grátis) em ~10 minutos. Para uso
profissional sério, o plano é hospedar em um servidor com domínio próprio
(hospedagem dedicada a partir de ~R$ 40/mês).

**"Ele precisa de internet?"**
Para usar, não — depois de aberto, funciona offline (é só recarregar a página
no mesmo aparelho). Para *eu* atualizar o conteúdo, sim.

**"Dá para colocar o logo da editora / o nome da clínica?"**
Sim. O visual já foi desenhado em cima da paleta do livro e é uma variáveis
— trocar para a identidade da editora é trabalho de poucas horas (item
"ajustes inclusos" da proposta).

**"Dá para usar com outras crianças (autismo, TDAH severe)?"**
O site foi desenhado para isso: botões grandes, sem texto obrigatório, modo
"calma" (sem animação), fonte ampliável, navegação por teclado, modo de
leitura de tela testado, e nada que dependa de tempo rápido. Os jogos 1, 2, 3,
4 e 5 são os mais acessíveis; o 7 (tabuleiro) é o maisorrer de precisar de
adulto por perto.

**"Quem vai manter isso depois?"**
Eu (ou a pessoa que você contratar). Está no pacote: manual, treinamento e
3 meses de suporte. Aí existe a mensalidade (opcional) para manter backup,
publicação e pequenas mudanças.

**"Onde o site fica hospedado? Isso é confiável?"**
Hoje: **GitHub Pages** (plano gratuito do GitHub), que serve o site por CDN —
o mesmo que usada o GitHub. Alternativa immediate: **Cloudflare Pages**
(também gratuito, e sem a ressalva de uso comercial que o GitHub faz nas
regras de uso). Uma terceira opção, se ela quiser servidor próprio: **VPS**
(a partir de ~R$ 40/mês, com controle total e backup no servidor).
Com qualquer uma das três, um site estático aguenta tráfego deSite
— a diferença é só quem hospeda, não a capacidade.

**"Por que a hospedagem é gratuita?"**
Porque o provedor ganha com desenvolvedores: ele usa o serviço gratuito para
conquistar pessoas que depois pagam um plano, propaganda ou
contratam serviços profissionais. O custo real de servir um site estático é
quase zero: os arquivos ficam em uma rede de CDN (servidores espalhados pelo
mundo), então não há servidor para ligar e desligar nem banco de dados para
manter. O "preço" que elas cobram é atenção e dados.
Em troca, existem limites (tabela abaixo) e regras de uso — a do GitHub, por
exemplo, pede que o Pages não seja usado como hospedagem de produto
comercial/SaaS. Para um site de apresentação e uso terapêutico isso não é
problema; se um dia ela cobrar dos usuários ou guardar dados no servidor,
migra-se para Cloudflare Pages ou para um VPS (10 minutos de trabalho).

**"Quais são os limites de cada um?"**
| | GitHub Pages | Cloudflare Pages | Netlify | VPS |
|---|---|---|---|---|
| Custo | R$ 0 | R$ 0 | R$ 0 (1.000 créditos/mês) | a partir de R$ 40/mês |
| Banda | 100 GB/mês (flexível) | sem limite fixo (uso justo) | ~50 GB/mês | a do plano |
| Builds | 10 por hora | 500 por mês | por créditos | o que você configurar |
| Site estático | 1 GB | 20.000 arquivos / 25 MB por arquivo | — | ilimitado |
| HTTPS | automático | automático | automático | você configura |
| Controle | do Git | do Cloudflare | do Netlify | total |
| Manutenção | nenhuma | nenhuma | nenhuma | você (atualizações, segurança) |

Para este projeto, **GitHub Pages já resolve**; a migração para Cloudflare
leva ~10 minutos se for preciso.

**"E o domínio? Como funciona?"**
O domínio é o **endereço** da casa (ex.: jogosterapeuticos.com.br). São
duas peças que funcionam juntas:
1. **O nome** (o domínio) — você compra na registradora e renova todo ano.
2. **O DNS** — a "lista de telefones" que diz para onde aquele endereço deve
   levar. É ela que faz `seudominio.com.br` apontar para o site.
O site fica com **certificado HTTPS** (aquele cadeado) automático, sem custo.
Na prática: o domínio é registrado **no nome dela** (com o e-mail dela, para
que a renovação e a recuperação de senha nunca dependam de você), e você
administra a apontação. Se um dia vocês não falarem mais, ela continua com
o site — e com o código, porque a entrega inclui todos os arquivos.

**"Posso editar os textos dos jogos sozinha?"**
Os textos estão em um arquivo só (`script.js`), em português, com as frases
do livro. Um ajuste de texto é rápido — está incluso no pacote. Mudar a
lógica de um jogo é trabalho novo (orçamento à parte).

**"E as imagens? São do livro?"**
As artes principais são as do livro (extraí do PDF, estão guardadas no
projeto). As ilustrações novas que criei para os jogos foram geradas com
ferramenta de IA, no mesmo estilo e paleta, e revisadas uma a uma. Posso
trocar qualquer uma por arte nova ou pelo original do livro.

**"Tem como o site mandar e-mail / SMS / avisar a mãe?"**
Não hoje, e essa é uma decisão de arquitetura: o site foi feito para não ter
servidor justamente para proteger a criança. Para avisos automáticos, seria
preciso um backend com e-mail — é um projeto à parte, com custo mensal.

**"Funciona no iPhone? No Android?"**
Sim — testado em 360 px (celular pequeno), 390 px (iPhone), 768 px (tablet) e
1440 px (computador). Toque, teclado, foco e contraste foram revisados.

**"Tem quanto tempo de garantia?"**
Três meses de suporte no pacote Completo, incluindo ajustes de conteúdo,
correção de problemas e orientação de uso. Depois disso, ou mensalidade, ou
ajustes avulsos por hora.

---

## 3. Perguntas sobre o conteúdo (o ângulo clínico)

**"Qual jogo eu indico para uma criança X?"**
Pode usar como referência:
- **Quem sou eu? (1)** — autoconhecimento, perfil de valor; bom para autoestima e para criança que precisa se enxergar.
- **O que eu preciso agora? (2)** — identifica a necessidade emocional em flor no momento (vínculo, autonomia, limites, emoções, lazer); ótimo como "termômetro emocional" no início da sessão.
- **A chave do sótão (3)** — quem entra e até onde (4 níveis de intimidade);Excelente para trabalhar limites e confiança.
- **O que tem em meu sótão? (4)** — nomear o que mora dentro de si (itens que trazem conforto, segurança e alegria); autocomplete de recursos internos.
- **Recadinho do Coração (5)** — escrever recados de carinho/admiração/agradecimento e **entregar** de verdade; liga o site ao mundo real.
- **Meus dragões (6)** — nomear e dar tamanho aos problemas (revelação, externalização).
- **Como derrotar meus dragões (7)** — tabuleiro com cartas de identificação, derrota e desafio; o "desafio" treina a regulação em jogo.
- **Caixa de ferramentas (8)** — o que a criança guarda para se acalmar e ganhar coragem; respiração guiada.

**"Isso substitui a terapia?"**
Não — é um material de apoio entre as sessões, ou um começo. O site não faz
diagnóstico, não dá laudo e não faz tratamento. Ele organiza o que a criança
vive e dá um canal entre a criança e a psicóloga (principalmente pelo jogo
5, que gera recadinhos para entregar).

**"Preciso de supervisão para usar?"**
Recomendável no começo, principalmente nos jogos 1, 2, 3 e 5 (os que pedem
escrita ou reflexão). Os jogos 6, 7 e 8 podem ser usados sozinhos.

**"Como sei se está funcionando?"**
O jogo 2 dá um ponto de partida ("agora eu preciso de vínculo"); o jogo 5
mostra o vínculo afetivo na prática (quantos recadinhos, para quem). O
relatório mensal de uso (plano Profissional) mostra o que foi acessado.

**"E a avaliação/evolução?"**
Não coletei métricas de evolução por usuário (o site é anônimo por opção).
Se você quiser, dá para criar uma versão "com login da psicóloga" que salva
um histórico do que a criança escolheu — isso muda a arquitetura (e o custo
mensal). Vale avaliar se vale a pena.

---

## 4. Objeções e como responder

| Ela diz | Você responde |
|---|---|
| "Está caro" | "Entendo. A referência de mercado para um site interativo com conteúdo exclusivo é de R$ 6 a 15 mil. Estou com um valor de primeiro projeto, já com domínio, manual e 3 meses de suporte. Se o orçamento apertar, faço a entrega em fases: começo pelos jogos 1 e 2 (que você viu) e os outros vão sendo incluídos." |
| "É só um site, não é complexo" | "O código em si é simples — o trabalho de verdade foi o conteúdo: ler as 8 atividades, transcrever o tom do livro, criar os fluxos e as ilustrações. São ~90 horas de trabalho com pesquisa de conteúdo e testes." |
| "Aí no futuro eu preciso de alguém para mexer" | "É por isso que o pacote tem manual e treinamento, e existe a mensalidade. Você também pode pedir os arquivos — o site é HTML, CSS e JavaScript, sem plataforma fechada: qualquer programador pega fácil." |
| "Posso usar no meu consultório e nos meus pacientes?" | "Sim — a licença de uso fica com você e com a editora. Eu só entrego o site." |
| "E se eu quiser mudar o texto de um jogo?" | "Está incluso: 2 rodadas de ajustes dentro do pacote. Depois disso, é cobrado por hora." |
| "Me manda uma proposta por escrito" | "Tenho a planilha de escopo, prazo, formas de pagamento e o que está incluído e o que não está. Mando por e-mail hoje." |

---

## 5. Limites: o que NÃO prometer

1. **Não é app de celular** (não está nas lojas) — é um site, que abre no navegador e pode ser "instalado" na tela inicial.
2. **Não tem conta de usuário nem histórico entre aparelhos** — os dados ficam no aparelho.
3. **Não envia e-mail nem notificação.**
4. **Não é diagnóstico, nem tratamento, nem substitui a terapia.**
5. **Não garante disponibilidade 100%** — nenhum site garante; mas há redundância (backup no GitHub + hospedagem alternativa) e aviso se algo cair.
6. **Preço e prazo só valem com escopo fechado** — mudou escopo, mudou orçamento (esta é a maior armadilha dolivre trabalho).

---

## 6. Checklist do dia

- [ ] Celular carregado + carregador (para o site rodar offline se não houver Wi-Fi)
- [ ] PDF/print da planilha de orçamento (enviar por e-mail depois)
- [ ] Este guia (para consultar respostas na hora)
- [ ] Link do site no ar: `https://myttoz.github.io/menina-do-sotao-site/`
- [ ] Pasta `site-publico/` pronta para virar o domínio próprio dela
- [ ] Anotar as 3 decisões que você precisa dela: **pacote**, **forma de pagamento**, **domínio (.com.br ou .com)**

---

## 7. Depois do encontro (follow-up em 24-48h)

1. Enviar a proposta por e-mail (a planilha em PDF + o resumo do RESUMO).
2. Confirmar em mensagem: escopo, prazo, forma de pagamento, início (e o acesso ao repositório).
3. Combinar o treinamento: 30-40 min por vídeo, gravada para a equipe.
4. Registrar o pagamento inicial (50%) antes de começar qualquer mudança nova.
