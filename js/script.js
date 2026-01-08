import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, query, orderBy, limit, where, updateDoc, doc } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js";
import { questions } from "./questions.js";
import { gerarCertificado } from "./certificate.js";

// --- CONFIGURAÇÃO FIREBASE ---
const firebaseConfig = {
  apiKey: "AIzaSyCg9sh5Zyr8biWRtVEV3O3hOhUpVaeC6tk",
  authDomain: "cyberquiz-923b0.firebaseapp.com",
  projectId: "cyberquiz-923b0",
  storageBucket: "cyberquiz-923b0.firebasestorage.app",
  messagingSenderId: "293754770068",
  appId: "1:293754770068:web:630bda2e613ab7daf5da81"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ESTADO DO JOGO
let gameQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let hp = 100;
let playerNick = "";
let stats = {}; // Para o relatório de diagnóstico

const screens = {
  intro: document.getElementById('screen-intro'),
  quiz: document.getElementById('screen-quiz'),
  feedback: document.getElementById('screen-feedback'),
  result: document.getElementById('screen-result')
};

// Algoritmo de Embaralhar (Fisher-Yates)
function shuffleArray(array) {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

// --- INICIAR JOGO (Lógica de 15 Perguntas Balanceadas) ---
window.startGame = () => {
  const input = document.getElementById('playerNick');
  if (input.value.trim() === "") {
    alert("IDENTIFICAÇÃO NECESSÁRIA, AGENTE!");
    return;
  }
  playerNick = input.value.toUpperCase().trim();

  // 1. Separa o banco por nível
  const faceis = questions.filter(q => q.nivel === 'facil');
  const medias = questions.filter(q => q.nivel === 'medio');
  const dificeis = questions.filter(q => q.nivel === 'dificil');

  // 2. Seleciona 5 de cada nível aleatoriamente
  const selFaceis = shuffleArray(faceis).slice(0, 5);
  const selMedias = shuffleArray(medias).slice(0, 5);
  const selDificeis = shuffleArray(dificeis).slice(0, 5);

  // 3. Junta tudo e embaralha de novo para misturar a ordem
  const poolFinal = [
    ...selFaceis,
    ...selMedias,
    ...selDificeis
  ];

  gameQuestions = shuffleArray(poolFinal);

  // Reset Stats
  currentQuestionIndex = 0;
  score = 0;
  hp = 100;
  stats = {};

  updateStatsUI();
  screens.intro.classList.add('hidden');
  screens.quiz.classList.remove('hidden');

  renderQuestion();
};

window.restartGame = () => {
  screens.result.classList.add('hidden');
  screens.intro.classList.remove('hidden');
};

window.nextQuestion = () => {
  screens.feedback.classList.add('hidden');

  if (hp <= 0) {
    endGame(false);
    return;
  }

  currentQuestionIndex++;

  if (currentQuestionIndex < gameQuestions.length) {
    renderQuestion();
  } else {
    endGame(true);
  }
};

function renderQuestion() {
  const q = gameQuestions[currentQuestionIndex];

  // Inicializa estatística da categoria
  if (!stats[q.categoria]) {
    stats[q.categoria] = { total: 0, acertos: 0 };
  }
  stats[q.categoria].total++;

  // HUD
  document.getElementById('question-count').innerHTML = `0${currentQuestionIndex + 1}<span class="text-gray-600 text-sm">/${gameQuestions.length}</span>`;

  // Cores por Nível
  let corNivel = "text-green-300 border-green-500/30 bg-green-900/30";
  if (q.nivel === 'medio') corNivel = "text-yellow-300 border-yellow-500/30 bg-yellow-900/30";
  if (q.nivel === 'dificil') corNivel = "text-red-300 border-red-500/30 bg-red-900/30";

  const tag = document.getElementById('q-tag');
  tag.className = `absolute top-4 left-4 text-[10px] px-2 py-1 rounded uppercase ${corNivel}`;
  tag.innerText = `${q.categoria} // ${q.nivel.toUpperCase()}`;

  document.getElementById('q-text').innerText = q.pergunta;

  const container = document.getElementById('options-container');
  container.innerHTML = "";

  // Opções
  q.opcoes.forEach((opt, index) => {
    const btn = document.createElement('button');
    btn.className = "w-full text-left p-4 bg-black/50 border border-green-900/50 hover:bg-green-900/30 hover:border-green-500 text-gray-300 hover:text-white transition-all rounded font-mono text-sm group";
    btn.innerHTML = `<span class="text-green-600 mr-2 group-hover:text-green-400">>&nbsp;</span> ${opt}`;
    btn.onclick = () => checkAnswer(index);
    container.appendChild(btn);
  });
}

function checkAnswer(selectedIndex) {
  const q = gameQuestions[currentQuestionIndex];
  const isCorrect = selectedIndex === q.correta;

  const feedbackBox = document.getElementById('feedback-box');
  const title = document.getElementById('feedback-title');
  const icon = document.getElementById('feedback-icon');

  if (isCorrect) {
    stats[q.categoria].acertos++; // Contabiliza acerto

    // Pontuação por Dificuldade
    let basePoints = 100;
    if (q.nivel === 'medio') basePoints = 150;
    if (q.nivel === 'dificil') basePoints = 200;

    score += basePoints + (hp * 0.2); // Bônus de vida

    title.innerText = "ACESSO PERMITIDO";
    title.className = "text-2xl font-bold mb-2 text-green-400";
    feedbackBox.className = "max-w-md w-full p-6 border-2 border-green-500 bg-black/95 rounded-lg text-center shadow-[0_0_30px_rgba(74,222,128,0.2)]";
    icon.className = "ph ph-check-circle text-5xl mb-4 block text-green-500";
  } else {
    hp -= 34; // Dano (3 erros = game over)
    title.innerText = "FALHA DE SEGURANÇA";
    title.className = "text-2xl font-bold mb-2 text-red-500";
    feedbackBox.className = "max-w-md w-full p-6 border-2 border-red-500 bg-black/95 rounded-lg text-center shadow-[0_0_30px_rgba(239,68,68,0.2)]";
    icon.className = "ph ph-warning-octagon text-5xl mb-4 block text-red-500";
  }

  updateStatsUI();
  document.getElementById('feedback-desc').innerText = q.explicacao;
  screens.feedback.classList.remove('hidden');
}

function updateStatsUI() {
  const hpBar = document.getElementById('hp-bar');
  hpBar.style.width = `${Math.max(0, hp)}%`;

  if (hp > 60) hpBar.className = "h-full bg-green-500 transition-all duration-500";
  else if (hp > 30) hpBar.className = "h-full bg-yellow-500 transition-all duration-500";
  else hpBar.className = "h-full bg-red-600 transition-all duration-500 animate-pulse";
}

// --- GERAR RELATÓRIO VISUAL ---
function gerarRelatorioFinal() {
  const reportContainer = document.getElementById('performance-report');
  reportContainer.innerHTML = "";

  for (const [categoria, dados] of Object.entries(stats)) {
    const porcentagem = Math.round((dados.acertos / dados.total) * 100);

    let corBarra = "bg-red-500";
    let textoMsg = "Estude mais!";
    let corTexto = "text-red-400";

    if (porcentagem === 100) {
      corBarra = "bg-green-500";
      textoMsg = "Excelente!";
      corTexto = "text-green-400";
    } else if (porcentagem >= 50) {
      corBarra = "bg-yellow-500";
      textoMsg = "Atenção.";
      corTexto = "text-yellow-400";
    }

    const row = `
      <div class="mb-2">
        <div class="flex justify-between mb-1">
          <span class="text-gray-300 font-mono">${categoria}</span>
          <span class="${corTexto} font-bold text-xs">${porcentagem}% - ${textoMsg}</span>
        </div>
        <div class="w-full bg-gray-800 rounded-full h-2">
          <div class="${corBarra} h-2 rounded-full" style="width: ${porcentagem}%"></div>
        </div>
      </div>
    `;
    reportContainer.innerHTML += row;
  }
}

async function endGame(victory) {
  screens.quiz.classList.add('hidden');
  screens.result.classList.remove('hidden');

  const title = document.getElementById('final-title');
  const scoreDisplay = document.getElementById('final-score');

  gerarRelatorioFinal(); // Gera o diagnóstico

  if (victory) {
    title.innerText = "SISTEMA PROTEGIDO";
    title.classList.remove('text-red-500');
    title.classList.add('text-green-400');
    scoreDisplay.classList.remove('text-red-500');
    scoreDisplay.classList.add('text-white');
  } else {
    title.innerText = "SYSTEM FAILURE";
    title.classList.remove('text-green-400');
    title.classList.add('text-red-500');
    scoreDisplay.classList.remove('text-white');
    scoreDisplay.classList.add('text-red-500');
  }

  scoreDisplay.innerText = Math.floor(score);

  if (score > 0) await salvarRanking();
  carregarRanking();
}

// --- RANKING INTELIGENTE (Sem duplicatas) ---
async function salvarRanking() {
  try {
    const rankingRef = collection(db, "ranking");
    // Verifica se usuário já existe
    const q = query(rankingRef, where("nick", "==", playerNick));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      // Cria novo se não existir
      await addDoc(rankingRef, {
        nick: playerNick,
        score: Math.floor(score),
        data: new Date()
      });
    } else {
      // Atualiza SE o score for maior
      const docRef = querySnapshot.docs[0];
      const oldScore = docRef.data().score;

      if (Math.floor(score) > oldScore) {
        await updateDoc(doc(db, "ranking", docRef.id), {
          score: Math.floor(score),
          data: new Date()
        });
      }
    }
  } catch (e) { console.error("Erro ao salvar:", e); }
}

async function carregarRanking() {
  const lista = document.getElementById('leaderboard-list');
  lista.innerHTML = "<li class='text-center animate-pulse'>Acessando Database...</li>";

  try {
    // Busca Top 5
    const q = query(collection(db, "ranking"), orderBy("score", "desc"), limit(5));
    const querySnapshot = await getDocs(q);

    lista.innerHTML = "";
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      const li = document.createElement('li');
      li.className = "flex justify-between border-b border-gray-800 pb-1 mb-1";
      li.innerHTML = `<span class="text-green-300 font-bold">${sanitizar(data.nick)}</span> <span class="text-white">${data.score}</span>`;
      lista.appendChild(li);
    });
  } catch (e) {
    lista.innerHTML = "<li class='text-red-500'>Erro de conexão.</li>";
  }
}

window.downloadCertificate = () => {
  if (!playerNick || score === 0) {
    alert("Complete o treinamento primeiro!");
    return;
  }
  gerarCertificado(playerNick, Math.floor(score));
};

// Função de Segurança para evitar XSS (Injection)
function sanitizar(texto) {
  if (!texto) return "";
  return texto.toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}