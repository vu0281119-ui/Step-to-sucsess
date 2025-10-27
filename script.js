// --- Khai báo Trạng thái Game (Game State) Toàn cục ---
let gameState = {
    room: null,
    role: null,
    username: 'Người chơi',
    gridSize: 7,
    ownerSelections: [], // Vị trí 7 ô thắng
    playerClicks: [], // Lịch sử click của người chơi
    currentPlayer: { team: 'RED', player: 1, life: 2 },
    teams: {
        'RED': { players: 3, lives: [2, 2, 2] },
        'GREEN': { players: 3, lives: [2, 2, 2] },
        // ... (Xanh Dương, Vàng)
    },
    timer: 300, // 5 phút
    gameActive: false,
    turnOrder: ['RED', 'GREEN', 'BLUE', 'YELLOW'], // Thứ tự đội
    currentTeamIndex: 0,
    // *LƯU Ý QUAN TRỌNG: Cần server (ví dụ: Socket.IO) để đồng bộ hóa các biến này*
};

// --- Hàm khởi tạo giao diện lưới ---
function createGrid() {
    const container = document.getElementById('grid-container');
    container.innerHTML = '';
    for (let r = 0; r < gameState.gridSize; r++) {
        for (let c = 0; c < gameState.gridSize; c++) {
            const cell = document.createElement('div');
            cell.classList.add('grid-cell');
            cell.dataset.row = r;
            cell.dataset.col = c;
            cell.id = `cell-${r}-${c}`;
            cell.innerHTML = `(${r},${c})`; // Có thể hiển thị tọa độ hoặc trống
            cell.onclick = () => handleCellClick(r, c);
            container.appendChild(cell);
        }
    }
}

// --- Hàm chuyển màn hình ---
function switchScreen(id) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(id).classList.add('active');
}

// --- Xử lý chọn vai trò ---
function selectRole(role) {
    const username = document.getElementById('username').value.trim();
    const room = document.getElementById('room-select').value;
    
    if (username) {
        gameState.username = username;
        gameState.role = role;
        gameState.room = room;
        
        document.getElementById('current-user-info').innerHTML = `Bạn: ${username} (${role}) - Phòng ${room}`;
        
        switchScreen('game-screen');
        createGrid();
        
        if (role === 'OWN') {
            document.getElementById('owner-selection-info').style.display = 'block';
            // Khởi tạo các ô Chủ Sở Hữu đã chọn (chỉ trong chế độ OWN)
            gameState.ownerSelections = []; 
        } else {
            document.getElementById('owner-selection-info').style.display = 'none';
            startGameTimer(); // Bắt đầu đếm ngược nếu là Người Chơi (sau khi Chủ Sở Hữu chọn xong)
        }
        // *Tích hợp server: Gửi thông tin người chơi đến máy chủ*
        // connectToServer(room, role, username); 
    } else {
        alert('Vui lòng nhập tên người dùng.');
    }
}

// --- Xử lý click vào ô ---
function handleCellClick(r, c) {
    if (gameState.role === 'OWN') {
        // --- CHẾ ĐỘ CHỦ SỞ HỮU ---
        const cellId = `${r}-${c}`;
        const index = gameState.ownerSelections.indexOf(cellId);

        if (index === -1) {
            if (gameState.ownerSelections.length < 7) {
                gameState.ownerSelections.push(cellId);
                document.getElementById(`cell-${r}-${c}`).classList.add('cell-owner-selected');
            }
        } else {
            gameState.ownerSelections.splice(index, 1);
            document.getElementById(`cell-${r}-${c}`).classList.remove('cell-owner-selected');
        }
        
        document.getElementById('selected-count').textContent = `Đã chọn: ${gameState.ownerSelections.length}/7`;
        document.getElementById('start-game-button').disabled = gameState.ownerSelections.length !== 7;
    
    } else if (gameState.role !== 'OWN' && gameState.gameActive) {
        // --- CHẾ ĐỘ NGƯỜI CHƠI ---
        const cellId = `${r}-${c}`;
        const team = gameState.currentPlayer.team;
        const isCorrect = gameState.ownerSelections.includes(cellId);
        
        if (isCorrect) {
            // Ô Đúng
            document.getElementById(`cell-${r}-${c}`).classList.add('cell-correct', `cell-${team.toLowerCase()}-correct`);
            // *Thêm logic kiểm tra thắng cuộc*
            // *Tích hợp server: Thông báo ô đúng và cập nhật trạng thái game*

        } else {
            // Ô Sai
            document.getElementById(`cell-${r}-${c}`).classList.add('cell-incorrect');
            // *Thêm logic đổi lượt/loại người chơi*
            handleIncorrectSelection(team);
        }
        
        // Cập nhật lượt chơi tiếp theo
        // nextTurn(); 
    }
}

// --- Xử lý chọn sai ô (Logic phức tạp về lượt chơi/loại) ---
function handleIncorrectSelection(team) {
    // Đây là phần phức tạp nhất, cần quản lý người chơi 1, 2, 3 và 2 lần sai
    // *Cần triển khai logic chi tiết*
    // Ví dụ: 
    // const playerIndex = gameState.currentPlayer.player - 1;
    // gameState.teams[team].lives[playerIndex]--;
    // if (gameState.teams[team].lives[playerIndex] <= 0) {
    //     // Loại người chơi, chuyển sang người chơi tiếp theo trong đội
    // } else {
    //     // Chỉ đổi lượt chơi (chuyển sang đội tiếp theo)
    // }
}

// --- Đồng hồ đếm ngược ---
let timerInterval;
function startGameTimer() {
    gameState.gameActive = true;
    timerInterval = setInterval(() => {
        if (gameState.timer > 0) {
            gameState.timer--;
            const minutes = Math.floor(gameState.timer / 60).toString().padStart(2, '0');
            const seconds = (gameState.timer % 60).toString().padStart(2, '0');
            document.getElementById('timer').textContent = `Thời gian: ${minutes}:${seconds}`;
        } else {
            clearInterval(timerInterval);
            alert('Hết giờ! Trò chơi kết thúc.');
            gameState.gameActive = false;
        }
    }, 1000);
}

// --- Nút Khởi Động Lại ---
function restartGame() {
    clearInterval(timerInterval);
    gameState = {
        // ... (Đặt lại trạng thái game)
    };
    switchScreen('role-selection-screen'); // Quay lại màn hình chọn vai trò
    // *Tích hợp server: Gửi yêu cầu khởi động lại đến máy chủ*
}

// --- Nút Thoát ---
function exitGame() {
    clearInterval(timerInterval);
    switchScreen('role-selection-screen'); 
    // *Tích hợp server: Gửi yêu cầu thoát/rời phòng*
}

// Khởi tạo lưới khi tải trang lần đầu (trong trường hợp cần thiết, ở đây dùng sau khi chọn vai trò)
// createGrid();

/* **LƯU Ý QUAN TRỌNG VỀ TÍNH NĂNG ĐA NGƯỜI CHƠI:**
    
    Tất cả logic cập nhật trạng thái game (ownerSelections, playerClicks, currentPlayer, timer) 
    cần được xử lý trên một **MÁY CHỦ** (ví dụ: Node.js/Python với thư viện Socket.IO hoặc WebSockets) 
    và sau đó được truyền (broadcast) đến tất cả các máy khách đang kết nối trong cùng một 'phòng' 
    để đảm bảo tính đồng bộ và công bằng của trò chơi. 
    
    Code trên chỉ là giao diện phía máy khách và các hàm xử lý cục bộ.
*/