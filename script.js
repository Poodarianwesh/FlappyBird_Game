// Get canvas and context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Bird image (optional)
const birdImg = new Image();
birdImg.src = 'bird.png'; // Put bird.png in same folder OR game will draw a circle

// Pipe image (optional)
const pipeImg = new Image();
pipeImg.src = 'pipe.png'; // Put pipe.png in same folder OR game will draw rectangles
alert("only 3 attempts left, give your best")
alert("press space bar to start the game");

// Bird properties
const bird = {
  x: 80,
  y: canvas.height / 2,
  radius: 15,
  gravity: 0.6,
  velocity: 0,
  lift: -10
};

// Pipe properties
let pipes = [];
const pipeGap = 150;
const pipeWidth = 60;
const pipeSpeed = 2;

// Game state
let frameCount = 0;
let score = 0;
let isGameOver = false;
let attempts = 0;
const maxAttempts = 3;
let animationId = null;

// Create a new pipe pair
function createPipe() {
  const minTop = 50;
  const maxTop = canvas.height - pipeGap - 100;
  const topHeight = Math.random() * (maxTop - minTop) + minTop;

  pipes.push({
    x: canvas.width,
    topHeight: topHeight,
    passed: false
  });
}

// Draw the bird
function drawBird() {
  if (birdImg.complete && birdImg.naturalWidth !== 0) {
    ctx.drawImage(
      birdImg,
      bird.x - bird.radius,
      bird.y - bird.radius,
      bird.radius * 2,
      bird.radius * 2
    );
  } else {
    // fallback: simple circle
    ctx.beginPath();
    ctx.arc(bird.x, bird.y, bird.radius, 0, Math.PI * 2);
    ctx.fillStyle = 'yellow';
    ctx.fill();
    ctx.strokeStyle = 'orange';
    ctx.stroke();
  }
}

// Draw the pipes
function drawPipes() {
  pipes.forEach(pipe => {
    const topHeight = pipe.topHeight;
    const bottomY = topHeight + pipeGap;

    // If pipe image available, use it, else draw rectangles
    if (pipeImg.complete && pipeImg.naturalWidth !== 0) {
      // Top pipe (we'll just draw image clipped by height)
      ctx.drawImage(pipeImg, pipe.x, 0, pipeWidth, topHeight);

      // Bottom pipe
      ctx.drawImage(pipeImg, pipe.x, bottomY, pipeWidth, canvas.height - bottomY);
    } else {
      // Top pipe (rectangle)
      ctx.fillStyle = 'green';
      ctx.fillRect(pipe.x, 0, pipeWidth, topHeight);

      // Bottom pipe (rectangle)
      ctx.fillRect(pipe.x, bottomY, pipeWidth, canvas.height - bottomY);
    }
  });
}

// Draw score and attempts
function drawScore() {
  ctx.font = '24px Arial';
  ctx.fillStyle = '#000';
  ctx.fillText('Score: ' + score, 10, 30);
  ctx.fillText('Attempts: ' + attempts + '/' + maxAttempts, 10, 60);
}

// Draw game over message
function drawGameOverMessage() {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#fff';
  ctx.font = '36px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2 - 20);

  ctx.font = '20px Arial';

  if (attempts < maxAttempts) {
    ctx.fillText('Press SPACE to restart', canvas.width / 2, canvas.height / 2 + 20);
  } else {
    ctx.fillText('No attempts left!', canvas.width / 2, canvas.height / 2 + 20);
  }

  ctx.textAlign = 'left'; // reset
}

// Update game logic
function update() {
  if (isGameOver) return;

  frameCount++;

  // Bird physics
  bird.velocity += bird.gravity;
  bird.y += bird.velocity;

  // Bird hits ground or top
  if (bird.y + bird.radius >= canvas.height) {
    bird.y = canvas.height - bird.radius;
    endGame();
  }

  if (bird.y - bird.radius <= 0) {
    bird.y = bird.radius;
    endGame();
  }

  // Create pipes every 120 frames (approx)
  if (frameCount % 120 === 0) {
    createPipe();
  }

  // Move pipes
  pipes.forEach(pipe => {
    pipe.x -= pipeSpeed;

    // Collision check
    const inPipeX =
      bird.x + bird.radius > pipe.x &&
      bird.x - bird.radius < pipe.x + pipeWidth;

    const hitTop = bird.y - bird.radius < pipe.topHeight;
    const hitBottom = bird.y + bird.radius > pipe.topHeight + pipeGap;

    if (inPipeX && (hitTop || hitBottom)) {
      endGame();
    }

    // Score when bird passes pipe
    if (!pipe.passed && pipe.x + pipeWidth < bird.x) {
      pipe.passed = true;
      score++;
    }
  });

  // Remove pipes that went off-screen
  pipes = pipes.filter(pipe => pipe.x + pipeWidth > 0);
}

// Draw everything
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawPipes();
  drawBird();
  drawScore();

  if (isGameOver) {
    drawGameOverMessage();
  }
}

// Main game loop
function gameLoop() {
  update();
  draw();

  if (!isGameOver) {
    animationId = requestAnimationFrame(gameLoop);
  }
}

// End the game
function endGame() {
  if (isGameOver) return;
  isGameOver = true;
  attempts++;
  if (animationId) {
    cancelAnimationFrame(animationId);
  }
}

// Restart the game
function restartGame() {
  if (attempts >= maxAttempts) return;

  bird.y = canvas.height / 2;
  bird.velocity = 0;
  pipes = [];
  score = 0;
  frameCount = 0;
  isGameOver = false;

  gameLoop();
}

// Keyboard control
document.addEventListener('keydown', function (e) {
  if (e.code === 'Space') {
    e.preventDefault();
    if (!isGameOver) {
      // Flap
      bird.velocity = bird.lift;
    } else {
      // Try restart if attempts left
      restartGame();
    }
  }
});

// Start game on load
gameLoop();
