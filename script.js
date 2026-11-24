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

// Caches Globais de Memória
let globalTeams = {};
let globalTeacherEvals = {};
let globalPeerEvals = {};
let activePhaseTab = 1;
let sqlEngine = null;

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
// 5. LÓGICA DO ALUNO (AVALIAÇÃO DE PARES)
// ==========================================
async function initStudentPage() {
  const select = document.getElementById("studentSelect");
  
  studentList.forEach(student => {
    const opt = document.createElement("option");
    opt.value = student;
    opt.textContent = student;
    select.appendChild(opt);
  });

  document.getElementById("btnAdminAccess").addEventListener("click", () => {
    const pass = prompt("Digite a senha do Administrador:");
    if (pass === "masaju1820") {
      window.location.href = "admin.html";
    } else if (pass !== null) {
      alert("Senha incorreta!");
    }
  });

  document.getElementById("btnStartPeerEval").addEventListener("click", startPeerEval);
  document.getElementById("peerEvalForm").addEventListener("submit", submitPeerEval);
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

  loadAdminDashboard();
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

      saveToLocalCache("teams", globalTeams);
      saveToLocalCache("teacherEvals", globalTeacherEvals);
      saveToLocalCache("peerEvals", globalPeerEvals);
    } else {
      globalTeams = getFromLocalCache("teams") || {};
      globalTeacherEvals = getFromLocalCache("teacherEvals") || {};
      globalPeerEvals = getFromLocalCache("peerEvals") || {};
    }

    renderTeamsConfig();
    renderTeacherEvals();
    renderConsolidatedReport();
  } catch (err) {
    globalTeams = getFromLocalCache("teams") || {};
    globalTeacherEvals = getFromLocalCache("teacherEvals") || {};
    globalPeerEvals = getFromLocalCache("peerEvals") || {};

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
    // Remove comentários de linha e de bloco
    .replace(/--.*$/gm, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    // Remove comandos de banco/esquema não suportados em memória
    .replace(/CREATE\s+DATABASE[\s\S]*?;/gi, "")
    .replace(/USE\s+[\w`"]+;/gi, "")
    .replace(/SET\s+[\w_]+\s*=[\s\S]*?;/gi, "")
    // Normaliza tipos auto-incrementais (MySQL e PostgreSQL)
    .replace(/INT\s+PRIMARY\s+KEY\s+AUTO_INCREMENT/gi, "INTEGER PRIMARY KEY AUTOINCREMENT")
    .replace(/INTEGER\s+PRIMARY\s+KEY\s+AUTO_INCREMENT/gi, "INTEGER PRIMARY KEY AUTOINCREMENT")
    .replace(/AUTO_INCREMENT/gi, "AUTOINCREMENT")
    .replace(/BIGSERIAL\s+PRIMARY\s+KEY/gi, "INTEGER PRIMARY KEY AUTOINCREMENT")
    .replace(/SERIAL\s+PRIMARY\s+KEY/gi, "INTEGER PRIMARY KEY AUTOINCREMENT")
    // Normaliza tipos de data/hora e funções do PostgreSQL
    .replace(/TIMESTAMPTZ\s*(\(\d+\))?/gi, "TIMESTAMP")
    .replace(/TIMESTAMP\s*\(\d+\)/gi, "TIMESTAMP")
    .replace(/NOW\s*\(\s*\)/gi, "CURRENT_TIMESTAMP")
    .replace(/([+-])\s*INTERVAL\s*'[^']+'/gi, "")
    // Normaliza operadores e casts específicos do PostgreSQL
    .replace(/::\s*\w+(\s*\([^)]+\))?/gi, "")
    .replace(/\bILIKE\b/gi, "LIKE")
    .replace(/ON\s+CONFLICT\s*\([^)]+\)\s*DO\s+NOTHING/gi, "")
    // Normaliza opções de tabela do MySQL
    .replace(/ENGINE\s*=\s*\w+/gi, "")
    .replace(/DEFAULT\s+CHARSET\s*=\s*\w+/gi, "")
    .replace(/COLLATE\s*=?\s*[\w_]+/gi, "")
    .replace(/UNSIGNED/gi, "")
    .replace(/ENUM\s*\([^)]+\)/gi, "TEXT");

  // Converte sintaxe PostgreSQL: FROM (VALUES (...), (...)) AS alias(col1, col2, ...)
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

  // Critério 1: DDL / Modelagem (schema.sql)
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

  // Critério 2: Chaves Estrangeiras (Foreign Keys)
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

  // Critério 3: Regras de Negócio AUTORIZA_CESF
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

  // Critério 4: Povoamento (seed.sql)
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

  // Critério 5: Consultas (queries.sql)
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

  // Barra de ação exclusiva da Aba Fase 2 para limpar apenas a Fase 2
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

// ---- RELATÓRIO CONSOLIDADO ----
function renderConsolidatedReport() {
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
    `;
    tbody.appendChild(tr);
  });
}

// ---- EXPORTAÇÕES (CSV E PDF) ----
function exportToCSV() {
  let csvContent = "\uFEFF";
  csvContent += "Estudante;Equipe;Etapa 1 (Mockup);Etapa 2 (Banco);Etapa 3 (MVP);Nota Equipe;Redutor Pares;Nota Final Individual\n";

  const rows = document.querySelectorAll("#adminTable tbody tr");
  rows.forEach(r => {
    const cols = r.querySelectorAll("td");
    if (cols.length >= 8) {
      const line = Array.from(cols).map(c => `"${c.innerText.trim()}"`).join(";");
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
  const confirmPass = prompt("ATENÇÃO: Isso apagará TODOS os registros de equipes, notas e avaliações do Firebase e LocalStorage!\nDigite a senha do admin para confirmar:");
  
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