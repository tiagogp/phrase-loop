# PhraseLoop: crítica, diagnóstico e soluções

30/12/2026. Escrito para o Tiago ler e para uma IA usar numa próxima sessão.

**Estado em 30/12/2026:** no branch `feat/core-loop` foram feitos: variar a habilidade em Hoje, pista antes da correção e esconder temas, plano, C1, áudio e Anki. O resto é proposta: não programe sem o Tiago escolher (seção 6). O texto abaixo descreve o app **antes** dessas mudanças.
Ao encerrar, incorpore as decisões em `docs/product.md` e apague este arquivo, como manda a manutenção da documentação.

Como foi feito: leitura do código e dos documentos no commit `edfb7cc`, e uso do app numa cópia temporária, no navegador, com
dados vazios. A IA foi **simulada**, só para ver as telas. Portanto, a qualidade do feedback da IA **não** foi avaliada.

Marcas: **[fato]** vi na tela ou no código. **[leitura]** o que acho que isso causa. **[gosto]** opinião.

---

## 1. A régua: a crítica de jogos adaptada para aplicativo

Origem: `estudio-conteudo/docs/VISAO-CRITICA-DE-JOGOS.md`.

| No jogo | No aplicativo de aprender |
|---|---|
| "Isto é deste jogo?" | "Isto ajuda a cumprir a promessa do app?" |
| Diversão vem antes da arte | Aprender vem antes da tela bonita |
| Leitura: jogador, perigo, item | Em 5 segundos: o que faço, por que, quando acabou |
| Mecânica: que decisão ela cria? | Atividade: o que o aluno tira da cabeça sozinho? |
| Coesão: peças do mesmo mundo | Telas, textos e exemplos falam do mesmo público |
| Interface com cara de aplicativo | Texto com cara de sistema, e não de professor |
| Reconhecer sem o logo | Dá para saber que é o PhraseLoop sem o nome? |

Continua valendo: no máximo três problemas, tentar derrubar a própria crítica e começar pelo conserto mais barato.
Em desktop, olhar também: janela pequena, teclado, tema escuro, sem internet e sem IA.

**A promessa usada como comparação:** "O inglês que você errou hoje vira a prática de amanhã."

---

## 2. Crítica

**Veredito:** a ideia é boa e o método é sério, mas o caminho principal ainda não cumpre a promessa. O app mede o aprendizado com
muito cuidado e entrega pouco ensino no caminho que o aluno realmente percorre.

### O que proteger

1. **Responder antes de ver o exemplo**, sem pontos, sequência ou pressão.
2. **A comparação "resposta anterior x resposta de hoje"**, com a data e se teve ajuda. É a melhor tela do app e a mais própria dele.

### Problema 1: sem IA, o app não mostra o erro

- **[fato]** Escrevi na primeira prática: "I am with hunger. I have 30 years and I want a coffee. How much people is?". O app mostrou um
  diálogo de restaurante e perguntou se eu tinha me comunicado bem. Não apontou nenhum erro. Marquei que sim e ele concluiu.
- **[fato]** Existe um corretor local (`transferErrors.ts`) que pega dois desses erros. Essa tela (`QuickLesson.tsx`) não o usa.
- **[fato]** O foco é inglês para trabalho, mas a primeira prática sem IA é pedir comida.
- **[fato]** O app salvou "I'd like a coffee, please" sem eu escolher. A nota que dei para a **minha resposta** virou a nota **dessa
  frase**, que eu nunca tentei lembrar. Isso alimenta a agenda de revisão com um dado errado.
- **[leitura]** Quem baixa o app não vê a promessa acontecer. Vê um caderno de exercícios sem professor.

### Problema 2: o botão principal fica preso numa habilidade só

- **[fato]** O tutor tem 8 habilidades e 25 situações. O botão de Hoje começa sempre em "duração com present perfect".
- **[fato]** Simulei 30 dias com as regras do app, uma sessão por dia: **30 de 30 foram da mesma habilidade**, girando em 4 situações.
  Continua assim mesmo depois de o app considerar a evidência "consistente".
- **[fato]** Vi na tela: no terceiro dia, com a retomada marcada só para 05/01, ele ofereceu a mesma habilidade como "situação nova".
  O título em Hoje dizia uma coisa ("experiência profissional") e abriu outra ("o que está estudando").
- **[fato]** Isso também fura o espaçamento: pratica-se de novo antes da data que o próprio app marcou.
- **Causa:** em `TutorWorkspace.tsx`, `chosenConcept` nasce como `"present-perfect-duration"`, e sem retomada devida a sessão usa esse valor.
- **Limite do teste:** as outras habilidades aparecem em "Praticar mais uma situação" ou se o aluno escolher em Explorar. Frases para
  revisar também podem ocupar o dia.

### Problema 3: o app entrega a resposta antes de o aluno reconstruir

- **[fato]** A tela de feedback mostra a frase corrigida **e** uma resposta completa. Só depois vem "Tentar novamente com minhas palavras".
- **[fato]** As 4 situações de duração dão a estrutura no enunciado. Exemplo: "how long you **have used** a technology".
- **[leitura]** A segunda tentativa vira memória de curto prazo. O app sabe disso e marca "com apoio", o que é honesto, mas o aluno
  perdeu a melhor chance de pensar.
- **[fato]** Logo depois dessa tentativa com ajuda, a tela diz "Agora você consegue, nesta situação". É forte demais para o que houve.

### Menores, para não perder

- **[fato]** A tela de resposta repete o mesmo aviso ("Fale ou escreva...") duas vezes, e o botão de enviar fica fora da tela em 1280x820.
- **[fato]** Diz "salva neste navegador", mas o produto é um app de computador.
- **[fato]** Hoje diz "volte em outro dia", mas a próxima revisão ficou para minutos depois e o menu já mostra 1 pendente.
- **[gosto]** O visual é limpo e coerente, mas genérico: cartões brancos e um laranja. Sem o logo, eu não reconheceria o app. O que ele
  tem de único, a sua frase mudando com o tempo, fica escondido no fim da sessão.

### Parece erro, mas eu deixaria

- **13 opções em Explorar.** É muito, mas não atrapalha quem usa Hoje. Esconder agora gastaria tempo no lugar errado.
- **Sem sequência, pontos ou notificação.** Decisão certa para o objetivo do Tiago.
- **Áudio sintético nas lições.** Decisão já tomada por ele.

---

## 3. Diagnóstico

Os três problemas têm a mesma raiz:

> **O app foi construído e testado por partes, mas o caminho completo não foi percorrido por vários dias, como aluno.**

O que sustenta isso:

- **[fato]** O histórico registra 993 testes passando, mas nenhum deles faz a pergunta "o que o aluno vê no terceiro dia?".
- **[fato]** O próprio `docs/history.md` diz que as rodadas de 01/10 e 12/10 não tiveram uso no navegador nem conversa com IA real.
- **[fato]** `docs/validation.md` não tem nenhum participante, nem resultado da calibração, nem da avaliação de 2 semanas.
- **[leitura]** O Problema 2 aparece em três dias de uso. Se ele está lá, faltou uso, não faltou código.

**O que não sei:** se o Tiago usou o app em outro computador. Neste Mac, o Ollama está sem nenhum modelo baixado.

**O que o diagnóstico não é:** não falta funcionalidade, não falta conteúdo e o método não está errado. Criar mais coisas agora piora.

### Alerta separado: há trabalho que pode se perder

- **[fato]** A pasta antiga `~/Documents/text-to-speech` tem trabalho que **não está** na atual: leitura graduada (85 textos), ditoglosse,
  currículo de gramática, tarefas em 47 lições e 69 regras de erro contra 21.
- **[fato]** Parte está em commits que nunca foram para o GitHub, e parte **nem commit tem**. Existe só neste Mac.
- **[fato]** Nenhum documento da pasta atual explica essa ausência. Pode ter sido escolha ou acidente na troca de pasta.

---

## 4. Soluções, já testadas contra elas mesmas

### S0. Salvar o trabalho antigo (antes de tudo)

Fazer commit do que está solto em `text-to-speech` e enviar o branch para o GitHub. **Só guardar, sem juntar com o app atual.**
Escolher os arquivos pelo nome e deixar `graphify-out/` de fora. Precisa do ok do Tiago.

### S1. Fazer a promessa acontecer sem IA (Problema 1)

**Recomendado:**

1. A prática sem IA passa a usar as **mesmas 25 situações de trabalho** do tutor, no lugar das lições.
2. Depois de responder, o aluno confere uma lista curta da própria situação. Exemplo: "Disse o que terminou? O que está fazendo? O que
   falta?". É melhor que "me comuniquei bem?", e `docs/learning.md` (P5) já diz que critério concreto melhora a autoavaliação.
3. Em seguida, um exemplo pronto. Precisa escrever 25 respostas curtas e revisá-las.
4. O corretor local roda na resposta. Se achar algo, mostra. Se não achar, diz "não encontrei nada com as regras locais", **nunca** "está certo".
5. A autoavaliação deixa de dar nota para uma frase que o aluno não tentou lembrar. Salvar frase vira escolha.

**O que o teste mostrou:** o corretor local é só um bônus. Nas 24 frases do projeto que testei, ele não acusou nenhuma das 16 corretas, o que é
bom, mas também não pegou **nenhuma das 8 erradas**. As 69 regras antigas deram o mesmo resultado nelas, embora peguem casos a mais,
como "I am with hunger". Quem corrige de verdade ainda é a IA.

**Para o piloto:** entregar a cada pessoa o app já com uma chave de IA com limite de gasto, e avisar que as respostas vão para a nuvem.
Assim se testa o tutor, e não a paciência para configurar. Oferta paga ou servidor próprio fica para depois.

**Descartado:**
- *Trazer as tarefas das 47 lições antigas.* Em 43 delas, as "respostas aceitas" são as mesmas frases em outra ordem. Reprovaria quem
  respondesse bem com as próprias palavras.
- *Embutir uma IA no instalador.* Caro, pesado e sem prova de qualidade.

### S2. Variar a habilidade (Problema 2)

**Recomendado:** sem retomada devida, escolher a habilidade menos praticada e sem contato nas últimas 24h. A regra já existe em
`extraPractice` (`nextPractice.ts`); falta usá-la no botão principal, sem gastar o limite de extras. O título em Hoje deve ser o da
situação que vai abrir.

**O que o teste mostrou:** funciona, e a retomada volta a cair na data certa. Mas em 30 dias o aluno só chega a **4 ou 5 das 8**
habilidades, porque quem acerta de primeira continua voltando a cada 3 dias. Dar mais intervalo a quem acerta sozinho resolveria,
mas muda a regra de agenda, que hoje é decisão fechada. Fica como pergunta, não como tarefa.

### S3. Feedback em duas etapas (Problema 3)

**Recomendado:**

1. Primeiro, mostrar só o trecho a melhorar e uma pista. Esconder a versão corrigida e o exemplo.
2. O aluno tenta de novo.
3. Depois, revelar a correção e o exemplo. Um botão "Ver a resposta" fica sempre disponível, para ninguém travar.
4. Tirar a estrutura pronta dos 4 enunciados de duração. Mudar o texto exige um novo ID de situação, porque sessões salvas dependem do
   texto exato (`verifiedTutorContext`).
5. Trocar "Agora você consegue" por "Com ajuda, você conseguiu" quando houve apoio.

**Risco:** a explicação da IA pode entregar a resposta mesmo com o exemplo escondido. Será preciso pedir a pista em separado no prompt e
testar com IA real. Se a pista confundir alunos A2, voltar a mostrar a correção, mas manter o exemplo escondido.

### S4. Usar antes de construir (a raiz)

- O Tiago usa só o botão de Hoje por **7 dias**, com IA real, e anota uma linha por dia: o que aprendi, onde travei, voltaria amanhã?
- Depois, cinco pessoas, com o protocolo que já existe em `docs/validation.md`.
- Até lá, nenhuma funcionalidade nova.
- Criar um teste que simule 30 dias e falhe se a mesma habilidade dominar ou se algo voltar antes da data.

---

## 5. Ordem sugerida

1. **S0**, salvar o trabalho antigo.
2. **S2**, a menor mudança com o maior efeito, junto com o teste de 30 dias.
3. **S3**, feedback em duas etapas.
4. **S4**, os 7 dias do Tiago. O que ele anotar pode mudar o resto.
5. **S1**, o caminho sem IA, antes de entregar o app a outras pessoas.
6. Os itens menores e, por último, a identidade visual, partindo da comparação "antes x hoje".

**Pronto quando:**
- **S2:** na simulação, aparecem pelo menos 4 habilidades em 30 dias, nada volta antes da data e o título de Hoje bate com a sessão.
- **S3:** a primeira tela de feedback não contém a frase corrigida nem o exemplo, e "Ver a resposta" funciona.
- **S1:** um aluno sem IA pratica uma situação de trabalho, confere critérios concretos e não ganha nota em frase que não tentou.

**Não fazer agora:** novas lições, nova área de trabalho, C1, novo visual, cobrança, contas, pontos ou sequência.

---

## 6. Decisões do Tiago

1. O que ficou na pasta antiga saiu de propósito ou se perdeu na troca?
2. Pode esconder a correção até a segunda tentativa? É a decisão que mais depende do gosto dele: ensina mais, mas incomoda mais.
3. Quem acerta sozinho deve demorar mais para rever a mesma habilidade?
4. No piloto, ele paga uma chave de IA com limite para os participantes?

---

## 7. O que não deu para avaliar

Qualidade do feedback com IA real, gravação e transcrição da voz, conversa e sessão longa, importação do YouTube, o som das vozes, tema
escuro, o app instalado (usei a versão no navegador), Windows e Linux. E o principal: **se alguém aprende**. Isso só com pessoas.
