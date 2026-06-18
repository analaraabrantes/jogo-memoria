const apiUrl = "https://ltb4zmflt3.execute-api.us-east-1.amazonaws.com/prod";

let token = localStorage.getItem("access_token");

const animals = ["🐶", "🐱", "🐼", "🦊", "🐸", "🐵", "🦁", "🐰"];

let cards = [];
let firstCard = null;
let secondCard = null;
let lockBoard = false;

let attempts = 0;
let matches = 0;
let seconds = 0;
let timer = null;

function checkTokenFromUrl() {
  if (window.location.hash.includes("access_token")) {
    const params = new URLSearchParams(window.location.hash.substring(1));
    token = params.get("access_token");
    localStorage.setItem("access_token", token);
    window.location.hash = "";
  }

  const status = document.getElementById("status-login");

  if (status) {
    if (token) {
      status.innerText = "ONLINE";
      status.style.background = "#20d66b";
    } else {
      status.innerText = "SEM LOGIN";
      status.style.background = "#ff9f1c";
    }
  }
}

function voltarInicio() {
  window.location.href = "index.html";
}

function logout() {
  localStorage.removeItem("access_token");
  token = null;
  window.location.href = "index.html";
}

function startGame() {
  const board = document.getElementById("game-board");

  attempts = 0;
  matches = 0;
  seconds = 0;
  firstCard = null;
  secondCard = null;
  lockBoard = false;

  updateStats();

  clearInterval(timer);
  timer = setInterval(() => {
    seconds++;
    updateStats();
  }, 1000);

  cards = [...animals, ...animals].sort(() => Math.random() - 0.5);

  board.innerHTML = "";

  cards.forEach(animal => {
    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <div class="card-inner">
        <div class="card-front">?</div>
        <div class="card-back">${animal}</div>
      </div>
    `;

    card.onclick = () => flipCard(card, animal);
    board.appendChild(card);
  });
}

function flipCard(card, animal) {
  if (lockBoard) return;
  if (card.classList.contains("flipped")) return;
  if (card.classList.contains("matched")) return;

  card.classList.add("flipped");

  if (!firstCard) {
    firstCard = { card, animal };
    return;
  }

  secondCard = { card, animal };
  attempts++;

  if (firstCard.animal === secondCard.animal) {
    firstCard.card.classList.add("matched");
    secondCard.card.classList.add("matched");

    matches++;
    resetTurn();
    updateStats();

    if (matches === animals.length) {
      finishGame();
    }
  } else {
    lockBoard = true;

    setTimeout(() => {
      firstCard.card.classList.remove("flipped");
      secondCard.card.classList.remove("flipped");
      resetTurn();
      updateStats();
    }, 850);
  }
}

function resetTurn() {
  firstCard = null;
  secondCard = null;
  lockBoard = false;
}

function calculateScore() {
  return Math.max(1500 - attempts * 25 - seconds * 4, 10);
}

function updateStats() {
  document.getElementById("attempts").innerText = attempts;
  document.getElementById("time").innerText = formatTime(seconds);
  document.getElementById("score").innerText = calculateScore();
  document.getElementById("pairs").innerText = `${matches} / ${animals.length}`;
}

function formatTime(totalSeconds) {
  const min = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const sec = String(totalSeconds % 60).padStart(2, "0");
  return `${min}:${sec}`;
}

async function finishGame() {
  clearInterval(timer);

  const score = calculateScore();

  alert(`Parabéns! Você terminou o jogo com ${score} pontos.`);

  await saveScore(score);
  await loadRanking();
}

async function saveScore(score) {
  token = localStorage.getItem("access_token");

  if (!token) {
    alert("Faça login para salvar sua pontuação.");
    return;
  }

  const body = {
    player: "Ana Lara",
    score: score,
    attempts: attempts,
    time: seconds
  };

  try {
    const response = await fetch(`${apiUrl}/score`, {
    method: "POST",
    headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer " + localStorage.getItem("access_token")
    },
      body: JSON.stringify(body)
    });

    const data = await response.json();
    console.log("Pontuação salva:", data);

    if (!response.ok) {
      alert("Erro ao salvar pontuação.");
    }
  } catch (error) {
    console.error("Erro ao salvar:", error);
  }
}

async function loadRanking() {
  token = localStorage.getItem("access_token");

  const ranking = document.getElementById("ranking");

  if (!ranking) {
    alert("Ranking não encontrado no HTML.");
    return;
  }

  if (!token) {
    ranking.innerHTML = `
      <tr>
        <td>⚠</td>
        <td>Faça login</td>
        <td>---</td>
        <td>---</td>
      </tr>
    `;
    return;
  }

  try {
    const response = await fetch(`${apiUrl}/ranking`, {
      method: "GET",
    headers: {
    "Authorization": "Bearer " + localStorage.getItem("access_token")
    }
    });

    const data = await response.json();

    console.log("Ranking recebido:", data);

    ranking.innerHTML = "";

    data.forEach((item, index) => {
      let medalha = "";

      if (index === 0) medalha = "🥇";
      else if (index === 1) medalha = "🥈";
      else if (index === 2) medalha = "🥉";

      ranking.innerHTML += `
        <tr>
          <td>${medalha} ${index + 1}</td>
          <td>${item.player}</td>
          <td>${item.score}</td>
          <td>${formatTime(item.time || 0)}</td>
        </tr>
      `;
    });

  } catch (error) {
    console.error("Erro ao carregar ranking:", error);

    ranking.innerHTML = `
      <tr>
        <td>⚠</td>
        <td>Erro na API</td>
        <td>---</td>
        <td>---</td>
      </tr>
    `;
  }
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js");
}

checkTokenFromUrl();
startGame();
loadRanking();