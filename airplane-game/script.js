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
let projectiles = [];
let isShooting = false;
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

// 마우스 클릭 이벤트 리스너 (사격)
gameContainer.addEventListener('mousedown', () => isShooting = true);
gameContainer.addEventListener('mouseup', () => isShooting = false);
gameContainer.addEventListener('mouseleave', () => isShooting = false);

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
    playerX = 384; // 중앙 (800/2 - 16)
    playerY = 400; // 아래쪽
    score = 0;
    obstacles.forEach(obs => obs.element.remove());
    obstacles = [];
    projectiles.forEach(p => p.element.remove());
    projectiles = [];
    isShooting = false;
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
    const playerWidth = 32;
    const playerHeight = 32;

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
    const startX = Math.random() * (800 - size); // 무작위 x 위치
    const startY = -size; // 위쪽 끝 보이지 않는 곳에서 생성
    
    obstacle.style.left = startX + 'px';
    obstacle.style.top = startY + 'px';
    
    // 체력 설정 (점수가 지날수록 증가)
    const hp = 1 + Math.floor(score / 150);
    obstacle.innerText = hp;
    
    gameContainer.appendChild(obstacle);
    
    const speed = 2 + Math.random() * 3 + (score * 0.02); // 점수에 따라 속도 증가
    
    obstacles.push({
        element: obstacle,
        x: startX,
        y: startY,
        width: size,
        height: size,
        speed: speed,
        hp: hp
    });
}

function createProjectile(x, y) {
    const proj = document.createElement('div');
    proj.classList.add('projectile');
    proj.style.left = x + 'px';
    proj.style.top = y + 'px';
    gameContainer.appendChild(proj);
    projectiles.push({
        element: proj,
        x: x,
        y: y,
        width: 4,
        height: 10,
        speed: 12
    });
}

function updateProjectiles() {
    for (let i = 0; i < projectiles.length; i++) {
        const p = projectiles[i];
        p.y -= p.speed;
        p.element.style.top = p.y + 'px';

        let hit = false;
        // 장애물과 충돌 감지
        for (let j = 0; j < obstacles.length; j++) {
            const obs = obstacles[j];
            if (p.x < obs.x + obs.width &&
                p.x + p.width > obs.x &&
                p.y < obs.y + obs.height &&
                p.y + p.height > obs.y) {
                
                // 충돌
                hit = true;
                obs.hp--;
                obs.element.innerText = obs.hp;
                
                if (obs.hp <= 0) {
                    obs.element.remove();
                    obstacles.splice(j, 1);
                    score += 10; // 파괴 시 점수
                    scoreElement.innerText = score;
                }
                break; // 투사체 하나당 하나의 장애물만 타격
            }
        }

        if (hit || p.y < 0) {
            p.element.remove();
            projectiles.splice(i, 1);
            i--;
        }
    }
}

function updateObstacles() {
    for (let i = 0; i < obstacles.length; i++) {
        const obs = obstacles[i];
        obs.y += obs.speed; // 아래로 이동
        obs.element.style.top = obs.y + 'px';

        // 플레이어와 충돌 감지 (조금 더 관대하게 충돌 판정)
        const playerRect = {
            left: playerX + 5,
            right: playerX + 27,
            top: playerY + 5,
            bottom: playerY + 27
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

        // 화면 밖으로 나간 장애물 제거 및 점수 획득 (아래쪽)
        if (obs.y > 500) {
            obs.element.remove();
            obstacles.splice(i, 1);
            i--;
            score += 5; // 회피 시 점수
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
    
    if (isShooting && frameCount % 6 === 0) {
        // 날개 양쪽에서 발사
        createProjectile(playerX + 2, playerY + 16);
        createProjectile(playerX + 26, playerY + 16);
    }
    
    updateProjectiles();
    
    // 장애물 생성 간격 조절 (점수가 오를수록 자주 생성됨, 장애물 양 증가)
    frameCount++;
    const spawnRate = Math.max(8, 30 - Math.floor(score / 50));
    if (frameCount % spawnRate === 0) {
        createObstacle();
    }
    
    updateObstacles();

    gameLoopId = requestAnimationFrame(updateGame);
}

restartBtn.addEventListener('click', initGame);

// 게임 시작
initGame();
