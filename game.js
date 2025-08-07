const canvas = document.getElementById('pong');
const ctx = canvas.getContext('2d');

// Game settings
const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const PADDLE_WIDTH = 16;
const PADDLE_HEIGHT = 100;
const BALL_SIZE = 16;

// Paddles
const leftPaddle = {
    x: 10,
    y: HEIGHT / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    color: '#1e90ff'
};

const rightPaddle = {
    x: WIDTH - 10 - PADDLE_WIDTH,
    y: HEIGHT / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    color: '#ff6347'
};

// Ball
const ball = {
    x: WIDTH / 2 - BALL_SIZE / 2,
    y: HEIGHT / 2 - BALL_SIZE / 2,
    size: BALL_SIZE,
    speed: 6,
    dx: 6,
    dy: 3,
    color: '#fff'
};

// Scores
let leftScore = 0;
let rightScore = 0;

// Mouse control for left paddle
canvas.addEventListener('mousemove', function(e) {
    const rect = canvas.getBoundingClientRect();
    let mouseY = e.clientY - rect.top;
    // Center paddle on mouse Y
    leftPaddle.y = mouseY - leftPaddle.height / 2;
    // Clamp to edges
    if (leftPaddle.y < 0) leftPaddle.y = 0;
    if (leftPaddle.y + leftPaddle.height > HEIGHT) leftPaddle.y = HEIGHT - leftPaddle.height;
});

// Draw everything
function draw() {
    // Background
    ctx.fillStyle = '#333';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Middle line
    ctx.strokeStyle = '#fff';
    ctx.setLineDash([12, 16]);
    ctx.beginPath();
    ctx.moveTo(WIDTH / 2, 0);
    ctx.lineTo(WIDTH / 2, HEIGHT);
    ctx.stroke();
    ctx.setLineDash([]);

    // Paddles
    ctx.fillStyle = leftPaddle.color;
    ctx.fillRect(leftPaddle.x, leftPaddle.y, leftPaddle.width, leftPaddle.height);

    ctx.fillStyle = rightPaddle.color;
    ctx.fillRect(rightPaddle.x, rightPaddle.y, rightPaddle.width, rightPaddle.height);

    // Ball
    ctx.fillStyle = ball.color;
    ctx.fillRect(ball.x, ball.y, ball.size, ball.size);

    // Scores
    ctx.font = "40px Arial";
    ctx.fillStyle = "#fff";
    ctx.fillText(leftScore, WIDTH / 2 - 80, 50);
    ctx.fillText(rightScore, WIDTH / 2 + 40, 50);
}

// Update ball and paddles
function update() {
    // Ball movement
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Ball collision with top/bottom walls
    if (ball.y <= 0 || ball.y + ball.size >= HEIGHT) {
        ball.dy *= -1;
    }

    // Ball collision with left paddle
    if (
        ball.x <= leftPaddle.x + leftPaddle.width &&
        ball.y + ball.size > leftPaddle.y &&
        ball.y < leftPaddle.y + leftPaddle.height
    ) {
        ball.dx = Math.abs(ball.dx);
        // Add some control based on where it hit the paddle
        let collidePoint = (ball.y + ball.size/2) - (leftPaddle.y + leftPaddle.height/2);
        collidePoint = collidePoint / (leftPaddle.height/2);
        ball.dy = ball.speed * collidePoint;
    }

    // Ball collision with right paddle
    if (
        ball.x + ball.size >= rightPaddle.x &&
        ball.y + ball.size > rightPaddle.y &&
        ball.y < rightPaddle.y + rightPaddle.height
    ) {
        ball.dx = -Math.abs(ball.dx);
        let collidePoint = (ball.y + ball.size/2) - (rightPaddle.y + rightPaddle.height/2);
        collidePoint = collidePoint / (rightPaddle.height/2);
        ball.dy = ball.speed * collidePoint;
    }

    // Ball out of bounds (score)
    if (ball.x < 0) {
        rightScore++;
        resetBall();
    } else if (ball.x + ball.size > WIDTH) {
        leftScore++;
        resetBall();
    }

    // AI for right paddle: follow ball's y but with a delay/smoothing
    let paddleCenter = rightPaddle.y + rightPaddle.height / 2;
    if (paddleCenter < ball.y + ball.size / 2 - 12) {
        rightPaddle.y += 5;
    } else if (paddleCenter > ball.y + ball.size / 2 + 12) {
        rightPaddle.y -= 5;
    }
    // Clamp to edges
    if (rightPaddle.y < 0) rightPaddle.y = 0;
    if (rightPaddle.y + rightPaddle.height > HEIGHT) rightPaddle.y = HEIGHT - rightPaddle.height;
}

// Reset ball to center after a score
function resetBall() {
    ball.x = WIDTH / 2 - BALL_SIZE / 2;
    ball.y = HEIGHT / 2 - BALL_SIZE / 2;
    ball.dx = (Math.random() > 0.5 ? 1 : -1) * ball.speed;
    ball.dy = (Math.random() - 0.5) * ball.speed;
}

// Game loop
function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
}

loop();