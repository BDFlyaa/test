// 游戏常量
const GRID_SIZE = 20; // 网格大小
const INITIAL_SPEED = 150; // 初始速度（毫秒）
const MIN_SPEED = 80; // 最小速度（毫秒）
const SPEED_INCREASE = 2; // 每次加速减少的毫秒数

// 游戏状态
let canvas, ctx;
let snake = [];
let food = {};
let direction = 'right';
let nextDirection = 'right';
let score = 0;
let highScore = 0;
let gameInterval;
let gameSpeed = INITIAL_SPEED;
let isGameRunning = false;
let isGamePaused = false;

// 初始化游戏
function initGame() {
    // 获取画布和上下文
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    
    // 设置画布尺寸
    canvas.width = GRID_SIZE * 20;
    canvas.height = GRID_SIZE * 20;
    
    // 初始化蛇的位置
    resetGame();
    
    // 加载最高分
    loadHighScore();
    
    // 添加事件监听
    document.addEventListener('keydown', handleKeyPress);
    document.getElementById('startBtn').addEventListener('click', startGame);
    document.getElementById('pauseBtn').addEventListener('click', togglePause);
    document.getElementById('resetBtn').addEventListener('click', resetGame);
    
    // 移动端控制
    document.querySelectorAll('.direction-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const newDirection = btn.getAttribute('data-direction');
            changeDirection(newDirection);
        });
    });
    
    // 触摸滑动控制
    let touchStartX = 0;
    let touchStartY = 0;
    
    canvas.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    });
    
    canvas.addEventListener('touchend', (e) => {
        if (!isGameRunning || isGamePaused) return;
        
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;
        
        const diffX = touchEndX - touchStartX;
        const diffY = touchEndY - touchStartY;
        
        // 判断滑动方向
        if (Math.abs(diffX) > Math.abs(diffY)) {
            // 水平滑动
            if (diffX > 0 && direction !== 'left') {
                changeDirection('right');
            } else if (diffX < 0 && direction !== 'right') {
                changeDirection('left');
            }
        } else {
            // 垂直滑动
            if (diffY > 0 && direction !== 'up') {
                changeDirection('down');
            } else if (diffY < 0 && direction !== 'down') {
                changeDirection('up');
            }
        }
    });
    
    // 绘制初始游戏状态
    draw();
}

// 重置游戏
function resetGame() {
    // 重置蛇的位置和方向
    snake = [
        {x: 5, y: 10},
        {x: 4, y: 10},
        {x: 3, y: 10}
    ];
    direction = 'right';
    nextDirection = 'right';
    
    // 重置分数和速度
    score = 0;
    gameSpeed = INITIAL_SPEED;
    
    // 生成食物
    generateFood();
    
    // 停止游戏循环
    clearInterval(gameInterval);
    
    // 更新游戏状态
    isGameRunning = false;
    isGamePaused = false;
    
    // 更新UI
    updateScore();
    document.getElementById('pauseBtn').textContent = '暂停';
    
    // 重绘游戏
    draw();
}

// 开始游戏
function startGame() {
    if (isGameRunning) return;
    
    isGameRunning = true;
    isGamePaused = false;
    
    // 开始游戏循环
    gameInterval = setInterval(gameLoop, gameSpeed);
}

// 切换暂停状态
function togglePause() {
    if (!isGameRunning) return;
    
    isGamePaused = !isGamePaused;
    
    if (isGamePaused) {
        clearInterval(gameInterval);
        document.getElementById('pauseBtn').textContent = '继续';
        drawPauseScreen();
    } else {
        gameInterval = setInterval(gameLoop, gameSpeed);
        document.getElementById('pauseBtn').textContent = '暂停';
    }
}

// 游戏主循环
function gameLoop() {
    if (isGamePaused) return;
    
    // 更新方向
    direction = nextDirection;
    
    // 移动蛇
    moveSnake();
    
    // 检测碰撞
    if (checkCollision()) {
        gameOver();
        return;
    }
    
    // 检测食物
    if (snake[0].x === food.x && snake[0].y === food.y) {
        // 吃到食物，增加分数和蛇的长度
        score += 10;
        updateScore();
        generateFood();
        
        // 加速游戏
        if (gameSpeed > MIN_SPEED) {
            gameSpeed -= SPEED_INCREASE;
            clearInterval(gameInterval);
            gameInterval = setInterval(gameLoop, gameSpeed);
        }
    } else {
        // 没吃到食物，移除尾部
        snake.pop();
    }
    
    // 绘制游戏
    draw();
}

// 移动蛇
function moveSnake() {
    const head = {x: snake[0].x, y: snake[0].y};
    
    // 根据方向移动头部
    switch (direction) {
        case 'up':
            head.y--;
            break;
        case 'down':
            head.y++;
            break;
        case 'left':
            head.x--;
            break;
        case 'right':
            head.x++;
            break;
    }
    
    // 添加新的头部
    snake.unshift(head);
}

// 检测碰撞
function checkCollision() {
    const head = snake[0];
    
    // 检测墙壁碰撞
    if (head.x < 0 || head.x >= canvas.width / GRID_SIZE || 
        head.y < 0 || head.y >= canvas.height / GRID_SIZE) {
        return true;
    }
    
    // 检测自身碰撞
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            return true;
        }
    }
    
    return false;
}

// 生成食物
function generateFood() {
    let newFood;
    let onSnake;
    
    // 确保食物不会出现在蛇身上
    do {
        onSnake = false;
        newFood = {
            x: Math.floor(Math.random() * (canvas.width / GRID_SIZE)),
            y: Math.floor(Math.random() * (canvas.height / GRID_SIZE))
        };
        
        // 检查食物是否在蛇身上
        for (let i = 0; i < snake.length; i++) {
            if (snake[i].x === newFood.x && snake[i].y === newFood.y) {
                onSnake = true;
                break;
            }
        }
    } while (onSnake);
    
    food = newFood;
}

// 游戏结束
function gameOver() {
    isGameRunning = false;
    clearInterval(gameInterval);
    
    // 检查并更新最高分
    if (score > highScore) {
        highScore = score;
        saveHighScore();
    }
    
    // 绘制游戏结束画面
    drawGameOverScreen();
}

// 处理键盘按键
function handleKeyPress(e) {
    if (!isGameRunning && !isGamePaused) {
        if (e.code === 'Space') {
            startGame();
            return;
        }
    }
    
    // 方向控制
    switch (e.code) {
        case 'ArrowUp':
            if (direction !== 'down') {
                changeDirection('up');
            }
            break;
        case 'ArrowDown':
            if (direction !== 'up') {
                changeDirection('down');
            }
            break;
        case 'ArrowLeft':
            if (direction !== 'right') {
                changeDirection('left');
            }
            break;
        case 'ArrowRight':
            if (direction !== 'left') {
                changeDirection('right');
            }
            break;
        case 'Space':
            if (isGameRunning) {
                togglePause();
            }
            break;
    }
}

// 改变方向
function changeDirection(newDirection) {
    // 确保不能直接反向移动
    if ((direction === 'up' && newDirection === 'down') ||
        (direction === 'down' && newDirection === 'up') ||
        (direction === 'left' && newDirection === 'right') ||
        (direction === 'right' && newDirection === 'left')) {
        return;
    }
    
    nextDirection = newDirection;
}

// 绘制游戏
function draw() {
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 绘制蛇
    drawSnake();
    
    // 绘制食物
    drawFood();
    
    // 如果游戏暂停，绘制暂停画面
    if (isGamePaused) {
        drawPauseScreen();
    }
}

// 绘制蛇
function drawSnake() {
    // 绘制蛇头
    ctx.fillStyle = '#4CAF50';
    ctx.fillRect(snake[0].x * GRID_SIZE, snake[0].y * GRID_SIZE, GRID_SIZE, GRID_SIZE);
    ctx.strokeStyle = '#333';
    ctx.strokeRect(snake[0].x * GRID_SIZE, snake[0].y * GRID_SIZE, GRID_SIZE, GRID_SIZE);
    
    // 绘制眼睛
    ctx.fillStyle = 'white';
    const eyeSize = GRID_SIZE / 5;
    const eyeOffset = GRID_SIZE / 3;
    
    // 根据方向调整眼睛位置
    if (direction === 'right') {
        ctx.beginPath();
        ctx.arc(snake[0].x * GRID_SIZE + GRID_SIZE - eyeOffset, snake[0].y * GRID_SIZE + eyeOffset, eyeSize, 0, Math.PI * 2);
        ctx.arc(snake[0].x * GRID_SIZE + GRID_SIZE - eyeOffset, snake[0].y * GRID_SIZE + GRID_SIZE - eyeOffset, eyeSize, 0, Math.PI * 2);
        ctx.fill();
    } else if (direction === 'left') {
        ctx.beginPath();
        ctx.arc(snake[0].x * GRID_SIZE + eyeOffset, snake[0].y * GRID_SIZE + eyeOffset, eyeSize, 0, Math.PI * 2);
        ctx.arc(snake[0].x * GRID_SIZE + eyeOffset, snake[0].y * GRID_SIZE + GRID_SIZE - eyeOffset, eyeSize, 0, Math.PI * 2);
        ctx.fill();
    } else if (direction === 'up') {
        ctx.beginPath();
        ctx.arc(snake[0].x * GRID_SIZE + eyeOffset, snake[0].y * GRID_SIZE + eyeOffset, eyeSize, 0, Math.PI * 2);
        ctx.arc(snake[0].x * GRID_SIZE + GRID_SIZE - eyeOffset, snake[0].y * GRID_SIZE + eyeOffset, eyeSize, 0, Math.PI * 2);
        ctx.fill();
    } else if (direction === 'down') {
        ctx.beginPath();
        ctx.arc(snake[0].x * GRID_SIZE + eyeOffset, snake[0].y * GRID_SIZE + GRID_SIZE - eyeOffset, eyeSize, 0, Math.PI * 2);
        ctx.arc(snake[0].x * GRID_SIZE + GRID_SIZE - eyeOffset, snake[0].y * GRID_SIZE + GRID_SIZE - eyeOffset, eyeSize, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // 绘制蛇身
    ctx.fillStyle = '#45a049';
    for (let i = 1; i < snake.length; i++) {
        ctx.fillRect(snake[i].x * GRID_SIZE, snake[i].y * GRID_SIZE, GRID_SIZE, GRID_SIZE);
        ctx.strokeStyle = '#333';
        ctx.strokeRect(snake[i].x * GRID_SIZE, snake[i].y * GRID_SIZE, GRID_SIZE, GRID_SIZE);
    }
}

// 绘制食物
function drawFood() {
    ctx.fillStyle = '#f44336';
    ctx.beginPath();
    ctx.arc(food.x * GRID_SIZE + GRID_SIZE / 2, food.y * GRID_SIZE + GRID_SIZE / 2, GRID_SIZE / 2, 0, Math.PI * 2);
    ctx.fill();
}

// 绘制游戏结束画面
function drawGameOverScreen() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = 'white';
    ctx.font = 'bold 30px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束', canvas.width / 2, canvas.height / 2 - 30);
    ctx.font = '20px Arial';
    ctx.fillText(`最终分数: ${score}`, canvas.width / 2, canvas.height / 2 + 10);
    ctx.fillText('按空格键重新开始', canvas.width / 2, canvas.height / 2 + 50);
}

// 绘制暂停画面
function drawPauseScreen() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = 'white';
    ctx.font = 'bold 30px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('游戏暂停', canvas.width / 2, canvas.height / 2 - 15);
    ctx.font = '20px Arial';
    ctx.fillText('按空格键继续', canvas.width / 2, canvas.height / 2 + 25);
}

// 更新分数
function updateScore() {
    document.getElementById('score').textContent = score;
    document.getElementById('high-score').textContent = highScore;
}

// 保存最高分
function saveHighScore() {
    localStorage.setItem('snakeGameHighScore', highScore);
    updateScore();
}

// 加载最高分
function loadHighScore() {
    const savedHighScore = localStorage.getItem('snakeGameHighScore');
    if (savedHighScore) {
        highScore = parseInt(savedHighScore);
        updateScore();
    }
}

// 当页面加载完成时初始化游戏
window.addEventListener('load', initGame);