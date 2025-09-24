const gameArea = document.getElementById("gameArea");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const scoreDisplay = document.getElementById("score");
const livesDisplay = document.getElementById("lives");
const instructionsBtn = document.getElementById("instructionsBtn");
const instructionsDiv = document.getElementById("instructions");
const jumpBtn = document.getElementById("jumpBtn");

const jumpSound = document.getElementById("jumpSound");
const crashSound = document.getElementById("crashSound");
const gameOverSound = document.getElementById("gameOverSound");

let player = { speed: 5, x: 130, y: 0, score: 0, lives: 3, playing: false, jumping: false, jumpHeight: 0 };
let keys = { ArrowLeft: false, ArrowRight: false, a: false, d: false, Space: false };
let obstacles = [];
let lines = [];

// Mostrar instrucciones
instructionsBtn.addEventListener("click", () => {
  instructionsDiv.style.display = instructionsDiv.style.display === "none" ? "block" : "none";
});

// Saltar al hacer click
jumpBtn.addEventListener("click", () => jump());

// Saltar con barra espaciadora
document.addEventListener("keydown", (e) => {
  if (e.code === "Space") jump();
  keys[e.key] = true;
});
document.addEventListener("keyup", (e) => keys[e.key] = false);

function createLines() {
  for (let i = 0; i < 5; i++) {
    let line = document.createElement("div");
    line.classList.add("lane-line");
    line.style.top = (i * 120) + "px";
    gameArea.appendChild(line);
    lines.push(line);
  }
}

function createCar() {
  let car = document.createElement("div");
  car.classList.add("car");

  let wheelLeft = document.createElement("div");
  wheelLeft.classList.add("car-wheel", "left");
  car.appendChild(wheelLeft);

  let wheelRight = document.createElement("div");
  wheelRight.classList.add("car-wheel", "right");
  car.appendChild(wheelRight);

  gameArea.appendChild(car);
  player.el = car;
  player.y = 20;
  car.style.bottom = player.y + "px";
}

function createObstacle() {
  let obs = document.createElement("div");
  obs.classList.add("obstacle");
  obs.style.top = "-100px";
  obs.style.left = Math.floor(Math.random() * 3) * 100 + 40 + "px";
  gameArea.appendChild(obs);
  obstacles.push(obs);
}

function moveLines() {
  lines.forEach(line => {
    let y = parseInt(line.style.top);
    y += player.speed;
    if (y > 500) y = -100;
    line.style.top = y + "px";
  });
}

function moveObstacles() {
  obstacles.forEach((obs, i) => {
    let y = parseInt(obs.style.top);
    y += player.speed;
    obs.style.top = y + "px";

    if (isCollision(player.el, obs)) {
      loseLife();
      obs.remove();
      obstacles.splice(i, 1);
    }

    if (y > 600) {
      obs.remove();
      obstacles.splice(i, 1);
      player.score += 10;
      scoreDisplay.textContent = player.score;

      // 🔥 Aumentar dificultad con el puntaje
      if (player.score % 100 === 0 && player.score > 0) {
        player.speed += 0.5;
      }
    }
  });

  if (Math.random() < 0.02) createObstacle();
}

function isCollision(car, obs) {
  let carRect = car.getBoundingClientRect();
  let obsRect = obs.getBoundingClientRect();
  return !(
    carRect.bottom < obsRect.top ||
    carRect.top > obsRect.bottom ||
    carRect.right < obsRect.left ||
    carRect.left > obsRect.right
  );
}

function moveCar() {
  if (keys.ArrowLeft || keys.a) player.x -= player.speed;
  if (keys.ArrowRight || keys.d) player.x += player.speed;
  if (player.x < 0) player.x = 0;
  if (player.x > 260) player.x = 260;
  player.el.style.left = player.x + "px";

  // Manejar salto
  if (player.jumping) {
    player.y += player.jumpHeight;
    player.jumpHeight -= 1; // gravedad
    if (player.y <= 20) {
      player.y = 20;
      player.jumping = false;
      player.jumpHeight = 0;
    }
    player.el.style.bottom = player.y + "px";
  }
}

function jump() {
  if (!player.jumping && player.playing) {
    player.jumping = true;
    player.jumpHeight = 15;
    jumpSound.play();
  }
}

function updateLives() {
  livesDisplay.innerHTML = "";
  for (let i = 0; i < player.lives; i++) {
    livesDisplay.innerHTML += "❤️";
  }
}

function loseLife() {
  player.lives -= 1;
  updateLives();
  crashSound.play();
  player.el.classList.add("shake");
  setTimeout(() => player.el.classList.remove("shake"), 500);
  if (player.lives <= 0) gameOver();
}

function gameLoop() {
  if (!player.playing) return;
  moveLines();
  moveObstacles();
  moveCar();
  requestAnimationFrame(gameLoop);
}

function startGame() {
  player.playing = true;
  player.score = 0;
  player.lives = 3;
  scoreDisplay.textContent = 0;
  updateLives(); // ❤️❤️❤️
  gameArea.innerHTML = "";
  obstacles = [];
  lines = [];
  createLines();
  createCar();
  gameLoop();
  startBtn.style.display = "none";
  restartBtn.style.display = "none";
}

function gameOver() {
  player.playing = false;
  const msg = document.createElement("div");
  msg.classList.add("game-over");
  msg.textContent = "¡Game Over!";
  gameArea.appendChild(msg);
  gameOverSound.play();
  restartBtn.style.display = "inline-block";
}

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);