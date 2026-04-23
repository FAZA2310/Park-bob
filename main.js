import { BilliardsGame } from './src/games/billiards.js'
import { ChessGame } from './src/games/chess.js'

// State Management
const state = {
    isAdmin: true,
    cafeName: "Manjam Boukhadra Café",
    posts: [
        {
            id: 1,
            author: "Administrator",
            avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=1974&auto=format&fit=crop",
            content: "Welcome to our new community platform! Feel free to explore the games and join the live lounge.",
            type: "text",
            timestamp: "2 hours ago",
            comments: []
        }
    ],
    membershipRequests: [
        { id: 1, name: "Ahmed Z." },
        { id: 2, name: "Sarah L." }
    ],
    isLive: false,
    mediaStream: null,
    currentGame: null
};

// Initialize
function init() {
    renderPosts();
    setupEventListeners();
    checkAdminPermissions();
    lucide.createIcons();
}

function checkAdminPermissions() {
    const adminOnlyElements = document.querySelectorAll('.admin-only');
    adminOnlyElements.forEach(el => {
        el.style.display = state.isAdmin ? 'flex' : 'none';
    });
}

function renderPosts() {
    const newsFeedEl = document.getElementById('newsFeed');
    if (!newsFeedEl) return;
    newsFeedEl.innerHTML = state.posts.map(post => `
        <div class="glass post">
            <div class="post-header">
                <img src="${post.avatar}" class="avatar-sm" alt="Avatar">
                <div>
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <strong>${post.author}</strong>
                        ${post.author === 'Administrator' ? '<span class="admin-badge">Admin</span>' : ''}
                    </div>
                    <span class="text-muted" style="font-size: 12px;">${post.timestamp}</span>
                </div>
            </div>
            <div class="post-content">
                <p>${post.content}</p>
                ${post.media ? `<img src="${post.media}" class="post-media">` : ''}
            </div>
            <div style="border-top: 1px solid var(--border-glass); padding-top: 10px; display: flex; gap: 20px;">
                <button class="btn btn-glass" style="border: none; padding: 5px;"><i data-lucide="heart" style="width: 18px;"></i> Like</button>
                <button class="btn btn-glass" style="border: none; padding: 5px;"><i data-lucide="message-circle" style="width: 18px;"></i> Comment</button>
                <button class="btn btn-glass open-private-chat" style="border: none; padding: 5px;" data-user="${post.author}"><i data-lucide="mail" style="width: 18px;"></i> Private Message</button>
            </div>
        </div>
    `).join('');
    lucide.createIcons();
}

function setupEventListeners() {
    const editCoverBtn = document.getElementById('editCoverBtn');
    const editProfileBtn = document.getElementById('editProfileBtn');
    const publishPostBtn = document.getElementById('publishPostBtn');
    const postInput = document.querySelector('.post-input');
    const cafeNameEl = document.getElementById('cafeName');
    const inviteFriendsBtn = document.getElementById('inviteFriendsBtn');
    const manageRequestsBtn = document.getElementById('manageRequestsBtn');
    const joinLiveBtn = document.getElementById('joinLiveBtn');
    const leaveLiveBtn = document.getElementById('leaveLiveBtn');
    const saveNameBtn = document.getElementById('saveNameBtn');
    const closeModal = document.getElementById('closeModal');
    const localVideo = document.getElementById('localVideo');

    // Post Creation
    if (publishPostBtn) {
        publishPostBtn.onclick = () => {
            const content = postInput.value.trim();
            if (!content) return;
            state.posts.unshift({
                id: Date.now(),
                author: "Administrator",
                avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=1974&auto=format&fit=crop",
                content: content,
                timestamp: "Just now",
                comments: []
            });
            postInput.value = '';
            renderPosts();
        };
    }

    // Edit Name
    if (cafeNameEl) {
        cafeNameEl.onclick = () => {
            if (!state.isAdmin) return;
            document.getElementById('editNameModal').style.display = 'flex';
            document.getElementById('newNameInput').value = state.cafeName;
        };
    }

    if (saveNameBtn) {
        saveNameBtn.onclick = () => {
            const newName = document.getElementById('newNameInput').value.trim();
            if (newName) {
                state.cafeName = newName;
                cafeNameEl.innerHTML = `${newName} <span class="admin-badge">Admin</span>`;
                document.getElementById('editNameModal').style.display = 'none';
            }
        };
    }

    if (closeModal) {
        closeModal.onclick = () => {
            document.getElementById('editNameModal').style.display = 'none';
        };
    }

    // File Uploads - Using onclick to ensure single listener
    if (editCoverBtn) {
        editCoverBtn.onclick = (e) => {
            e.stopPropagation();
            triggerFileUpload('coverImg');
        };
    }
    if (editProfileBtn) {
        editProfileBtn.onclick = (e) => {
            e.stopPropagation();
            triggerFileUpload('adminPhoto');
        };
    }

    // Invite Friends
    if (inviteFriendsBtn) {
        inviteFriendsBtn.onclick = () => {
            const choice = prompt("اختر المنصة:\n1. Facebook\n2. WhatsApp\n3. Twitter\n4. Copy Link");
            if (choice) alert("تمت مشاركة الرابط بنجاح!");
        };
    }

    // Requests
    if (manageRequestsBtn) {
        manageRequestsBtn.onclick = () => {
            if (confirm("هل تريد الموافقة على جميع طلبات الانضمام المعلقة؟")) {
                state.membershipRequests = [];
                document.getElementById('requestCount').style.display = 'none';
                alert("تمت الموافقة على الجميع!");
            }
        };
    }

    // Live Stream
    if (joinLiveBtn) {
        joinLiveBtn.onclick = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                state.mediaStream = stream;
                localVideo.srcObject = stream;
                document.getElementById('liveStreamInterface').style.display = 'block';
                joinLiveBtn.innerText = "Streaming...";
            } catch (err) {
                alert("Camera access error. Simulation mode active.");
                document.getElementById('liveStreamInterface').style.display = 'block';
            }
        };
    }

    if (leaveLiveBtn) {
        leaveLiveBtn.onclick = () => {
            if (state.mediaStream) state.mediaStream.getTracks().forEach(t => t.stop());
            document.getElementById('liveStreamInterface').style.display = 'none';
            joinLiveBtn.innerHTML = '<i data-lucide="radio"></i> Join Live Stream';
            lucide.createIcons();
        };
    }

    // Games
    const billiardsCanvas = document.getElementById('billiardsCanvas');
    const chessBoard = document.getElementById('chessBoard');
    const gameRoomModal = document.getElementById('gameRoomModal');
    const gameRoomTitle = document.getElementById('gameRoomTitle');

    document.getElementById('billiardsRoom').onclick = () => {
        gameRoomTitle.innerText = "🎱 Billiards Room";
        gameRoomModal.style.display = 'flex';
        billiardsCanvas.style.display = 'block';
        chessBoard.style.display = 'none';
        if (state.currentGame) state.currentGame.stop();
        state.currentGame = new BilliardsGame('billiardsCanvas');
        state.currentGame.start();
        simulateSpectators();
    };

    document.getElementById('chessRoom').onclick = () => {
        gameRoomTitle.innerText = "♟️ Chess Room";
        gameRoomModal.style.display = 'flex';
        billiardsCanvas.style.display = 'none';
        chessBoard.style.display = 'grid';
        if (state.currentGame && state.currentGame.stop) state.currentGame.stop();
        state.currentGame = new ChessGame('chessBoard');
        simulateSpectators();
    };

    document.getElementById('closeGameRoom').onclick = () => {
        gameRoomModal.style.display = 'none';
        if (state.currentGame && state.currentGame.stop) state.currentGame.stop();
        state.currentGame = null;
    };

    // Private Chat
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.open-private-chat');
        if (btn) {
            const user = btn.dataset.user;
            document.getElementById('privateChatUser').innerText = `Chat with ${user}`;
            document.getElementById('privateChatModal').style.display = 'flex';
            document.getElementById('privateChatMessages').innerHTML = "<em>Start of chat</em>";
        }
    });

    document.getElementById('closePrivateChat').onclick = () => {
        document.getElementById('privateChatModal').style.display = 'none';
    };

    // Demo Toggle
    const demoToggle = document.getElementById('demoAdminToggle');
    if (demoToggle) {
        demoToggle.onclick = () => {
            state.isAdmin = true;
            checkAdminPermissions();
            demoToggle.style.display = 'none';
            alert("تم تفعيل صلاحيات المسؤول بنجاح! الزر سيختفي الآن.");
        };
    }
}

function simulateSpectators() {
    const users = ["Karim_DZ", "Maria_88", "Miner_Pro"];
    const texts = ["Nice shot!", "Wow!", "Good game"];
    const interval = setInterval(() => {
        if (!state.currentGame) return clearInterval(interval);
        const msg = `<strong>${users[Math.floor(Math.random()*3)]}:</strong> ${texts[Math.floor(Math.random()*3)]}`;
        const div = document.createElement('div');
        div.className = 'message';
        div.innerHTML = msg;
        document.getElementById('gameChatMessages').appendChild(div);
    }, 5000);
}

function triggerFileUpload(targetId) {
    const choice = prompt("اختر المصدر:\n1. من الجهاز (صورة/فيديو)\n2. من الانترنت (رابط URL)");
    if (choice === "1") {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*,video/*';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) applyMedia(targetId, URL.createObjectURL(file), file.type.startsWith('video'));
        };
        input.click();
    } else if (choice === "2") {
        const url = prompt("أدخل رابط الصورة أو الفيديو:");
        if (url) applyMedia(targetId, url, url.match(/\.(mp4|webm|ogg)$/i));
    }
}

function applyMedia(targetId, url, isVideo) {
    const target = document.getElementById(targetId);
    if (!target) return;
    if (isVideo) {
        const video = document.createElement('video');
        video.src = url;
        video.autoplay = video.loop = video.muted = true;
        video.style.width = video.style.height = '100%';
        video.style.objectFit = 'cover';
        video.id = targetId;
        target.parentElement.replaceChild(video, target);
    } else {
        if (target.tagName === 'VIDEO') {
            const img = document.createElement('img');
            img.src = url;
            img.style.width = img.style.height = '100%';
            img.style.objectFit = 'cover';
            img.id = targetId;
            target.parentElement.replaceChild(img, target);
        } else {
            target.src = url;
        }
    }
}

init();
