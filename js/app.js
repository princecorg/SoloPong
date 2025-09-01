// app.js – SoloPong

  const canvas = document.getElementById("pong");
  const ctx = canvas.getContext("2d");
  const startBtn = document.getElementById("start");
  const scoreEl = document.getElementById("score");
  const leftBtn = document.getElementById("left");
  const rightBtn = document.getElementById("right");

  const WIDTH = canvas.width;
  const HEIGHT = canvas.height;

  // vitesse de la balle
  const BASE_SPEED = 4;
  const SPEED_INCREMENT = 1.25;
  const MAX_MULTIPLIER = 5;
  

  // Raquette (objet)
  const paddle = {
    width: 80,
    height: 12,
    x: WIDTH / 2 - 40,
    y: HEIGHT - 20,
    speed: 7
  };

  // Balle
  let ball;
  const BALL_RADIUS = 8;

  // Score
  let startTime = 0;
  let running = false;
  let timerId;

  // Déplacement au clavier
  const keys = {};
  document.addEventListener("keydown", e => keys[e.key] = true);
  document.addEventListener("keyup", e => keys[e.key] = false);

  // Déplacement tactile
  let moveLeft = false;
  let moveRight = false;
  leftBtn.addEventListener("touchstart", () => moveLeft = true);
  leftBtn.addEventListener("touchend", () => moveLeft = false);
  rightBtn.addEventListener("touchstart", () => moveRight = true);
  rightBtn.addEventListener("touchend", () => moveRight = false);

  function resetBall() {
    ball = {
      x: paddle.x + paddle.width / 2,
      y: paddle.y - (BALL_RADIUS + 3),
      vx: 0,
      vy: 0
    };
  }

  function startGame() {
    paddle.x = WIDTH / 2 - paddle.width / 2;
    resetBall();
    //valeur non nulle pour ball.vx (évite une trajectoire strictement verticale)
    const direction = (Math.random() > 0.5) ? 1 : -1;
    const vx = Math.random() * 2 + 1;
    ball.vx = direction * vx;
    ball.vy = -BASE_SPEED;
    speedMultiplier = 1;
    startTime = Date.now();
    running = true;
    cancelAnimationFrame(timerId); // voir requestAnimationFrame()
    loop();
  }

  function update() {
    // actualisation du déplacement de la raquette
    if ((keys["ArrowLeft"] || moveLeft) && paddle.x > 0) paddle.x -= paddle.speed;
    if ((keys["ArrowRight"] || moveRight) && paddle.x + paddle.width < WIDTH) paddle.x += paddle.speed;

    // actualisation du déplacement de la balle
    ball.x += ball.vx;
    ball.y += ball.vy;

    // Rebonds murs gauche/droite
    if (ball.x - BALL_RADIUS < 0 || ball.x + BALL_RADIUS > WIDTH) {
      ball.vx *= -1;
    }
    // Rebond plafond
    if (ball.y - BALL_RADIUS < 0) {
      ball.vy *= -1;
    }

    // Collision raquette
    if (
      ball.y + BALL_RADIUS >= paddle.y &&
      ball.x >= paddle.x &&
      ball.x <= paddle.x + paddle.width &&
      ball.vy > 0
    ) {
      ball.vy *= -1;
      let impact = (ball.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2);
      ball.vx = 4 * impact;

      // Accélération progressive
      speedMultiplier = Math.min(speedMultiplier * SPEED_INCREMENT, MAX_MULTIPLIER);
      ball.vy = -BASE_SPEED * speedMultiplier;
   
    }

    // Fin de partie
    if (ball.y - BALL_RADIUS > HEIGHT) {
      running = false;
      scoreEl.textContent = "PERDU ! Score final : " + getScore() + " s";
      paddle.x = WIDTH / 2 - paddle.width / 2;
      resetBall();
    }
  }

  // Pour ajouter des bords arrondis à la raquette (paddle)
  function drawRoundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
  }


  function draw() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    // Raquette
    ctx.fillStyle = "white";
    drawRoundedRect(paddle.x, paddle.y, paddle.width, paddle.height, 6);

    // Balle 
    // Récupérez la valeur de la variable CSS
    const rootStyle = getComputedStyle(document.documentElement);
    const variableColor = rootStyle.getPropertyValue('--variable-color');
    ctx.fillStyle = variableColor;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL_RADIUS + 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL_RADIUS - 2, 0, Math.PI * 2);
    ctx.fill();

    // Score (pendant partie)
    if (running) {
      scoreEl.textContent = "Score : " + getScore() + " s";
    }
  }

  function getScore() {
    return Math.floor((Date.now() - startTime) / 1000);
  }

  function loop() {
    if (running) {
      update();
      draw();
      timerId = requestAnimationFrame(loop);
    } else {
      // dessiner l'état final si perdu
      draw();
    }
  }

  startBtn.addEventListener("click", () => {
    startGame();
  });

  // --- affichage initial (raquette + balle visibles avant démarrage) ---
  resetBall();
  draw();

