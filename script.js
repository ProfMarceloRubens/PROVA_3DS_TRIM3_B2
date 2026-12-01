// ==========================================
// 1. CONFIGURAÇÃO DO FIREBASE (v13 Modular)
// ==========================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js";
import { getDatabase, ref, get, child, set, remove, onValue } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyA9y0tW7OH3hXPJD1RZsIntBb76KOYZxvA",
  authDomain: "prova-1ds-trim3-b1.firebaseapp.com",
  databaseURL: "https://prova-1ds-trim3-b1-default-rtdb.firebaseio.com",
  projectId: "prova-1ds-trim3-b1",
  storageBucket: "prova-1ds-trim3-b1.firebasestorage.app",
  messagingSenderId: "266741572349",
  appId: "1:266741572349:web:c4bcd4e8388585e21fd494"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// Nó isolado no banco reutilizado
const DB_NODE = "PROVA_3DS_TRIM3_B2";

// ==========================================
// 2. LISTA OFICIAL DE ESTUDANTES (3DS CESF - 33 ALUNOS)
// ==========================================
const studentList = [
  "Bruno Matheus", "Cézar Kupka", "Dafny Aparecida", "Daniel Eduardo",
  "Davi da Silva", "Eduardo Rafael", "Gabriela Augusto", "Gabriel Almeida",
  "Gabriel Kaminski", "Gustavo Iavorski", "Gustavo Matheus", "Heidrick Ribeiro",
  "João Cordeiro", "João Matheus", "João Vitor", "Julia Miranda",
  "Julio Cezar", "Kaio Ariel", "Larissa Silva", "Lavínia Xavier",
  "Lucas Wenski", "Lucas Zebleveski", "Lucas Pucs", "Luiz Henrique",
  "Manuela Vitória", "Marcela Zimmer", "Mariana Seguro", "Matheus Henrique",
  "Nataly Oliveira", "Nicolas Wippel", "Rafael Ponchek", "Rafhaell Henrique",
  "Taila Gonçalves"
];

// Rubrica Oficial para a Fase 1 (Mockup)
const MOCKUP_CRITERIA = [
  { id: "c1", title: "1. UX / Papéis de Usuário", desc: "Interface para Professor (emissão) e Inspetor (validação sem celular do aluno)." },
  { id: "c2", title: "2. Coleta Integrativa de Dados", desc: "Coleta Aluno, Turma, Professor, Horário, Data e Destino." },
  { id: "c3", title: "3. Regras de Negócio", desc: "Status visual da saída e travas (ex: bloqueio no recreio alternado)." },
  { id: "c4", title: "4. UI e Usabilidade", desc: "Layout limpo, legível e intuitivo para o dia a dia escolar." },
  { id: "c5", title: "5. Interatividade", desc: "Protótipo clicável / fluxo funcional navegável no Figma/Canva." }
];

// Tabela do Redutor de Pares
const DEDUCTION_MAP = {
  "ajudou_muito": 0.0,
  "ajudou": 0.2,
  "ajudou_pouco": 0.4,
  "nao_ajudou": 0.6
};

// ==========================================
// 2.1 BANCO DE 50 QUESTÕES — RECUPERAÇÃO BLOCO 2 (AUTORIZA_CESF)
// ==========================================
const QUESTION_BANK = [
  // --- BLOCO A: ARQUITETURA NODE.JS, EXPRESS E HTTP/REST (1 a 15) ---
  {
    q: "No backend Node.js do projeto AUTORIZA_CESF, qual método HTTP é semanticamente mais adequado para registrar apenas o horário de retorno e alterar o status de uma autorização existente de 'ATIVA' para 'CONCLUIDA'?",
    opts: ["GET /api/autorizacoes/:id", "POST /api/autorizacoes/:id/retorno", "PATCH /api/autorizacoes/:id/retorno", "DELETE /api/autorizacoes/:id"],
    ans: 2
  },
  {
    q: "Por que o middleware `express.json()` é obrigatório no servidor Express antes da definição das rotas `POST` e `PATCH`?",
    opts: [
      "Para compactar automaticamente todas as respostas HTML em GZIP.",
      "Para interpretar o corpo (body) das requisições com Content-Type application/json e popular `req.body`.",
      "Para validar tokens JWT armazenados nos cookies do navegador.",
      "Para impedir ataques de SQL Injection nas consultas ao banco."
    ],
    ans: 1
  },
  {
    q: "Ao tentar emitir uma saída para um aluno que já possui uma autorização em aberto ('ATIVA' ou 'PENDENTE'), qual código de status HTTP representa corretamente esse conflito de regra de negócio?",
    opts: ["200 OK", "201 Created", "404 Not Found", "409 Conflict"],
    ans: 3
  },
  {
    q: "Qual é a finalidade principal da configuração de CORS (`cors()`) no servidor backend do AUTORIZA_CESF?",
    opts: [
      "Criptografar as senhas dos professores antes de gravar no banco.",
      "Controlar quais origens (domínios/portas do frontend) têm permissão para consumir a API no navegador.",
      "Limitar o número máximo de conexões simultâneas no pool do PostgreSQL.",
      "Gerar chaves primárias UUID automaticamente nas tabelas."
    ],
    ans: 1
  },
  {
    q: "No Express, o que ocorre se um middleware de autenticação (`autenticar`) verificar que o cabeçalho `Authorization` está ausente e NÃO chamar `next()`?",
    opts: [
      "A requisição fica travada indefinidamente até o cliente receber timeout, a menos que o middleware envie uma resposta (ex: `res.status(401).json(...)`).",
      "O Express executa automaticamente a próxima rota registrada.",
      "O servidor reinicia para limpar a sessão inválida.",
      "O navegador redireciona automaticamente para o Google OAuth."
    ],
    ans: 0
  },
  {
    q: "Qual código HTTP deve ser retornado pela rota `POST /api/autorizacoes` quando uma nova ficha de saída é gravada com sucesso no banco de dados?",
    opts: ["201 Created", "204 No Content", "302 Found", "400 Bad Request"],
    ans: 0
  },
  {
    q: "No projeto AUTORIZA_CESF, qual a diferença prática entre `req.params` e `req.query` em uma API Express?",
    opts: [
      "`req.params` lê dados do formulário POST; `req.query` lê cabeçalhos HTTP.",
      "`req.params` captura segmentos dinâmicos da rota (como `:id` em `/autorizacoes/:id`); `req.query` captura parâmetros após `?` (como `?status=ATIVA`).",
      "`req.params` só funciona com números inteiros; `req.query` só aceita texto.",
      "Não há diferença; ambos são sinônimos no Express 5."
    ],
    ans: 1
  },
  {
    q: "Por que as credenciais do banco de dados (`DATABASE_URL`) e o segredo do token (`JWT_SECRET`) devem ficar em um arquivo `.env` listado no `.gitignore`?",
    opts: [
      "Porque o Node.js não consegue ler strings com mais de 32 caracteres diretamente no código.",
      "Para evitar o vazamento de chaves sensíveis e acesso não autorizado ao banco no repositório Git.",
      "Para acelerar a execução das queries SQL em produção.",
      "Porque o Express exige um arquivo `.env` para habilitar o roteamento."
    ],
    ans: 1
  },
  {
    q: "O que significa a propriedade `\"type\": \"module\"` no arquivo `package.json` de um projeto Node.js?",
    opts: [
      "Permite o uso nativo de ES Modules (`import` e `export`) nos arquivos `.js`.",
      "Obriga o projeto a ser compilado com TypeScript antes de rodar.",
      "Ativa o banco de dados SQLite embutido no navegador.",
      "Desativa o uso de dependências externas instaladas via `npm`."
    ],
    ans: 0
  },
  {
    q: "Quando um professor tenta acessar uma rota exclusiva da direção/inspetoria estando devidamente autenticado, qual código HTTP expressa 'autenticado, porém sem permissão'?",
    opts: ["401 Unauthorized", "403 Forbidden", "405 Method Not Allowed", "500 Internal Server Error"],
    ans: 1
  },
  {
    q: "Qual comando no `package.json` (`\"dev\": \"node --watch server.js\"`) facilita o desenvolvimento do backend no Node.js moderno?",
    opts: [
      "Executa os testes unitários a cada requisição recebida.",
      "Reinicia automaticamente o processo do servidor sempre que um arquivo monitorado é alterado.",
      "Faz o deploy automático para o Supabase a cada salvamento.",
      "Converte código JavaScript em consultas SQL."
    ],
    ans: 1
  },
  {
    q: "Em uma arquitetura em camadas (`routes` -> `controllers` -> `services` -> `models`), qual é a responsabilidade da camada `services`?",
    opts: [
      "Definir as cores CSS e o layout responsivo das telas.",
      "Concentrar as regras de negócio (como validar limite de banheiro, horário de recreio e expiração).",
      "Escutar a porta TCP e interpretar cabeçalhos HTTP brutos.",
      "Armazenar imagens estáticas e logotipos da escola."
    ],
    ans: 1
  },
  {
    q: "Ao consumir a API no frontend usando `fetch('/api/autorizacoes', { method: 'POST', ... })`, por que devemos verificar `if (!response.ok)` antes de assumir sucesso?",
    opts: [
      "Porque o `fetch` só rejeita a Promise em falhas de rede, e não em respostas HTTP de erro como 400, 401, 403 ou 500.",
      "Porque o `fetch` não suporta o método POST sem essa verificação.",
      "Para converter automaticamente XML em JSON.",
      "Porque o navegador bloqueia respostas 201 sem esse `if`."
    ],
    ans: 0
  },
  {
    q: "Qual código de status HTTP indica que os dados enviados pelo cliente falharam na validação de formato (ex.: destino inválido ou `aluno_id` ausente)?",
    opts: ["204 No Content", "400 Bad Request", "401 Unauthorized", "503 Service Unavailable"],
    ans: 1
  },
  {
    q: "Em um sistema onde o estudante não porta celular em sala, como ocorre o fluxo operacional básico do AUTORIZA_CESF?",
    opts: [
      "O aluno lê um QR Code com o próprio celular na porta do banheiro.",
      "O professor emite a autorização no sistema e o inspetor consulta/valida a saída e registra o retorno em seu painel.",
      "O aluno envia um e-mail para a secretaria a cada saída.",
      "O sistema imprime um comprovante térmico obrigatório antes de abrir a porta."
    ],
    ans: 1
  },

  // --- BLOCO B: BANCO DE DADOS RELACIONAL, SQL, SUPABASE E FIREBASE (16 a 33) ---
  {
    q: "No modelo relacional do AUTORIZA_CESF (`usuarios`, `turmas`, `alunos`, `autorizacoes`), qual tabela deve armazenar as chaves estrangeiras `aluno_id` e `professor_id`?",
    opts: ["turmas", "alunos", "autorizacoes", "usuarios"],
    ans: 2
  },
  {
    q: "Qual é o efeito prático de ativar restrições de chave estrangeira (`FOREIGN KEY`) entre `autorizacoes(aluno_id)` e `alunos(id)`?",
    opts: [
      "Permite registrar saídas para alunos inexistentes e depois criá-los.",
      "Garante integridade referencial, impedindo inserir uma autorização para um `aluno_id` que não existe ou excluir um aluno com histórico vinculado sem tratamento.",
      "Ordena automaticamente todas as consultas SELECT por ordem alfabética.",
      "Criptografa o nome do aluno no disco."
    ],
    ans: 1
  },
  {
    q: "Por que devemos utilizar queries parametrizadas (ex.: `$1, $2` no `pg` ou `?` no SQLite) em vez de concatenar variáveis diretamente na string SQL?",
    opts: [
      "Para permitir que o banco ignore chaves primárias duplicadas.",
      "Para prevenir vulnerabilidades de SQL Injection e tratar corretamente caracteres especiais.",
      "Porque o PostgreSQL não aceita aspas simples em comandos SELECT.",
      "Para reduzir o tamanho do arquivo `package.json`."
    ],
    ans: 1
  },
  {
    q: "Em uma consulta SQL para listar as saídas ativas exibindo o nome do aluno e o nome da turma, qual cláusula combina as tabelas `autorizacoes`, `alunos` e `turmas`?",
    opts: ["GROUP BY", "INNER JOIN", "UNION ALL", "ALTER TABLE"],
    ans: 1
  },
  {
    q: "Qual consulta SQL retorna corretamente apenas as autorizações em que o aluno ainda está fora de sala (sem horário de retorno registrado)?",
    opts: [
      "SELECT * FROM autorizacoes WHERE horario_retorno = 0;",
      "SELECT * FROM autorizacoes WHERE horario_retorno IS NULL AND status = 'ATIVA';",
      "SELECT * FROM autorizacoes WHERE status != NULL;",
      "SELECT * FROM autorizacoes HAVING retorno = FALSE;"
    ],
    ans: 1
  },
  {
    q: "Qual é a função do arquivo `seed.sql` na estrutura de banco de dados do projeto?",
    opts: [
      "Apagar todas as tabelas do banco em produção.",
      "Popular o banco com dados iniciais de teste/demonstração (turmas, usuários, alunos e exemplos de saídas).",
      "Definir as regras de firewall do servidor Linux.",
      "Converter o banco SQLite em Firebase Firestore."
    ],
    ans: 1
  },
  {
    q: "Qual restrição SQL (`CHECK` ou `UNIQUE`) impede que dois alunos sejam cadastrados com o mesmo número de matrícula na tabela `alunos`?",
    opts: ["NOT NULL", "DEFAULT", "UNIQUE", "FOREIGN KEY"],
    ans: 2
  },
  {
    q: "Por que o uso de um `Pool` de conexões (`new Pool(...)` no pacote `pg`) é preferível a abrir e fechar uma nova conexão TCP a cada requisição HTTP?",
    opts: [
      "Porque reutiliza conexões já estabelecidas com o PostgreSQL, reduzindo latência e evitando esgotar o limite de conexões do banco.",
      "Porque dispensa o uso de senha no arquivo `.env`.",
      "Porque transforma o PostgreSQL em um banco NoSQL.",
      "Porque executa backups automáticos a cada 5 segundos."
    ],
    ans: 0
  },
  {
    q: "Quando dois professores tentam liberar alunos da mesma turma para o banheiro exatamente ao mesmo tempo, qual recurso de banco de dados evita que o limite simultâneo seja ultrapassado?",
    opts: [
      "Ordenação com `ORDER BY id DESC`.",
      "Uso de transações com isolamento/bloqueio adequado (`BEGIN` / `COMMIT`) ao verificar a contagem e inserir a saída.",
      "Uso de CSS `display: none` no botão.",
      "Armazenamento do contador apenas em uma variável `let` no navegador."
    ],
    ans: 1
  },
  {
    q: "No código de erro do PostgreSQL capturado no backend (`erro.code`), o que indica o código `'23505'`?",
    opts: [
      "Falha de conexão com a internet.",
      "Violação de restrição de unicidade (`unique_violation` — registro duplicado).",
      "Tabela inexistente no esquema.",
      "Token JWT expirado."
    ],
    ans: 1
  },
  {
    q: "Nas equipes que utilizaram Firebase Firestore (arquitetura BaaS), qual função permite atualizar a tela do inspetor em tempo real sempre que um professor cria ou encerra uma saída, sem precisar recarregar a página?",
    opts: ["getDocs()", "onSnapshot()", "localStorage.getItem()", "JSON.stringify()"],
    ans: 1
  },
  {
    q: "No Firebase Firestore, por que manter a regra `allow read, write: if request.auth != null;` é considerado inseguro para produção no AUTORIZA_CESF?",
    opts: [
      "Porque impede que qualquer usuário faça login com e-mail e senha.",
      "Porque permite que qualquer usuário autenticado (inclusive um aluno ou inspetor) altere ou apague qualquer documento do banco sem restrição de perfil.",
      "Porque limita o banco a apenas 10 registros por dia.",
      "Porque bloqueia o acesso via dispositivos móveis."
    ],
    ans: 1
  },
  {
    q: "No Supabase, qual é o papel das políticas de **RLS (Row Level Security)** quando o frontend consulta o banco diretamente via `@supabase/supabase-js`?",
    opts: [
      "Comprimir as imagens de perfil dos alunos.",
      "Garantir no nível do banco PostgreSQL quem pode ler, inserir, atualizar ou excluir cada linha conforme o usuário autenticado.",
      "Substituir a necessidade de chaves primárias nas tabelas.",
      "Gerar gráficos em PDF no navegador."
    ],
    ans: 1
  },
  {
    q: "Qual comando SQL permite gerar um relatório agrupado mostrando a quantidade total de saídas por destino (Banheiro, Biblioteca, Setor Pedagógico, Outro)?",
    opts: [
      "SELECT destino, COUNT(*) AS total FROM autorizacoes GROUP BY destino ORDER BY total DESC;",
      "SELECT destino, SUM(id) FROM autorizacoes WHERE destino = 'TODOS';",
      "SELECT DISTINCT destino FROM autorizacoes LIMIT 1;",
      "SELECT COUNT(destino) FROM turmas JOIN autorizacoes;"
    ],
    ans: 0
  },
  {
    q: "Em bancos relacionais, por que armazenamos `turma_id` (chave estrangeira) na tabela `alunos` em vez de repetir o texto `'3º DS'` em cada linha?",
    opts: [
      "Para aplicar normalização, evitar redundância/inconsistência de nomes e facilitar atualizações cadastrais.",
      "Porque campos de texto (`VARCHAR`) não podem ser indexados no SQL.",
      "Porque o JavaScript não consegue filtrar arrays por strings.",
      "Para impedir que uma turma tenha mais de 10 alunos."
    ],
    ans: 0
  },
  {
    q: "No SQLite ou PostgreSQL, qual é o comportamento de `COUNT(retorno_em)` em comparação com `COUNT(*)`?",
    opts: [
      "`COUNT(retorno_em)` conta apenas as linhas onde `retorno_em` NÃO é `NULL` (saídas já concluídas), enquanto `COUNT(*)` conta todas as linhas.",
      "Ambos retornam exatamente o mesmo valor sempre.",
      "`COUNT(retorno_em)` soma os minutos de todas as saídas.",
      "`COUNT(*)` ignora registros criados no dia atual."
    ],
    ans: 0
  },
  {
    q: "Qual é o risco de salvar o cadastro oficial de turmas e alunos apenas no `localStorage` do navegador do professor?",
    opts: [
      "O `localStorage` expira automaticamente a cada 30 segundos.",
      "Os dados ficam isolados apenas naquele navegador/computador e não são compartilhados com outros professores nem com o inspetor.",
      "O `localStorage` envia os dados publicamente para mecanismos de busca.",
      "O navegador bloqueia qualquer leitura de `localStorage` em páginas HTTPS."
    ],
    ans: 1
  },
  {
    q: "Qual comando DDL cria a tabela `autorizacoes` garantindo que `horario_saida` receba automaticamente a data/hora atual caso não seja informado?",
    opts: [
      "horario_saida TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP",
      "horario_saida VARCHAR(10) UNIQUE NULL",
      "horario_saida INTEGER PRIMARY KEY",
      "horario_saida BOOLEAN DEFAULT FALSE"
    ],
    ans: 0
  },

  // --- BLOCO C: AUTENTICAÇÃO, SEGURANÇA E REGRAS DE NEGÓCIO (34 a 50) ---
  {
    q: "Por que as senhas dos usuários na tabela `usuarios` devem ser armazenadas com `bcryptjs` ou `PBKDF2` em vez de texto puro ou MD5 simples?",
    opts: [
      "Porque algoritmos de hash lentos com salt protegem contra ataques de força bruta e tabelas rainbow caso o banco seja vazado.",
      "Porque o `bcryptjs` permite recuperar a senha original do professor por e-mail.",
      "Porque o JSON não suporta senhas com caracteres especiais.",
      "Porque o navegador exige senhas criptografadas antes de enviar o formulário."
    ],
    ans: 0
  },
  {
    q: "Em uma API que utiliza autenticação via **JWT (JSON Web Token)**, onde o frontend normalmente envia o token nas requisições autenticadas?",
    opts: [
      "Na URL pública como `?senha=...`.",
      "No cabeçalho HTTP `Authorization: Bearer <token>` (ou em cookie `HttpOnly`).",
      "No atributo `alt` das imagens da página.",
      "No arquivo `robots.txt` do servidor."
    ],
    ans: 1
  },
  {
    q: "Qual vantagem de segurança um cookie marcado com `HttpOnly; SameSite=Strict` oferece em relação ao armazenamento de tokens no `localStorage`?",
    opts: [
      "Permite que qualquer script de terceiros leia o token facilmente.",
      "Impede que scripts JavaScript maliciosos (ataques XSS) acessem o token via `document.cookie` e reduz riscos de CSRF.",
      "Aumenta a validade do token para 10 anos.",
      "Dispensa o uso de HTTPS em servidores públicos."
    ],
    ans: 1
  },
  {
    q: "Se um aluno tentar alterar o HTML no DevTools do navegador para habilitar o botão 'Autorizar Saída' estando logado como `ALUNO`, o que garante que a operação seja bloqueada?",
    opts: [
      "O CSS `pointer-events: none`.",
      "A validação de perfil (`requireRole` / `permitirPerfis`) executada no servidor/backend antes de gravar no banco.",
      "O atributo `disabled` no `<button>` HTML.",
      "O título (`<title>`) da página."
    ],
    ans: 1
  },
  {
    q: "No sistema AUTORIZA_CESF, qual regra de negócio evita que um aluno burle o controle pedindo saída para dois professores diferentes ao mesmo tempo?",
    opts: [
      "Verificar se já existe registro com status `'ATIVA'` ou `'PENDENTE'` para aquele `aluno_id` antes de emitir uma nova autorização.",
      "Limitar o tamanho do nome do aluno a 20 caracteres.",
      "Exigir que o aluno digite a senha do inspetor.",
      "Apagar o histórico anterior toda vez que o aluno sai."
    ],
    ans: 0
  },
  {
    q: "Como o sistema calcula se uma saída ativa está com **tempo excedido** em tempo real?",
    opts: [
      "Comparando a diferença entre o timestamp atual (`Date.now()`) e o `horario_saida` com o tempo limite configurado (ex.: 10 ou 15 minutos).",
      "Contando quantos cliques o inspetor deu na tela.",
      "Verificando se o número da matrícula do aluno é par ou ímpar.",
      "Multiplicando o `turma_id` pelo `professor_id`."
    ],
    ans: 0
  },
  {
    q: "Sobre a regra de **bloqueio durante o recreio alternado**, qual comportamento é esperado do backend do AUTORIZA_CESF?",
    opts: [
      "Bloquear novas emissões/saídas da turma durante a faixa de horário do intervalo daquela turma, mas continuar permitindo registrar o **retorno** de quem já estava fora.",
      "Bloquear também o registro de retorno até o fim do turno.",
      "Deslogar todos os professores automaticamente durante o recreio.",
      "Excluir todas as autorizações pendentes do banco."
    ],
    ans: 0
  },
  {
    q: "Por que validar o domínio institucional (ex.: `@escola.pr.gov.br`) ou vincular o professor às suas turmas (`professor_turmas`) melhora a governança do sistema?",
    opts: [
      "Garante que apenas contas institucionais autorizadas acessem o painel e que cada professor gerencie apenas suas respectivas turmas.",
      "Permite que qualquer conta `@gmail.com` cadastre novos administradores.",
      "Elimina a necessidade de senha no login.",
      "Faz o servidor rodar sem banco de dados."
    ],
    ans: 0
  },
  {
    q: "O que acontece em uma SPA (Single Page Application) se você atualizar o conteúdo da lista com `innerHTML` sem higienizar textos digitados pelo usuário (como o campo 'Outro destino')?",
    opts: [
      "O banco de dados SQLite é apagado.",
      "Abre-se uma brecha de **XSS (Cross-Site Scripting)** caso o texto contenha tags HTML/JS maliciosas.",
      "O servidor Express retorna erro 404.",
      "O navegador converte o texto automaticamente em PDF."
    ],
    ans: 1
  },
  {
    q: "Qual é a finalidade de implementar *rate limiting* (limite de tentativas por minuto) na rota `POST /api/login`?",
    opts: [
      "Impedir que dois professores loguem no mesmo dia.",
      "Mitigar ataques automatizados de força bruta e adivinhação de senhas.",
      "Acelerar o carregamento das fontes do Google.",
      "Garantir que o token JWT nunca expire."
    ],
    ans: 1
  },
  {
    q: "No ciclo de vida completo de uma autorização (`PENDENTE` -> `ATIVA`/`EM_ANDAMENTO` -> `CONCLUIDA`/`FINALIZADA`), qual informação é essencial gravar na etapa final?",
    opts: [
      "Apenas o endereço IP do aluno.",
      "O `horario_retorno` exato e a mudança de status para concluída/finalizada, preservando o registro no histórico.",
      "A exclusão física (`DELETE`) da linha na tabela `autorizacoes`.",
      "A alteração da senha do professor."
    ],
    ans: 1
  },
  {
    q: "Por que não se deve apagar (`DELETE`) o registro da autorização quando o aluno retorna para a sala?",
    opts: [
      "Porque o SQL não permite comandos `DELETE` em tabelas com chave estrangeira.",
      "Porque manter o histórico permite auditoria pedagógica, relatórios de frequência de saída por aluno/turma e cálculo de tempo médio fora de sala.",
      "Porque o navegador trava se a tabela ficar vazia.",
      "Porque o `localStorage` exige pelo menos 100 registros."
    ],
    ans: 1
  },
  {
    q: "Ao desenvolver uma tela responsiva (*mobile-first*) para o inspetor que circula pelos corredores com tablet ou celular, qual prática de UI é mais adequada?",
    opts: [
      "Exibir tabelas com 15 colunas fixas de 200px sem rolagem.",
      "Usar cards legíveis com destaque visual de status/tempo, busca rápida por nome/turma e botão de ação ('Registrar Retorno') de fácil toque.",
      "Exigir que o inspetor digite o ID numérico de 36 caracteres da autorização.",
      "Ocultar o nome da turma para economizar espaço."
    ],
    ans: 1
  },
  {
    q: "Quando o frontend faz uma requisição para `PATCH /api/autorizacoes/42/retorno` e recebe status `404` ou `409`, qual feedback de UX deve ser apresentado ao inspetor?",
    opts: [
      "Fechar a aba do navegador silenciosamente.",
      "Exibir uma mensagem clara informando que a autorização já foi concluída, expirou ou não foi encontrada, e atualizar a lista.",
      "Redirecionar o usuário para a tela de cadastro de turmas.",
      "Repetir a mesma requisição em loop infinito."
    ],
    ans: 1
  },
  {
    q: "Por que é uma boa prática comparar hashes de autenticação em tempo constante (`crypto.timingSafeEqual`) no backend?",
    opts: [
      "Para evitar ataques de temporização (*timing attacks*) que tentam inferir bytes válidos comparando o tempo de resposta do servidor.",
      "Para reduzir o consumo de memória RAM do SQLite.",
      "Para permitir senhas vazias em ambiente de produção.",
      "Para ordenar tokens JWT em ordem alfabética."
    ],
    ans: 0
  },
  {
    q: "Em um projeto colaborativo com Git e GitHub (como o AUTORIZA_CESF), qual arquivo lista dependências e scripts de execução (`start`, `dev`, `test`) sem incluir a pasta pesada `node_modules`?",
    opts: ["index.html", "package.json", "schema.sql", "style.css"],
    ans: 1
  },
  {
    q: "Se uma autorização pendente de validação pelo inspetor possuir validade máxima de 5 minutos, o que deve acontecer caso o aluno não passe pela inspeção dentro desse prazo?",
    opts: [
      "O sistema deve marcá-la como `EXPIRADA` para evitar que uma ficha antiga seja usada horas depois sem ciência do professor.",
      "O sistema deve renovar automaticamente por mais 4 horas.",
      "O aluno deve ser excluído da tabela `alunos`.",
      "O status deve mudar diretamente para `CONCLUIDA` com tempo zero."
    ],
    ans: 0
  }
];

// Caches Globais de Memória
let globalTeams = {};
let globalTeacherEvals = {};
let globalPeerEvals = {};
let globalRecoveryExams = {};
let activePhaseTab = 1;
let sqlEngine = null;

// Estado da Prova de Recuperação em Andamento
let examState = {
  active: false,
  student: "",
  studentKey: "",
  questions: [],
  infractions: 0,
  maxInfractions: 3,
  submitting: false,
  startedAt: null,
  graceUntil: 0
};

// ==========================================
// 3. CAMADA DE PERSISTÊNCIA REDUNDANTE (LOCALSTORAGE)
// ==========================================
function saveToLocalCache(key, data) {
  try {
    localStorage.setItem(`${DB_NODE}_${key}`, JSON.stringify(data));
  } catch (e) {
    console.warn("Erro ao salvar no cache local:", e);
  }
}

function getFromLocalCache(key) {
  try {
    const item = localStorage.getItem(`${DB_NODE}_${key}`);
    return item ? JSON.parse(item) : null;
  } catch (e) {
    return null;
  }
}

function removeFromLocalCache(key) {
  try {
    localStorage.removeItem(`${DB_NODE}_${key}`);
  } catch (e) {
    console.warn("Erro ao remover item do cache local:", e);
  }
}

function clearLocalCache() {
  Object.keys(localStorage).forEach(k => {
    if (k.startsWith(DB_NODE)) {
      localStorage.removeItem(k);
    }
  });
}

function formatOneDecimal(val) {
  return (Math.round((val + Number.EPSILON) * 10) / 10).toFixed(1);
}

function sanitizeKey(str) {
  return str.replace(/[^a-zA-Z0-9]/g, "_");
}

// ==========================================
// 4. INICIALIZAÇÃO DA PÁGINA E MOTOR SQL
// ==========================================
document.addEventListener("DOMContentLoaded", async () => {
  if (document.getElementById("studentSelect")) {
    initStudentPage();
  }

  if (document.getElementById("adminTable")) {
    monitorFirebaseConnection();
    await initSqlEngine();
    initAdminPage();
  }
});

function monitorFirebaseConnection() {
  const badge = document.getElementById("firebaseStatusBadge");
  if (!badge) return;

  const connectedRef = ref(database, ".info/connected");
  onValue(connectedRef, (snap) => {
    if (snap.val() === true) {
      badge.textContent = "🟢 Firebase Conectado";
      badge.style.background = "rgba(39, 174, 96, 0.25)";
      badge.style.color = "#2ecc71";
    } else {
      badge.textContent = "🟠 Modo Offline (Cache Local)";
      badge.style.background = "rgba(230, 126, 34, 0.25)";
      badge.style.color = "#f39c12";
    }
  });
}

async function initSqlEngine() {
  if (typeof window.initSqlJs === "function") {
    try {
      sqlEngine = await window.initSqlJs({
        locateFile: file => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/${file}`
      });
    } catch (err) {
      console.warn("Falha ao carregar sql.js:", err);
    }
  }
}

// ==========================================
// 5. LÓGICA DO ALUNO (AVALIAÇÃO DE PARES + RECUPERAÇÃO BLOCO 2)
// ==========================================
async function initStudentPage() {
  const select = document.getElementById("studentSelect");
  
  studentList.forEach(student => {
    const opt = document.createElement("option");
    opt.value = student;
    opt.textContent = student;
    select.appendChild(opt);
  });

  // Injeta dinamicamente o seletor de atividade (Avaliação de Pares vs. Recuperação Bloco 2)
  injectActivitySelector();

  document.getElementById("btnAdminAccess").addEventListener("click", () => {
    const pass = prompt("Digite a senha do Administrador:");
    if (pass === "masaju1820") {
      window.location.href = "admin.html";
    } else if (pass !== null) {
      alert("Senha incorreta!");
    }
  });

  document.getElementById("btnStartPeerEval").addEventListener("click", handleStudentActionStart);
  document.getElementById("peerEvalForm").addEventListener("submit", submitPeerEval);
}

function injectActivitySelector() {
  const cardLogin = document.getElementById("cardLogin");
  const btnStart = document.getElementById("btnStartPeerEval");
  const studentSelect = document.getElementById("studentSelect");
  if (!cardLogin || !btnStart || !studentSelect) return;

  const introP = cardLogin.querySelector("p");
  if (introP) {
    introP.innerHTML = `Selecione seu nome e escolha a atividade desejada no sistema <strong>AUTORIZA_CESF</strong>.`;
  }

  const modeGroup = document.createElement("div");
  modeGroup.className = "form-group";
  modeGroup.id = "activityModeGroup";
  modeGroup.style.display = "none";
  modeGroup.innerHTML = `
    <label for="activityModeSelect">O que você deseja fazer agora?</label>
    <select id="activityModeSelect">
      <option value="peer">🤝 Avaliar os Pares da Equipe</option>
      <option value="recovery">📝 Realizar Recuperação de Estudos — Bloco 2 (5,0 pts)</option>
    </select>
    <div id="recoverySecurityNotice" style="display:none; margin-top: 12px; padding: 12px 14px; border-radius: 6px; background: #fff5f5; border: 1px solid #f5c6cb; color: #8b0000; font-size: 0.86rem; line-height: 1.45;">
      <strong>⚠️ Atenção — Modo Prova Monitorada (Anti-Cola):</strong><br>
      • Serão sorteadas <strong>25 questões</strong> (0,2 pt cada = 5,0 pts).<br>
      • <strong>NÃO troque de aba, não minimize o navegador e não clique fora da janela</strong> durante a prova.<br>
      • Cada saída de foco registra uma infração. Na <strong>3ª infração</strong>, a prova será encerrada e enviada automaticamente com as respostas marcadas até o momento.
    </div>
  `;

  cardLogin.insertBefore(modeGroup, btnStart);

  const modeSelect = document.getElementById("activityModeSelect");
  const securityNotice = document.getElementById("recoverySecurityNotice");

  studentSelect.addEventListener("change", () => {
    if (studentSelect.value) {
      modeGroup.style.display = "block";
    } else {
      modeGroup.style.display = "none";
    }
  });

  modeSelect.addEventListener("change", () => {
    if (modeSelect.value === "recovery") {
      btnStart.textContent = "Iniciar Prova de Recuperação (Bloco 2)";
      securityNotice.style.display = "block";
    } else {
      btnStart.textContent = "Iniciar Avaliação de Pares";
      securityNotice.style.display = "none";
    }
  });
}

async function handleStudentActionStart() {
  const selectedStudent = document.getElementById("studentSelect").value;
  if (!selectedStudent) {
    alert("Por favor, selecione seu nome!");
    return;
  }

  const modeEl = document.getElementById("activityModeSelect");
  const mode = modeEl ? modeEl.value : "peer";

  if (mode === "recovery") {
    await startRecoveryExam(selectedStudent);
  } else {
    await startPeerEval();
  }
}

async function startPeerEval() {
  const selectedStudent = document.getElementById("studentSelect").value;
  if (!selectedStudent) {
    alert("Por favor, selecione seu nome!");
    return;
  }

  const studentKey = sanitizeKey(selectedStudent);

  try {
    let hasEvaluated = getFromLocalCache(`peerEval_${studentKey}`);
    
    if (!hasEvaluated) {
      const dbRef = ref(database);
      const existingSnap = await get(child(dbRef, `${DB_NODE}/peerEvals/${studentKey}`));
      if (existingSnap.exists()) {
        hasEvaluated = existingSnap.val();
        saveToLocalCache(`peerEval_${studentKey}`, hasEvaluated);
      }
    }

    if (hasEvaluated) {
      alert("Você já enviou a sua avaliação de pares!");
      return;
    }

    let teams = getFromLocalCache("teams");
    if (!teams) {
      const dbRef = ref(database);
      const teamsSnap = await get(child(dbRef, `${DB_NODE}/teams`));
      if (teamsSnap.exists()) {
        teams = teamsSnap.val();
        saveToLocalCache("teams", teams);
      }
    }

    if (!teams) {
      alert("As equipes ainda não foram cadastradas pelo professor.");
      return;
    }

    let myTeamName = "";
    let myTeamMembers = [];

    Object.keys(teams).forEach(teamKey => {
      const team = teams[teamKey];
      if (team.members && team.members.includes(selectedStudent)) {
        myTeamName = team.name;
        myTeamMembers = team.members;
      }
    });

    if (!myTeamName) {
      alert("Você ainda não foi alocado em nenhuma equipe pelo professor.");
      return;
    }

    document.getElementById("cardLogin").style.display = "none";
    document.getElementById("cardPeerEval").style.display = "block";
    document.getElementById("studentGreeting").textContent = `Estudante: ${selectedStudent}`;
    document.getElementById("teamInfo").textContent = `Sua Equipe: ${myTeamName}`;

    const container = document.getElementById("peersContainer");
    container.innerHTML = "";

    const peersToEval = myTeamMembers.filter(m => m !== selectedStudent);

    if (peersToEval.length === 0) {
      container.innerHTML = "<p>Sua equipe não possui outros integrantes registrados.</p>";
      return;
    }

    peersToEval.forEach((peer, idx) => {
      const card = document.createElement("div");
      card.className = "card question-card";
      card.innerHTML = `
        <div class="question-title">Como você avalia a contribuição de <strong>${peer}</strong>?</div>
        <div class="options-group">
          <label class="option-label">
            <input type="radio" name="peer_${idx}" value="ajudou_muito" required data-peer="${peer}">
            <span>Ajudou muito (sem redução de nota)</span>
          </label>
          <label class="option-label">
            <input type="radio" name="peer_${idx}" value="ajudou" required data-peer="${peer}">
            <span>Ajudou (redução de 0,2 pt)</span>
          </label>
          <label class="option-label">
            <input type="radio" name="peer_${idx}" value="ajudou_pouco" required data-peer="${peer}">
            <span>Ajudou pouco (redução de 0,4 pt)</span>
          </label>
          <label class="option-label">
            <input type="radio" name="peer_${idx}" value="nao_ajudou" required data-peer="${peer}">
            <span>Não ajudou nada (redução de 0,6 pt)</span>
          </label>
        </div>
      `;
      container.appendChild(card);
    });

  } catch (err) {
    console.error(err);
    alert("Erro ao carregar os dados.");
  }
}

async function submitPeerEval(e) {
  e.preventDefault();
  const evaluator = document.getElementById("studentSelect").value;
  const evaluatorKey = sanitizeKey(evaluator);

  const inputs = document.querySelectorAll("#peersContainer input[type='radio']:checked");
  const evaluations = {};

  inputs.forEach(input => {
    const peerName = input.getAttribute("data-peer");
    const val = input.value;
    evaluations[sanitizeKey(peerName)] = {
      peerName: peerName,
      evaluation: val,
      deduction: DEDUCTION_MAP[val]
    };
  });

  const record = {
    evaluator: evaluator,
    evaluations: evaluations,
    timestamp: new Date().toISOString()
  };

  saveToLocalCache(`peerEval_${evaluatorKey}`, record);

  try {
    await set(ref(database, `${DB_NODE}/peerEvals/${evaluatorKey}`), record);
    document.getElementById("cardPeerEval").style.display = "none";
    document.getElementById("cardSuccess").style.display = "block";
  } catch (err) {
    document.getElementById("cardPeerEval").style.display = "none";
    document.getElementById("cardSuccess").style.display = "block";
  }
}

// ==========================================
// 5.1 RECUPERAÇÃO DE ESTUDOS — BLOCO 2 (25 DE 50 QUESTÕES + ANTI-COLA)
// ==========================================
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function draw25RandomizedQuestions() {
  const selected25 = shuffleArray(QUESTION_BANK).slice(0, 25);
  return selected25.map((item, qIdx) => {
    const indexedOpts = item.opts.map((text, idx) => ({
      text,
      isCorrect: idx === item.ans
    }));
    const shuffledOpts = shuffleArray(indexedOpts);
    return {
      number: qIdx + 1,
      question: item.q,
      options: shuffledOpts
    };
  });
}

async function startRecoveryExam(selectedStudent) {
  const studentKey = sanitizeKey(selectedStudent);

  try {
    const dbRef = ref(database);

    // 1. Consulta o Firebase primeiro (fonte oficial) para saber se já existe nota ou se o professor resetou
    let existingExam = null;
    try {
      const snap = await get(child(dbRef, `${DB_NODE}/recoveryExams/${studentKey}`));
      if (snap.exists()) {
        existingExam = snap.val();
        saveToLocalCache(`recoveryExam_${studentKey}`, existingExam);
      } else {
        // Se NÃO existe no Firebase (porque o professor resetou), limpa o cache local antigo do aluno!
        removeFromLocalCache(`recoveryExam_${studentKey}`);
      }
    } catch (netErr) {
      // Fallback apenas se o aluno estiver sem internet
      existingExam = getFromLocalCache(`recoveryExam_${studentKey}`);
    }

    if (existingExam) {
      showRecoveryResultCard(existingExam, true);
      return;
    }

    const confirmStart = confirm(
      `Olá, ${selectedStudent}!\n\n` +
      `Você está prestes a iniciar a Recuperação de Estudos — Bloco 2 (25 questões, valor 5,0 pontos).\n\n` +
      `REGRAS DE SEGURANÇA:\n` +
      `• Não saia desta aba ou janela durante a prova.\n` +
      `• Cópia e atalhos de inspeção estão bloqueados.\n` +
      `• Ao atingir 3 saídas de foco/aba, a prova será encerrada e enviada automaticamente.\n\n` +
      `Deseja iniciar agora?`
    );

    if (!confirmStart) return;

    // Sorteia 25 questões e embaralha alternativas
    examState = {
      active: true,
      student: selectedStudent,
      studentKey: studentKey,
      questions: draw25RandomizedQuestions(),
      infractions: 0,
      maxInfractions: 3,
      submitting: false,
      startedAt: new Date().toISOString(),
      graceUntil: Date.now() + 2500 // 2,5s de carência para transição de tela cheia/diálogo
    };

    renderRecoveryExamUI();
    activateAntiCheatGuards();
  } catch (err) {
    console.error("Erro ao iniciar recuperação:", err);
    alert("Erro ao iniciar a prova. Verifique sua conexão e tente novamente.");
  }
}

function renderRecoveryExamUI() {
  document.getElementById("cardLogin").style.display = "none";
  const btnAdmin = document.getElementById("btnAdminAccess");
  if (btnAdmin) btnAdmin.style.display = "none";

  const mainEl = document.querySelector("main");
  let examCard = document.getElementById("cardRecoveryExam");
  if (!examCard) {
    examCard = document.createElement("div");
    examCard.className = "card";
    examCard.id = "cardRecoveryExam";
    mainEl.appendChild(examCard);
  }
  examCard.style.display = "block";
  examCard.style.userSelect = "none";
  examCard.style.webkitUserSelect = "none";

  const questionsHTML = examState.questions.map((qObj, qIdx) => {
    const letters = ["A", "B", "C", "D"];
    const optsHTML = qObj.options.map((opt, oIdx) => `
      <label class="option-label" style="align-items: flex-start;">
        <input type="radio" name="rec_q_${qIdx}" value="${oIdx}" onchange="updateRecoveryProgress()" style="margin-top: 4px;">
        <span><strong>${letters[oIdx]})</strong> ${escapeHtml(opt.text)}</span>
      </label>
    `).join("");

    return `
      <div class="card question-card" id="q_block_${qIdx}">
        <div class="question-title">
          <span style="color: var(--primary-color); font-weight: 800;">Questão ${qObj.number} de 25:</span> ${escapeHtml(qObj.question)}
        </div>
        <div class="options-group">
          ${optsHTML}
        </div>
      </div>
    `;
  }).join("");

  examCard.innerHTML = `
    <div style="position: sticky; top: 0; z-index: 50; background: #fff; padding: 12px 15px; border: 1px solid #dcdfe6; border-left: 5px solid var(--primary-color); border-radius: 8px; margin-bottom: 20px; box-shadow: 0 4px 10px rgba(0,0,0,0.08); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
      <div>
        <div style="font-weight: 700; color: var(--accent-color); font-size: 1rem;">
          📝 Recuperação Bloco 2 — ${escapeHtml(examState.student)}
        </div>
        <div style="font-size: 0.85rem; color: #555;" id="recoveryProgressLabel">
          Respondidas: 0 / 25 questões (Valor: 5,0 pts)
        </div>
      </div>
      <div id="antiCheatBadge" style="font-size: 0.82rem; font-weight: 700; padding: 6px 12px; border-radius: 20px; background: #eafaf1; color: #1e8449; border: 1px solid #a9dfbf;">
        🛡️ Monitoramento Ativo | Infrações: 0 / 3
      </div>
    </div>

    <form id="recoveryExamForm">
      ${questionsHTML}
      <button type="submit" class="btn-primary" id="btnSubmitRecovery" style="margin-top: 20px; padding: 15px; font-size: 1.05rem;">
        Finalizar e Entregar Prova
      </button>
    </form>
  `;

  document.getElementById("recoveryExamForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const answeredCount = document.querySelectorAll("#recoveryExamForm input[type='radio']:checked").length;
    if (answeredCount < 25) {
      // Estende brevemente a carência durante o diálogo nativo confirm()
      examState.graceUntil = Date.now() + 1500;
      const ok = confirm(
        `Você respondeu ${answeredCount} de 25 questões.\nQuestões em branco receberão 0,0 ponto.\n\nDeseja finalizar e enviar mesmo assim?`
      );
      if (!ok) return;
    }
    await finalizeRecoveryExam("manual");
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

window.updateRecoveryProgress = function() {
  const answeredCount = document.querySelectorAll("#recoveryExamForm input[type='radio']:checked").length;
  const lbl = document.getElementById("recoveryProgressLabel");
  if (lbl) {
    lbl.textContent = `Respondidas: ${answeredCount} / 25 questões (Valor: 5,0 pts)`;
  }
};

// ==========================================
// 5.2 SISTEMA ANTI-COLA (FOCO, ABA, CLIPBOARD E TECLAS)
// ==========================================
function handleVisibilityOrBlurViolation(reason) {
  if (!examState.active || examState.submitting) return;
  if (Date.now() < examState.graceUntil) return;

  examState.infractions += 1;
  const badge = document.getElementById("antiCheatBadge");
  if (badge) {
    badge.textContent = `🚨 Infrações: ${examState.infractions} / ${examState.maxInfractions}`;
    badge.style.background = "#fdedec";
    badge.style.color = "#c0392b";
    badge.style.borderColor = "#f5b7b1";
  }

  if (examState.infractions >= examState.maxInfractions) {
    alert(
      `🚨 LIMITE DE INFRAÇÕES ATINGIDO (${examState.infractions}/${examState.maxInfractions})!\n\n` +
      `Você saiu da aba ou janela da prova repetidamente (${reason}).\n` +
      `Sua prova foi encerrada e enviada automaticamente agora.`
    );
    finalizeRecoveryExam("bloqueio_anticola");
  } else {
    examState.graceUntil = Date.now() + 1500;
    alert(
      `⚠️ ALERTA ANTI-COLA — INFRAÇÃO ${examState.infractions} DE ${examState.maxInfractions}!\n\n` +
      `Motivo: ${reason}.\n` +
      `Não saia desta aba nem clique fora da janela da prova. Na 3ª infração a prova será encerrada e enviada automaticamente!`
    );
  }
}

function onVisibilityChange() {
  if (document.hidden) {
    handleVisibilityOrBlurViolation("Troca de aba ou minimização do navegador");
  }
}

function onWindowBlur() {
  if (!document.hidden) {
    handleVisibilityOrBlurViolation("Saída de foco da janela da prova");
  }
}

function onBlockClipboard(e) {
  if (!examState.active) return;
  e.preventDefault();
}

function onBlockCheatKeys(e) {
  if (!examState.active) return;
  const key = e.key.toLowerCase();
  if (
    e.key === "F12" ||
    (e.ctrlKey && ["c", "x", "v", "u", "s", "p", "a"].includes(key)) ||
    (e.ctrlKey && e.shiftKey && ["i", "j", "c"].includes(key)) ||
    (e.metaKey && ["c", "x", "v", "u", "s", "p", "a"].includes(key))
  ) {
    e.preventDefault();
  }
}

function activateAntiCheatGuards() {
  document.addEventListener("visibilitychange", onVisibilityChange);
  window.addEventListener("blur", onWindowBlur);
  document.addEventListener("copy", onBlockClipboard);
  document.addEventListener("cut", onBlockClipboard);
  document.addEventListener("paste", onBlockClipboard);
  document.addEventListener("contextmenu", onBlockClipboard);
  document.addEventListener("keydown", onBlockCheatKeys);

  try {
    if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  } catch (_) {}
}

function deactivateAntiCheatGuards() {
  examState.active = false;
  document.removeEventListener("visibilitychange", onVisibilityChange);
  window.removeEventListener("blur", onWindowBlur);
  document.removeEventListener("copy", onBlockClipboard);
  document.removeEventListener("cut", onBlockClipboard);
  document.removeEventListener("paste", onBlockClipboard);
  document.removeEventListener("contextmenu", onBlockClipboard);
  document.removeEventListener("keydown", onBlockCheatKeys);

  try {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  } catch (_) {}
}

async function finalizeRecoveryExam(reason = "manual") {
  if (examState.submitting) return;
  examState.submitting = true;
  deactivateAntiCheatGuards();

  let correctCount = 0;
  let answeredCount = 0;

  examState.questions.forEach((qObj, qIdx) => {
    const checked = document.querySelector(`input[name="rec_q_${qIdx}"]:checked`);
    if (checked) {
      answeredCount++;
      const chosenIdx = Number(checked.value);
      if (qObj.options[chosenIdx] && qObj.options[chosenIdx].isCorrect) {
        correctCount++;
      }
    }
  });

  // 25 questões * 0.2 pt = 5.0 pontos máximos
  const rawScore = correctCount * 0.2;
  const finalScore = parseFloat(formatOneDecimal(rawScore));

  const record = {
    student: examState.student,
    score: finalScore,
    correctCount: correctCount,
    totalQuestions: 25,
    answeredCount: answeredCount,
    infractions: examState.infractions,
    submissionReason: reason,
    startedAt: examState.startedAt,
    finishedAt: new Date().toISOString()
  };

  saveToLocalCache(`recoveryExam_${examState.studentKey}`, record);

  try {
    await set(ref(database, `${DB_NODE}/recoveryExams/${examState.studentKey}`), record);
  } catch (err) {
    console.warn("Erro ao sincronizar recuperação no Firebase, salvo no cache local:", err);
  }

  showRecoveryResultCard(record, false);
}

function showRecoveryResultCard(record, alreadyDone) {
  document.getElementById("cardLogin").style.display = "none";
  const examCard = document.getElementById("cardRecoveryExam");
  if (examCard) examCard.style.display = "none";
  const btnAdmin = document.getElementById("btnAdminAccess");
  if (btnAdmin) btnAdmin.style.display = "inline-block";

  const mainEl = document.querySelector("main");
  let resultCard = document.getElementById("cardRecoveryResult");
  if (!resultCard) {
    resultCard = document.createElement("div");
    resultCard.className = "card";
    resultCard.id = "cardRecoveryResult";
    mainEl.appendChild(resultCard);
  }

  const passed = record.score >= 3.0;
  const scoreColor = passed ? "#27ae60" : "#c0392b";
  const reasonLabel = record.submissionReason === "bloqueio_anticola"
    ? `<p style="color:#c0392b; font-weight:600; margin-top:8px;">⚠️ Prova encerrada automaticamente por atingir o limite de infrações de troca de aba/foco.</p>`
    : "";

  resultCard.style.display = "block";
  resultCard.style.textAlign = "center";
  resultCard.innerHTML = `
    <h2 style="color: var(--accent-color); margin-bottom: 10px;">
      ${alreadyDone ? "Recuperação Já Realizada" : "Prova de Recuperação Concluída!"}
    </h2>
    <p style="font-size: 1rem; color: #555; margin-bottom: 18px;">
      Estudante: <strong>${escapeHtml(record.student)}</strong>
    </p>
    <div style="background: #f8f9fa; border: 2px solid ${scoreColor}; border-radius: 12px; padding: 22px; max-width: 360px; margin: 0 auto 18px;">
      <div style="font-size: 0.9rem; color: #666; font-weight: 600;">Sua Nota na Recuperação (Bloco 2)</div>
      <div style="font-size: 2.8rem; font-weight: 800; color: ${scoreColor}; margin: 6px 0;">
        ${formatOneDecimal(record.score)} <span style="font-size: 1.1rem; color: #777;">/ 5,0 pts</span>
      </div>
      <div style="font-size: 0.9rem; color: #444;">
        Acertos: <strong>${record.correctCount}</strong> de <strong>${record.totalQuestions}</strong> questões
      </div>
      ${record.infractions > 0 ? `<div style="font-size: 0.82rem; color: #c0392b; margin-top: 6px;">Alertas de foco registrados: ${record.infractions}</div>` : ""}
    </div>
    ${reasonLabel}
    <p style="margin-top: 12px; color: #7f8c8d; font-size: 0.9rem;">
      Sua nota foi registrada no sistema do Prof. Marcelo.
    </p>
    <button type="button" class="btn-primary" style="max-width: 280px; margin: 20px auto 0;" onclick="window.location.reload()">
      Voltar ao Início
    </button>
  `;
}

// ==========================================
// 6. ÁREA DO PROFESSOR (ADMIN)
// ==========================================
function initAdminPage() {
  document.getElementById("btnExit").addEventListener("click", () => {
    window.location.href = "index.html";
  });

  document.getElementById("btnAddTeam").addEventListener("click", addTeam);
  document.getElementById("btnExportCSV").addEventListener("click", exportToCSV);
  document.getElementById("btnExportPDF").addEventListener("click", exportToPDF);
  document.getElementById("btnResetData").addEventListener("click", resetDatabase);

  const btnResetLocal = document.getElementById("btnResetLocalStorage");
  if (btnResetLocal) {
    btnResetLocal.addEventListener("click", () => {
      clearLocalCache();
      alert("Cache do LocalStorage limpo com sucesso!");
      loadAdminDashboard();
    });
  }

  // Injeta botão para resetar TODAS as recuperações da turma mantendo equipes e notas
  injectResetAllRecoveryButton();

  // Garante a coluna de Recuperação B2 no cabeçalho da tabela sem mexer no admin.html
  ensureRecoveryTableHeader();

  loadAdminDashboard();
}

function injectResetAllRecoveryButton() {
  const btnResetAll = document.getElementById("btnResetData");
  if (!btnResetAll || document.getElementById("btnResetAllRecoveries")) return;

  const btn = document.createElement("button");
  btn.id = "btnResetAllRecoveries";
  btn.className = "btn-primary";
  btn.style.width = "auto";
  btn.style.backgroundColor = "#8e44ad";
  btn.textContent = "🔄 Resetar Todas as Recs (B2)";
  btn.addEventListener("click", resetAllRecoveryExams);

  btnResetAll.parentNode.insertBefore(btn, btnResetAll);
}

function ensureRecoveryTableHeader() {
  const headerRow = document.querySelector("#adminTable thead tr");
  if (!headerRow || document.getElementById("thRecoveryB2")) return;

  const th = document.createElement("th");
  th.id = "thRecoveryB2";
  th.textContent = "Recuperação B2 (5.0) / Ação";
  headerRow.appendChild(th);
}

// ---- RESETAR RECUPERAÇÃO INDIVIDUAL OU GERAL ----
window.resetSingleRecoveryExam = async function(studentName) {
  const studentKey = sanitizeKey(studentName);
  const ok = confirm(
    `Deseja resetar a tentativa de Recuperação (Bloco 2) do(a) estudante:\n\n` +
    `👉 ${studentName}\n\n` +
    `Após confirmar, o(a) estudante poderá acessar imediatamente e realizar a prova novamente.`
  );
  if (!ok) return;

  try {
    await remove(ref(database, `${DB_NODE}/recoveryExams/${studentKey}`));
    delete globalRecoveryExams[studentKey];
    removeFromLocalCache(`recoveryExam_${studentKey}`);
    saveToLocalCache("recoveryExams", globalRecoveryExams);

    alert(`Tentativa de recuperação de ${studentName} resetada com sucesso! Já está liberada para o estudante.`);
    renderConsolidatedReport();
  } catch (err) {
    console.error("Erro ao resetar recuperação individual:", err);
    alert("Erro ao conectar ao Firebase para resetar a tentativa: " + err.message);
  }
};

async function resetAllRecoveryExams() {
  const ok = confirm(
    "ATENÇÃO: Deseja resetar TODAS as tentativas de Recuperação (Bloco 2) de todos os estudantes?\n\n" +
    "✅ As equipes e as notas das Etapas 1, 2 e 3 serão mantidas.\n" +
    "🔄 Todos os estudantes poderão fazer a Recuperação novamente."
  );
  if (!ok) return;

  try {
    await remove(ref(database, `${DB_NODE}/recoveryExams`));
    globalRecoveryExams = {};
    studentList.forEach(s => removeFromLocalCache(`recoveryExam_${sanitizeKey(s)}`));
    saveToLocalCache("recoveryExams", {});

    alert("Todas as tentativas de Recuperação (Bloco 2) foram resetadas e liberadas!");
    renderConsolidatedReport();
  } catch (err) {
    console.error("Erro ao resetar recuperações:", err);
    alert("Erro ao resetar recuperações no Firebase: " + err.message);
  }
}

async function loadAdminDashboard() {
  try {
    const dbRef = ref(database);
    const snap = await get(child(dbRef, DB_NODE));

    if (snap.exists()) {
      const data = snap.val();
      globalTeams = data.teams || {};
      globalTeacherEvals = data.teacherEvals || {};
      globalPeerEvals = data.peerEvals || {};
      globalRecoveryExams = data.recoveryExams || {};

      saveToLocalCache("teams", globalTeams);
      saveToLocalCache("teacherEvals", globalTeacherEvals);
      saveToLocalCache("peerEvals", globalPeerEvals);
      saveToLocalCache("recoveryExams", globalRecoveryExams);
    } else {
      globalTeams = getFromLocalCache("teams") || {};
      globalTeacherEvals = getFromLocalCache("teacherEvals") || {};
      globalPeerEvals = getFromLocalCache("peerEvals") || {};
      globalRecoveryExams = getFromLocalCache("recoveryExams") || {};
    }

    renderTeamsConfig();
    renderTeacherEvals();
    renderConsolidatedReport();
  } catch (err) {
    globalTeams = getFromLocalCache("teams") || {};
    globalTeacherEvals = getFromLocalCache("teacherEvals") || {};
    globalPeerEvals = getFromLocalCache("peerEvals") || {};
    globalRecoveryExams = getFromLocalCache("recoveryExams") || {};

    renderTeamsConfig();
    renderTeacherEvals();
    renderConsolidatedReport();
  }
}

// ---- GESTÃO DE EQUIPES ----
async function addTeam() {
  const input = document.getElementById("teamNameInput");
  const teamName = input.value.trim();

  if (!teamName) {
    alert("Digite o nome ou identificador da equipe!");
    return;
  }

  const teamKey = sanitizeKey(teamName);
  globalTeams[teamKey] = {
    name: teamName,
    members: []
  };

  saveToLocalCache("teams", globalTeams);

  try {
    await set(ref(database, `${DB_NODE}/teams/${teamKey}`), globalTeams[teamKey]);
    input.value = "";
    loadAdminDashboard();
  } catch (err) {
    input.value = "";
    loadAdminDashboard();
  }
}

function renderTeamsConfig() {
  const container = document.getElementById("teamsConfigContainer");
  container.innerHTML = "";

  const teamKeys = Object.keys(globalTeams);
  if (teamKeys.length === 0) {
    container.innerHTML = "<p style='color:#777;'>Nenhuma equipe cadastrada até o momento.</p>";
    return;
  }

  const assignedStudents = new Set();
  teamKeys.forEach(tk => {
    (globalTeams[tk].members || []).forEach(m => assignedStudents.add(m));
  });

  teamKeys.forEach(teamKey => {
    const team = globalTeams[teamKey];
    const teamBox = document.createElement("div");
    teamBox.className = "card";
    teamBox.style.padding = "15px";
    teamBox.style.marginBottom = "15px";
    teamBox.style.border = "1px solid #ddd";

    const available = studentList.filter(s => !assignedStudents.has(s) || (team.members && team.members.includes(s)));

    let membersTags = (team.members || []).map(m => `
      <span style="background:#e17055; color:#fff; padding:4px 8px; border-radius:12px; font-size:0.85rem; display:inline-flex; align-items:center; gap:5px;">
        ${m}
        <strong onclick="removeMember('${teamKey}', '${m}')" style="cursor:pointer; margin-left:3px;">×</strong>
      </span>
    `).join(" ");

    let selectOptions = available.map(s => `<option value="${s}">${s}</option>`).join("");

    teamBox.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <h4 style="color:var(--primary-color);">${team.name}</h4>
        <button onclick="deleteTeam('${teamKey}')" style="background:none; border:none; color:#c0392b; cursor:pointer; font-weight:bold;">Excluir Equipe</button>
      </div>
      <div style="margin-bottom:10px;">Membros: ${membersTags || "<em style='color:#aaa;'>Nenhum integrante adicionado</em>"}</div>
      <div style="display:flex; gap:10px;">
        <select id="sel_${teamKey}" style="flex:1;">
          <option value="">-- Adicionar Estudante --</option>
          ${selectOptions}
        </select>
        <button onclick="addMember('${teamKey}')" class="btn-primary" style="width:auto; padding:8px 15px;">+ Adicionar</button>
      </div>
    `;

    container.appendChild(teamBox);
  });
}

window.addMember = async function(teamKey) {
  const select = document.getElementById(`sel_${teamKey}`);
  const student = select.value;
  if (!student) return;

  if (!globalTeams[teamKey].members) {
    globalTeams[teamKey].members = [];
  }

  globalTeams[teamKey].members.push(student);
  saveToLocalCache("teams", globalTeams);

  try {
    await set(ref(database, `${DB_NODE}/teams/${teamKey}`), globalTeams[teamKey]);
    loadAdminDashboard();
  } catch (err) {
    loadAdminDashboard();
  }
};

window.removeMember = async function(teamKey, student) {
  globalTeams[teamKey].members = globalTeams[teamKey].members.filter(m => m !== student);
  saveToLocalCache("teams", globalTeams);

  try {
    await set(ref(database, `${DB_NODE}/teams/${teamKey}`), globalTeams[teamKey]);
    loadAdminDashboard();
  } catch (err) {
    loadAdminDashboard();
  }
};

window.deleteTeam = async function(teamKey) {
  if (confirm(`Deseja realmente remover a equipe "${globalTeams[teamKey].name}"?`)) {
    delete globalTeams[teamKey];
    saveToLocalCache("teams", globalTeams);

    try {
      await remove(ref(database, `${DB_NODE}/teams/${teamKey}`));
      loadAdminDashboard();
    } catch (err) {
      loadAdminDashboard();
    }
  }
};

// ==========================================
// 7. MOTOR DE CORREÇÃO AUTOMÁTICA FASE 2 (POSTGRESQL, MYSQL E SQLITE)
// ==========================================
function splitTopLevelCsv(str) {
  const result = [];
  let current = "";
  let inQuote = false;
  let quoteChar = "";
  let parenDepth = 0;

  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (inQuote) {
      current += ch;
      if (ch === quoteChar && str[i - 1] !== "\\") {
        inQuote = false;
      }
    } else {
      if (ch === "'" || ch === '"') {
        inQuote = true;
        quoteChar = ch;
        current += ch;
      } else if (ch === "(") {
        parenDepth++;
        current += ch;
      } else if (ch === ")") {
        parenDepth--;
        current += ch;
      } else if (ch === "," && parenDepth === 0) {
        result.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
  }
  if (current.trim()) result.push(current.trim());
  return result;
}

function normalizeSQL(sql) {
  let clean = sql
    .replace(/--.*$/gm, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/CREATE\s+DATABASE[\s\S]*?;/gi, "")
    .replace(/USE\s+[\w`"]+;/gi, "")
    .replace(/SET\s+[\w_]+\s*=[\s\S]*?;/gi, "")
    .replace(/INT\s+PRIMARY\s+KEY\s+AUTO_INCREMENT/gi, "INTEGER PRIMARY KEY AUTOINCREMENT")
    .replace(/INTEGER\s+PRIMARY\s+KEY\s+AUTO_INCREMENT/gi, "INTEGER PRIMARY KEY AUTOINCREMENT")
    .replace(/AUTO_INCREMENT/gi, "AUTOINCREMENT")
    .replace(/BIGSERIAL\s+PRIMARY\s+KEY/gi, "INTEGER PRIMARY KEY AUTOINCREMENT")
    .replace(/SERIAL\s+PRIMARY\s+KEY/gi, "INTEGER PRIMARY KEY AUTOINCREMENT")
    .replace(/TIMESTAMPTZ\s*(\(\d+\))?/gi, "TIMESTAMP")
    .replace(/TIMESTAMP\s*\(\d+\)/gi, "TIMESTAMP")
    .replace(/NOW\s*\(\s*\)/gi, "CURRENT_TIMESTAMP")
    .replace(/([+-])\s*INTERVAL\s*'[^']+'/gi, "")
    .replace(/::\s*\w+(\s*\([^)]+\))?/gi, "")
    .replace(/\bILIKE\b/gi, "LIKE")
    .replace(/ON\s+CONFLICT\s*\([^)]+\)\s*DO\s+NOTHING/gi, "")
    .replace(/ENGINE\s*=\s*\w+/gi, "")
    .replace(/DEFAULT\s+CHARSET\s*=\s*\w+/gi, "")
    .replace(/COLLATE\s*=?\s*[\w_]+/gi, "")
    .replace(/UNSIGNED/gi, "")
    .replace(/ENUM\s*\([^)]+\)/gi, "TEXT");

  clean = clean.replace(
    /FROM\s*\(\s*VALUES\s*([\s\S]*?)\)\s*AS\s+(\w+)\s*\(([^)]+)\)/gi,
    (match, valuesBlock, aliasName, colsList) => {
      const colNames = splitTopLevelCsv(colsList);
      const tupleStrings = [];
      let depth = 0;
      let inStr = false;
      let strChar = "";
      let start = -1;

      for (let i = 0; i < valuesBlock.length; i++) {
        const c = valuesBlock[i];
        if (inStr) {
          if (c === strChar && valuesBlock[i - 1] !== "\\") inStr = false;
        } else {
          if (c === "'" || c === '"') {
            inStr = true;
            strChar = c;
          } else if (c === "(") {
            if (depth === 0) start = i + 1;
            depth++;
          } else if (c === ")") {
            depth--;
            if (depth === 0 && start !== -1) {
              tupleStrings.push(valuesBlock.slice(start, i));
              start = -1;
            }
          }
        }
      }

      if (tupleStrings.length === 0) return match;

      const selectUnions = tupleStrings.map((tuple, idx) => {
        const vals = splitTopLevelCsv(tuple);
        if (idx === 0) {
          return "SELECT " + vals.map((v, cIdx) => `${v} AS ${colNames[cIdx] || `col${cIdx}`}`).join(", ");
        }
        return "SELECT " + vals.join(", ");
      });

      return `FROM (${selectUnions.join(" UNION ALL ")}) AS ${aliasName}`;
    }
  );

  return clean;
}

function runSqlAudit(filesMap) {
  if (!sqlEngine) {
    return {
      total: 0.0,
      logs: ["❌ Motor SQLite ainda não inicializado. Recarregue a página."]
    };
  }

  const db = new sqlEngine.Database();
  db.run("PRAGMA foreign_keys = ON;");

  const scores = { c1: 0.0, c2: 0.0, c3: 0.0, c4: 0.0, c5: 0.0 };
  const logs = [];

  const schemaRaw = filesMap["schema.sql"];
  const seedRaw = filesMap["seed.sql"];
  const queriesRaw = filesMap["queries.sql"];

  const foundNames = Object.keys(filesMap);
  logs.push(`📁 Arquivos identificados: ${foundNames.length > 0 ? foundNames.join(", ") : "Nenhum arquivo .sql"}`);

  if (!schemaRaw) {
    logs.push("❌ [C1 - DDL: 0,0 pt] Arquivo 'schema.sql' não encontrado na raiz.");
    db.close();
    return { total: 0.0, logs };
  }

  let tables = [];
  let tabelaAutorizacao = null;
  let fkCount = 0;

  try {
    db.run(normalizeSQL(schemaRaw));
    const resTables = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';");
    tables = resTables.length > 0 ? resTables[0].values.flat() : [];

    const hasUsuarios = tables.some(t => /user|usuario|prof/i.test(t));
    const hasTurmas = tables.some(t => /turma|classe/i.test(t));
    const hasAlunos = tables.some(t => /aluno|estudante/i.test(t));
    tabelaAutorizacao = tables.find(t => /autoriz|saida/i.test(t));

    const expectedCount = [hasUsuarios, hasTurmas, hasAlunos, Boolean(tabelaAutorizacao)].filter(Boolean).length;

    if (tables.length >= 4 && expectedCount >= 3) {
      scores.c1 = 0.2;
      logs.push(`✅ [C1 - DDL: 0,2 pt] Estrutura normalizada com ${tables.length} tabelas (${tables.join(", ")}).`);
    } else if (tables.length >= 2) {
      scores.c1 = 0.1;
      logs.push(`⚠️ [C1 - DDL: 0,1 pt] Criadas ${tables.length} tabela(s) (${tables.join(", ")}), mas faltam entidades esperadas (usuarios, turmas, alunos, autorizacoes).`);
    } else {
      logs.push(`❌ [C1 - DDL: 0,0 pt] Apenas ${tables.length} tabela criada. Falta normalização.`);
    }
  } catch (err) {
    logs.push(`❌ [C1 - DDL: 0,0 pt] Erro de sintaxe no schema.sql: ${err.message}`);
    db.close();
    return { total: 0.0, logs };
  }

  for (const t of tables) {
    const fkInfo = db.exec(`PRAGMA foreign_key_list(${t});`);
    if (fkInfo.length > 0) {
      fkCount += fkInfo[0].values.length;
    }
  }

  if (fkCount >= 2) {
    scores.c2 = 0.2;
    logs.push(`✅ [C2 - Chaves Estrangeiras: 0,2 pt] ${fkCount} restrições FOREIGN KEY declaradas e ativas.`);
  } else if (fkCount === 1) {
    scores.c2 = 0.1;
    logs.push(`⚠️ [C2 - Chaves Estrangeiras: 0,1 pt] Apenas 1 FOREIGN KEY encontrada. Faltam relacionamentos.`);
  } else {
    logs.push(`❌ [C2 - Chaves Estrangeiras: 0,0 pt] Nenhuma FOREIGN KEY declarada.`);
  }

  if (!tabelaAutorizacao) {
    logs.push(`❌ [C3 - Regras CESF: 0,0 pt] Tabela 'autorizacoes' não identificada.`);
  } else {
    const infoCols = db.exec(`PRAGMA table_info(${tabelaAutorizacao});`);
    const cols = infoCols[0].values.map(r => r[1].toLowerCase());

    const hasDestino = cols.some(c => /destin|local|motivo/.test(c));
    const hasSaida = cols.some(c => /saida|inicio|emissao|data/.test(c));
    const hasRetorno = cols.some(c => /retorn|volta|fim|baixa/.test(c));
    const hasStatus = cols.some(c => /status|situac|estado/.test(c));

    const hits = [hasDestino, hasSaida, hasRetorno, hasStatus].filter(Boolean).length;

    if (hits === 4) {
      scores.c3 = 0.2;
      logs.push(`✅ [C3 - Regras CESF: 0,2 pt] Tabela '${tabelaAutorizacao}' contém destino, saída, retorno e status.`);
    } else if (hits >= 2) {
      scores.c3 = 0.1;
      const missing = [];
      if (!hasDestino) missing.push("destino");
      if (!hasSaida) missing.push("horario_saida");
      if (!hasRetorno) missing.push("horario_retorno");
      if (!hasStatus) missing.push("status");
      logs.push(`⚠️ [C3 - Regras CESF: 0,1 pt] Faltam colunas em '${tabelaAutorizacao}': ${missing.join(", ")}.`);
    } else {
      logs.push(`❌ [C3 - Regras CESF: 0,0 pt] Colunas obrigatórias da ficha ausentes em '${tabelaAutorizacao}'.`);
    }
  }

  if (!seedRaw) {
    logs.push(`❌ [C4 - Seed: 0,0 pt] Arquivo 'seed.sql' não encontrado.`);
  } else {
    try {
      db.run(normalizeSQL(seedRaw));
      let totalRows = 0;
      for (const t of tables) {
        const cnt = db.exec(`SELECT COUNT(*) FROM ${t};`);
        totalRows += cnt[0].values[0][0];
      }

      if (totalRows >= 10) {
        scores.c4 = 0.2;
        logs.push(`✅ [C4 - Seed: 0,2 pt] INSERTs executados sem erros de FK (${totalRows} registros inseridos).`);
      } else if (totalRows > 0) {
        scores.c4 = 0.1;
        logs.push(`⚠️ [C4 - Seed: 0,1 pt] Seed rodou, mas inseriu poucos dados (${totalRows} registros; esperado >= 11).`);
      } else {
        logs.push(`❌ [C4 - Seed: 0,0 pt] Arquivo 'seed.sql' vazio.`);
      }
    } catch (err) {
      logs.push(`❌ [C4 - Seed: 0,0 pt] Erro ao inserir dados (violação de FK ou sintaxe): ${err.message}`);
    }
  }

  if (!queriesRaw) {
    logs.push(`❌ [C5 - Queries: 0,0 pt] Arquivo 'queries.sql' não encontrado.`);
  } else {
    try {
      const hasJoin = /JOIN/i.test(queriesRaw);
      const queryResults = db.exec(normalizeSQL(queriesRaw));

      if (queryResults.length >= 2 && hasJoin) {
        scores.c5 = 0.2;
        logs.push(`✅ [C5 - Queries: 0,2 pt] ${queryResults.length} consultas executadas com JOIN retornando dados.`);
      } else if (queryResults.length >= 1) {
        scores.c5 = 0.1;
        logs.push(`⚠️ [C5 - Queries: 0,1 pt] Executou ${queryResults.length} consulta(s), mas ${!hasJoin ? "não usou JOIN" : "faltou a 2ª consulta"}.`);
      } else {
        scores.c5 = 0.1;
        logs.push(`⚠️ [C5 - Queries: 0,1 pt] Queries rodaram sem erro, mas retornaram 0 linhas.`);
      }
    } catch (err) {
      logs.push(`❌ [C5 - Queries: 0,0 pt] Erro de sintaxe no SELECT: ${err.message}`);
    }
  }

  db.close();
  const total = parseFloat(formatOneDecimal(scores.c1 + scores.c2 + scores.c3 + scores.c4 + scores.c5));
  return { total, logs };
}

window.handleTeamSqlUpload = async function(teamKey, fileList) {
  if (!fileList || fileList.length === 0) return;

  const files = Array.from(fileList);
  const sqlContents = {};

  for (const file of files) {
    if (file.name.toLowerCase().endsWith(".zip")) {
      try {
        const zip = await window.JSZip.loadAsync(file);
        for (const [relPath, entry] of Object.entries(zip.files)) {
          if (entry.dir || relPath.includes("__MACOSX")) continue;
          const baseName = relPath.split("/").pop().toLowerCase();
          if (baseName.endsWith(".sql")) {
            sqlContents[baseName] = await entry.async("string");
          }
        }
      } catch (err) {
        alert("Erro ao descompactar o arquivo ZIP: " + err.message);
        return;
      }
    } else if (file.name.toLowerCase().endsWith(".sql")) {
      sqlContents[file.name.toLowerCase()] = await file.text();
    }
  }

  const auditResult = runSqlAudit(sqlContents);

  const inputE2 = document.getElementById(`e2_${teamKey}`);
  if (inputE2) {
    inputE2.value = auditResult.total;
  }

  if (!globalTeacherEvals[teamKey]) {
    globalTeacherEvals[teamKey] = {
      mockupDetails: { c1: 0, c2: 0, c3: 0, c4: 0, c5: 0 },
      e1: 0, e2: auditResult.total, e3: 0,
      totalTeamScore: auditResult.total,
      evaluatedPhases: { 1: false, 2: false, 3: false }
    };
  }
  globalTeacherEvals[teamKey].phase2Logs = auditResult.logs;

  const diagContainer = document.getElementById(`diag_e2_${teamKey}`);
  if (diagContainer) {
    diagContainer.style.display = "block";
    diagContainer.innerHTML = `
      <div style="font-weight: 700; margin-bottom: 8px; color: var(--accent-color);">
        🔍 Diagnóstico da Correção Automática — Nota Sugerida: <span style="color: var(--primary-color);">${formatOneDecimal(auditResult.total)} / 1,0 pt</span>
      </div>
      <ul class="audit-log-list">
        ${auditResult.logs.map(l => `<li>${l}</li>`).join("")}
      </ul>
    `;
  }

  resetBtnState(teamKey);
};

// ==========================================
// 8. LIMPEZA SELETIVA DA FASE 2 (PRESERVANDO FASE 1 E FASE 3)
// ==========================================
window.resetPhase2Only = async function() {
  const teamKeys = Object.keys(globalTeams);
  if (teamKeys.length === 0) {
    alert("Nenhuma equipe cadastrada.");
    return;
  }

  const confirmReset = confirm(
    "Deseja limpar APENAS as notas e diagnósticos da FASE 2 (Banco de Dados) de todas as equipes?\n\n✅ As notas da FASE 1 (Mockup) e FASE 3 serão mantidas intactas."
  );

  if (!confirmReset) return;

  try {
    for (const teamKey of teamKeys) {
      if (globalTeacherEvals[teamKey]) {
        const current = globalTeacherEvals[teamKey];
        const e1 = parseFloat(current.e1) || 0.0;
        const e3 = parseFloat(current.e3) || 0.0;

        current.e2 = 0.0;
        current.phase2Logs = [];
        current.evaluatedPhases = current.evaluatedPhases || { 1: false, 2: false, 3: false };
        current.evaluatedPhases[2] = false;
        current.totalTeamScore = parseFloat(formatOneDecimal(e1 + e3));

        globalTeacherEvals[teamKey] = current;
        await set(ref(database, `${DB_NODE}/teacherEvals/${teamKey}`), current);
      }
    }

    saveToLocalCache("teacherEvals", globalTeacherEvals);
    alert("Fase 2 limpa com sucesso! As notas da Fase 1 foram preservadas.");
    loadAdminDashboard();
  } catch (err) {
    saveToLocalCache("teacherEvals", globalTeacherEvals);
    alert("Fase 2 limpa no cache local (verifique a conexão com o Firebase).");
    loadAdminDashboard();
  }
};

// ---- ABAS E AVALIAÇÃO DO PROFESSOR COM BOTÃO VERDE / VERMELHO ----
window.switchPhaseTab = function(phaseNum) {
  activePhaseTab = phaseNum;
  
  document.querySelectorAll('.tab-btn').forEach((btn, idx) => {
    if (idx + 1 === phaseNum) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  renderTeacherEvals();
};

function renderTeacherEvals() {
  const container = document.getElementById("teacherEvalContainer");
  container.innerHTML = "";

  const teamKeys = Object.keys(globalTeams);
  if (teamKeys.length === 0) {
    container.innerHTML = "<p style='color:#777;'>Cadastre as equipes primeiro para poder lançar as notas.</p>";
    return;
  }

  if (activePhaseTab === 2) {
    const phase2Toolbar = document.createElement("div");
    phase2Toolbar.style.cssText = "display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:#fff8e7; border:1px solid #f39c12; padding:12px 16px; border-radius:8px; margin-bottom:18px;";
    phase2Toolbar.innerHTML = `
      <span style="font-size:0.88rem; color:#7f6000;">
        <strong>Motor SQL Atualizado:</strong> Compatível com PostgreSQL, MySQL e SQLite.
      </span>
      <button onclick="resetPhase2Only()" class="btn-primary" style="width:auto; background-color:#e67e22; padding:8px 14px; font-size:0.85rem;">
        🧹 Limpar Apenas Fase 2 (Manter Fase 1)
      </button>
    `;
    container.appendChild(phase2Toolbar);
  }

  teamKeys.forEach(teamKey => {
    const team = globalTeams[teamKey];

    const evalData = globalTeacherEvals[teamKey] || {
      mockupDetails: { c1: 0.0, c2: 0.0, c3: 0.0, c4: 0.0, c5: 0.0 },
      e1: 0.0,
      e2: 0.0,
      e3: 0.0,
      totalTeamScore: 0.0,
      evaluatedPhases: { 1: false, 2: false, 3: false }
    };

    const evaluatedPhases = evalData.evaluatedPhases || { 1: false, 2: false, 3: false };
    const isCurrentPhaseEvaluated = !!evaluatedPhases[activePhaseTab];

    const membersListStr = (team.members && team.members.length > 0)
      ? team.members.join(", ")
      : "Nenhum estudante alocado";

    const card = document.createElement("div");
    card.className = "card";
    card.style.padding = "20px";
    card.style.marginBottom = "20px";
    card.style.backgroundColor = "#f8f9fa";
    card.style.borderLeft = "5px solid var(--primary-color)";

    let cardHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
        <h3 style="color: var(--primary-color); margin:0;">${team.name}</h3>
        <span style="font-size:0.85rem; font-weight:bold; color:var(--accent-color); background:#e2e8f0; padding:4px 10px; border-radius:4px;">
          Nota Total Atual: ${formatOneDecimal(evalData.totalTeamScore)} / 5,0 pts
        </span>
      </div>
      <div class="team-members-badge">
        <strong>👨‍💻 Integrantes:</strong> ${membersListStr}
      </div>
    `;

    const btnText = isCurrentPhaseEvaluated ? "✓ Avaliado" : `Avaliar Fase ${activePhaseTab}`;
    const btnClass = isCurrentPhaseEvaluated ? "btn-eval-state evaluated" : "btn-eval-state";

    if (activePhaseTab === 1) {
      const details = evalData.mockupDetails || { c1: 0.0, c2: 0.0, c3: 0.0, c4: 0.0, c5: 0.0 };

      let mockupCriteriaHTML = MOCKUP_CRITERIA.map(c => {
        const currentVal = details[c.id] !== undefined ? details[c.id] : 0.0;
        return `
          <div class="rubric-card">
            <div class="rubric-title">${c.title}</div>
            <div class="rubric-desc">${c.desc}</div>
            <div class="rubric-options">
              <label class="opt-sim">
                <input type="radio" name="m_${teamKey}_${c.id}" value="0.2" ${currentVal === 0.2 ? 'checked' : ''} onchange="recalculatePhase1('${teamKey}')">
                <div class="btn-rubric-opt">SIM (0,2 pt)</div>
              </label>
              <label class="opt-parcial">
                <input type="radio" name="m_${teamKey}_${c.id}" value="0.1" ${currentVal === 0.1 ? 'checked' : ''} onchange="recalculatePhase1('${teamKey}')">
                <div class="btn-rubric-opt">PARCIAL (0,1 pt)</div>
              </label>
              <label class="opt-nao">
                <input type="radio" name="m_${teamKey}_${c.id}" value="0.0" ${currentVal === 0.0 ? 'checked' : ''} onchange="recalculatePhase1('${teamKey}')">
                <div class="btn-rubric-opt">NÃO (0,0 pt)</div>
              </label>
            </div>
          </div>
        `;
      }).join("");

      cardHTML += `
        <h4 style="font-size:0.95rem; margin-bottom:12px; color:var(--accent-color);">
          📐 FASE 1: Avaliação do Mockup (Figma/Canva) — Nota: <span id="lbl_e1_${teamKey}" style="font-weight:bold; color:var(--primary-color);">${formatOneDecimal(evalData.e1)}</span> / 1,0 pt
        </h4>
        ${mockupCriteriaHTML}
        <button id="btn_save_${teamKey}" onclick="saveTeacherEval('${teamKey}')" class="${btnClass}" style="margin-top:10px;">${btnText}</button>
      `;

    } else if (activePhaseTab === 2) {
      const savedLogs = evalData.phase2Logs || [];
      const diagDisplay = savedLogs.length > 0 ? "block" : "none";
      const diagHTML = savedLogs.length > 0 ? `
        <div style="font-weight: 700; margin-bottom: 8px; color: var(--accent-color);">
          🔍 Último Diagnóstico Salvo:
        </div>
        <ul class="audit-log-list">
          ${savedLogs.map(l => `<li>${l}</li>`).join("")}
        </ul>
      ` : "";

      cardHTML += `
        <h4 style="font-size:0.95rem; margin-bottom:12px; color:var(--accent-color);">
          🗄️ FASE 2: Banco de Dados, Seed e Queries SQL (Correção Automática)
        </h4>

        <div class="sql-dropzone"
             onclick="document.getElementById('file_e2_${teamKey}').click()"
             ondragover="event.preventDefault(); this.classList.add('dragover');"
             ondragleave="this.classList.remove('dragover');"
             ondrop="event.preventDefault(); this.classList.remove('dragover'); handleTeamSqlUpload('${teamKey}', event.dataTransfer.files);">
          <strong>📦 Arraste e solte o arquivo .ZIP (ou os 3 arquivos .SQL) desta equipe aqui</strong>
          <div style="font-size: 0.82rem; color: #666; margin-top: 4px;">
            Ou clique para selecionar (schema.sql, seed.sql, queries.sql)
          </div>
          <input type="file" id="file_e2_${teamKey}" multiple accept=".zip,.sql" style="display:none;" onchange="handleTeamSqlUpload('${teamKey}', this.files)">
        </div>

        <div id="diag_e2_${teamKey}" class="audit-diag-box" style="display: ${diagDisplay};">
          ${diagHTML}
        </div>

        <div style="display: flex; align-items: flex-end; gap: 15px; flex-wrap: wrap; margin-top: 15px;">
          <div style="background:#fff; padding:12px 15px; border-radius:6px; border:1px solid #e0e0e0; min-width: 220px;">
            <label style="font-size:0.85rem; font-weight:600; display:block; margin-bottom:5px;">Nota Final da Fase 2 (máx 1,0 pt):</label>
            <input type="number" step="0.1" min="0" max="1.0" id="e2_${teamKey}" value="${evalData.e2}" onchange="resetBtnState('${teamKey}')" style="padding:8px; font-size:1rem;">
          </div>
          <button id="btn_save_${teamKey}" onclick="saveTeacherEval('${teamKey}')" class="${btnClass}">${btnText}</button>
        </div>
      `;

    } else if (activePhaseTab === 3) {
      cardHTML += `
        <h4 style="font-size:0.95rem; margin-bottom:12px; color:var(--accent-color);">
          🚀 FASE 3: Protótipo MVP (Node.js)
        </h4>
        <div style="margin-bottom:15px; background:#fff; padding:15px; border-radius:6px; border:1px solid #e0e0e0; max-width:300px;">
          <label style="font-size:0.85rem; font-weight:600; display:block; margin-bottom:5px;">Nota da Fase 3 (máx 3,0 pts):</label>
          <input type="number" step="0.1" min="0" max="3.0" id="e3_${teamKey}" value="${evalData.e3}" onchange="resetBtnState('${teamKey}')" style="padding:8px; font-size:1rem;">
        </div>
        <button id="btn_save_${teamKey}" onclick="saveTeacherEval('${teamKey}')" class="${btnClass}">${btnText}</button>
      `;
    }

    card.innerHTML = cardHTML;
    container.appendChild(card);
  });
}

window.recalculatePhase1 = function(teamKey) {
  let e1Sum = 0;
  MOCKUP_CRITERIA.forEach(c => {
    const selectedRadio = document.querySelector(`input[name="m_${teamKey}_${c.id}"]:checked`);
    if (selectedRadio) {
      e1Sum += parseFloat(selectedRadio.value);
    }
  });

  document.getElementById(`lbl_e1_${teamKey}`).textContent = formatOneDecimal(e1Sum);
  resetBtnState(teamKey);
};

window.resetBtnState = function(teamKey) {
  const btn = document.getElementById(`btn_save_${teamKey}`);
  if (btn && btn.classList.contains("evaluated")) {
    btn.className = "btn-eval-state";
    btn.textContent = `Avaliar Fase ${activePhaseTab}`;
  }
};

window.saveTeacherEval = async function(teamKey) {
  const currentRecord = globalTeacherEvals[teamKey] || {
    mockupDetails: { c1: 0.0, c2: 0.0, c3: 0.0, c4: 0.0, c5: 0.0 },
    e1: 0.0,
    e2: 0.0,
    e3: 0.0,
    totalTeamScore: 0.0,
    evaluatedPhases: { 1: false, 2: false, 3: false }
  };

  let mockupDetails = currentRecord.mockupDetails || {};
  let e1 = currentRecord.e1;
  let e2 = currentRecord.e2;
  let e3 = currentRecord.e3;
  let evaluatedPhases = currentRecord.evaluatedPhases || { 1: false, 2: false, 3: false };
  let phase2Logs = currentRecord.phase2Logs || [];

  if (activePhaseTab === 1) {
    let e1Sum = 0;
    MOCKUP_CRITERIA.forEach(c => {
      const selectedRadio = document.querySelector(`input[name="m_${teamKey}_${c.id}"]:checked`);
      const val = selectedRadio ? parseFloat(selectedRadio.value) : 0.0;
      mockupDetails[c.id] = val;
      e1Sum += val;
    });
    e1 = parseFloat(formatOneDecimal(e1Sum));
  } else if (activePhaseTab === 2) {
    const inputE2 = document.getElementById(`e2_${teamKey}`);
    if (inputE2) e2 = parseFloat(formatOneDecimal(parseFloat(inputE2.value) || 0));
  } else if (activePhaseTab === 3) {
    const inputE3 = document.getElementById(`e3_${teamKey}`);
    if (inputE3) e3 = parseFloat(formatOneDecimal(parseFloat(inputE3.value) || 0));
  }

  evaluatedPhases[activePhaseTab] = true;
  const totalTeamScore = parseFloat(formatOneDecimal(e1 + e2 + e3));

  const record = {
    mockupDetails: mockupDetails,
    e1: e1,
    e2: e2,
    e3: e3,
    totalTeamScore: totalTeamScore,
    evaluatedPhases: evaluatedPhases,
    phase2Logs: phase2Logs
  };

  globalTeacherEvals[teamKey] = record;
  saveToLocalCache("teacherEvals", globalTeacherEvals);

  const btn = document.getElementById(`btn_save_${teamKey}`);
  if (btn) {
    btn.className = "btn-eval-state evaluated";
    btn.textContent = "✓ Avaliado";
  }

  try {
    await set(ref(database, `${DB_NODE}/teacherEvals/${teamKey}`), record);
    loadAdminDashboard();
  } catch (err) {
    loadAdminDashboard();
  }
};

// ---- RELATÓRIO CONSOLIDADO (COM COLUNA DE RECUPERAÇÃO B2 + BOTÃO DE RESET INDIVIDUAL) ----
function renderConsolidatedReport() {
  ensureRecoveryTableHeader();

  const tbody = document.querySelector("#adminTable tbody");
  tbody.innerHTML = "";

  const peerDeductions = {};

  Object.values(globalPeerEvals).forEach(evalSubmission => {
    const evals = evalSubmission.evaluations || {};
    Object.keys(evals).forEach(peerKey => {
      const deductionVal = evals[peerKey].deduction;
      if (!peerDeductions[peerKey]) {
        peerDeductions[peerKey] = [];
      }
      peerDeductions[peerKey].push(deductionVal);
    });
  });

  studentList.forEach(student => {
    const studentKey = sanitizeKey(student);
    
    let myTeamName = "Sem Equipe";
    let myTeamKey = "";
    Object.keys(globalTeams).forEach(tk => {
      if (globalTeams[tk].members && globalTeams[tk].members.includes(student)) {
        myTeamName = globalTeams[tk].name;
        myTeamKey = tk;
      }
    });

    const tEval = myTeamKey ? (globalTeacherEvals[myTeamKey] || { e1: 0, e2: 0, e3: 0, totalTeamScore: 0 }) : { e1: 0, e2: 0, e3: 0, totalTeamScore: 0 };

    const deductionsArr = peerDeductions[studentKey] || [];
    let avgDeduction = 0;
    if (deductionsArr.length > 0) {
      const sum = deductionsArr.reduce((a, b) => a + b, 0);
      avgDeduction = sum / deductionsArr.length;
    }

    const finalScoreNum = Math.max(0, tEval.totalTeamScore - avgDeduction);

    // Nota da Recuperação do Bloco 2 (se realizada) + botão para resetar tentativa individual
    const recExam = globalRecoveryExams[studentKey];
    let recCellHTML = `<span style="color:#95a5a6;">Liberada</span>`;
    if (recExam && typeof recExam.score === "number") {
      const recColor = recExam.score >= 3.0 ? "#27ae60" : "#c0392b";
      const infTag = recExam.infractions > 0 ? ` <small title="Alertas de foco">(${recExam.infractions}⚠)</small>` : "";
      recCellHTML = `
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <span><strong style="color:${recColor};">${formatOneDecimal(recExam.score)}</strong>${infTag}</span>
          <button type="button" onclick="resetSingleRecoveryExam('${student.replace(/'/g, "\\'")}')" title="Resetar tentativa e liberar prova novamente" style="background:#e67e22; color:#fff; border:none; border-radius:4px; padding:3px 7px; font-size:0.75rem; font-weight:600; cursor:pointer;">
            🔄 Resetar
          </button>
        </div>
      `;
    }

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${student}</strong></td>
      <td>${myTeamName}</td>
      <td>${formatOneDecimal(tEval.e1)}</td>
      <td>${formatOneDecimal(tEval.e2)}</td>
      <td>${formatOneDecimal(tEval.e3)}</td>
      <td><strong>${formatOneDecimal(tEval.totalTeamScore)}</strong></td>
      <td style="color: ${avgDeduction > 0 ? '#c0392b' : '#27ae60'};">-${formatOneDecimal(avgDeduction)}</td>
      <td style="font-weight: bold; font-size: 1.05rem; color: var(--primary-color);">${formatOneDecimal(finalScoreNum)}</td>
      <td>${recCellHTML}</td>
    `;
    tbody.appendChild(tr);
  });
}

// ---- EXPORTAÇÕES (CSV E PDF) ----
function exportToCSV() {
  let csvContent = "\uFEFF";
  csvContent += "Estudante;Equipe;Etapa 1 (Mockup);Etapa 2 (Banco);Etapa 3 (MVP);Nota Equipe;Redutor Pares;Nota Final Individual;Recuperacao Bloco 2 (5.0)\n";

  const rows = document.querySelectorAll("#adminTable tbody tr");
  rows.forEach(r => {
    const cols = r.querySelectorAll("td");
    if (cols.length >= 9) {
      const line = Array.from(cols).map((c, idx) => {
        if (idx === 8) {
          // Extrai apenas a nota ou status sem o texto do botão Resetar
          const rawText = c.innerText.replace("🔄 Resetar", "").trim();
          return `"${rawText}"`;
        }
        return `"${c.innerText.trim()}"`;
      }).join(";");
      csvContent += line + "\n";
    }
  });

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `relatorio_AUTORIZA_CESF_3DS.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function exportToPDF() {
  const element = document.getElementById("reportArea");
  const header = element.querySelector(".report-header");
  header.style.display = "block";

  const opt = {
    margin:       10,
    filename:     'relatorio_desempenho_AUTORIZA_CESF_3DS.pdf',
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { scale: 2 },
    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'landscape' }
  };

  html2pdf().set(opt).from(element).save().then(() => {
    header.style.display = "none";
  });
}

// ---- RESET GERAL ----
async function resetDatabase() {
  const confirmPass = prompt("ATENÇÃO: Isso apagará TODOS os registros de equipes, notas, recuperações e avaliações do Firebase e LocalStorage!\nDigite a senha do admin para confirmar:");
  
  if (confirmPass === "masaju1820") {
    try {
      clearLocalCache();
      await remove(ref(database, DB_NODE));
      alert("Todos os dados do 3DS foram limpos com sucesso do Firebase e do LocalStorage!");
      loadAdminDashboard();
    } catch (err) {
      alert("Erro ao tentar resetar os dados no Firebase, mas o cache local foi limpo.");
      loadAdminDashboard();
    }
  } else if (confirmPass !== null) {
    alert("Senha incorreta!");
  }
}