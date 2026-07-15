const gameContainer = document.getElementById('game-container');
const player = document.getElementById('player');
const scoreElement = document.getElementById('score-value');
const gameOverScreen = document.getElementById('game-over');
const finalScoreElement = document.getElementById('final-score');
const restartBtn = document.getElementById('restart-btn');

let playerX = 50;
let playerY = 250;
let playerSpeed = 5;
let obstacles = [];
let score = 0;
let gameLoopId;
let isGameOver = false;
let frameCount = 0;

const keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false,
    w: false,
    a: false,
    s: false,
    d: false,
    W: false,
    A: false,
    S: false,
    D: false
};

// 키 입력 이벤트 리스너
document.addEventListener('keydown', (e) => {
    if (keys.hasOwnProperty(e.key)) {
        keys[e.key] = true;
    }
});

document.addEventListener('keyup', (e) => {
    if (keys.hasOwnProperty(e.key)) {
        keys[e.key] = false;
    }
});

function initGame() {
    playerX = 50;
    playerY = 220; // 중앙 위치
    score = 0;
    obstacles.forEach(obs => obs.element.remove());
    obstacles = [];
    isGameOver = false;
    frameCount = 0;
    
    player.style.left = playerX + 'px';
    player.style.top = playerY + 'px';
    scoreElement.innerText = score;
    gameOverScreen.classList.add('hidden');
    
    updateGame();
}

function updatePlayer() {
    // 이동 로직
    if (keys.ArrowUp || keys.w || keys.W) playerY -= playerSpeed;
    if (keys.ArrowDown || keys.s || keys.S) playerY += playerSpeed;
    if (keys.ArrowLeft || keys.a || keys.A) playerX -= playerSpeed;
    if (keys.ArrowRight || keys.d || keys.D) playerX += playerSpeed;

    // 화면 경계 충돌 처리
    const containerRect = gameContainer.getBoundingClientRect();
    const playerWidth = 40;
    const playerHeight = 40;

    if (playerX < 0) playerX = 0;
    if (playerY < 0) playerY = 0;
    if (playerX > 800 - playerWidth) playerX = 800 - playerWidth;
    if (playerY > 500 - playerHeight) playerY = 500 - playerHeight;

    player.style.left = playerX + 'px';
    player.style.top = playerY + 'px';
}

function createObstacle() {
    const obstacle = document.createElement('div');
    obstacle.classList.add('obstacle');
    
    const size = 30; // 기본 크기
    const startX = 800; // 오른쪽 끝 보이지 않는 곳에서 생성
    const startY = Math.random() * (500 - size); // 무작위 y 위치
    
    obstacle.style.left = startX + 'px';
    obstacle.style.top = startY + 'px';
    
    gameContainer.appendChild(obstacle);
    
    const speed = 4 + Math.random() * 4 + (score * 0.05); // 점수에 따라 속도 증가
    
    obstacles.push({
        element: obstacle,
        x: startX,
        y: startY,
        width: size,
        height: size,
        speed: speed
    });
}

function updateObstacles() {
    for (let i = 0; i < obstacles.length; i++) {
        const obs = obstacles[i];
        obs.x -= obs.speed;
        obs.element.style.left = obs.x + 'px';

        // 플레이어와 충돌 감지 (조금 더 관대하게 충돌 판정)
        const playerRect = {
            left: playerX + 10,
            right: playerX + 30,
            top: playerY + 10,
            bottom: playerY + 30
        };

        const obsRect = {
            left: obs.x + 5,
            right: obs.x + obs.width - 5,
            top: obs.y + 5,
            bottom: obs.y + obs.height - 5
        };

        if (playerRect.left < obsRect.right &&
            playerRect.right > obsRect.left &&
            playerRect.top < obsRect.bottom &&
            playerRect.bottom > obsRect.top) {
            // 충돌 발생
            endGame();
            return;
        }

        // 화면 밖으로 나간 장애물 제거 및 점수 획득
        if (obs.x + obs.width < 0) {
            obs.element.remove();
            obstacles.splice(i, 1);
            i--;
            score += 10;
            scoreElement.innerText = score;
        }
    }
}

function endGame() {
    isGameOver = true;
    cancelAnimationFrame(gameLoopId);
    finalScoreElement.innerText = score;
    gameOverScreen.classList.remove('hidden');
}

function updateGame() {
    if (isGameOver) return;

    updatePlayer();
    
    // 장애물 생성 간격 조절 (점수가 오를수록 자주 생성됨)
    frameCount++;
    const spawnRate = Math.max(20, 70 - Math.floor(score / 50));
    if (frameCount % spawnRate === 0) {
        createObstacle();
    }
    
    updateObstacles();

    gameLoopId = requestAnimationFrame(updateGame);
}

restartBtn.addEventListener('click', initGame);

// 게임 시작
initGame();
