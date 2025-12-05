// Application State
const appState = {
    currentPage: "home",
    currentUser: null,
    currentQuestion: 0,
    userAnswers: {},
    timeLeft: 1800,
    timer: null,
    examStartTime: null,
    examHistory: JSON.parse(localStorage.getItem("examHistory") || "[]"),
    questions: [
        {
            q: "What is the capital of France?",
            options: ["London", "Berlin", "Paris", "Madrid"],
            correct: 2,
        },
        {
            q: "Which planet is closest to the Sun?",
            options: ["Venus", "Mercury", "Earth", "Mars"],
            correct: 1,
        },
        {
            q: "What is the chemical symbol for Gold?",
            options: ["Au", "Ag", "Fe", "Cu"],
            correct: 0,
        },
        {
            q: "Who wrote 'Romeo and Juliet'?",
            options: ["Dickens", "Shakespeare", "Austen", "Twain"],
            correct: 1,
        },
        {
            q: "What is the largest ocean?",
            options: ["Atlantic", "Indian", "Arctic", "Pacific"],
            correct: 3,
        },
        {
            q: "Which gas do plants use for photosynthesis?",
            options: ["O2", "N2", "CO2", "H2"],
            correct: 2,
        },
        { q: "What is 25% of 400?", options: ["75", "100", "125", "150"], correct: 1 },
        { q: "Who created this web?", options: ["Mark", "Adam smith", "JB", "A.Musk"], correct: 3 },
        { q: "Which vitamin is produced by sunlight?", options: ["A", "B", "C", "D"], correct: 3 },
        { q: "Highest mountain ?", options: ["Everest", "Kilmanjaro", "Sambisa", "Gordon"], correct: 1 },
        {
            q: "What does HTTP stand for?",
            options: [
                "HyperText Transfer Protocol",
                "HighTech Protocol",
                "Home Transfer Protocol",
                "Hyper Transfer Protocol",
            ],
            correct: 0,
        },
        {
            q: "Fastest land animal?",
            options: ["Lion", "Cheetah", "Horse", "Elephant"],
            correct: 1,
        },
    ],
};

// Initialize app
window.addEventListener("load", () => {
    setTimeout(() => {
        document.getElementById("loader").style.display = "none";
    }, 1500);
    renderHistory();
    applyStoredTheme();
});

// Navigation
function navigate(page) {
    document.querySelectorAll("section").forEach((s) => s.classList.add("hidden"));
    document.getElementById(page).classList.remove("hidden");
    appState.currentPage = page;

    if (page === "exam") {
        appState.currentQuestion = 0;
        appState.userAnswers = {};
        appState.timeLeft = 1800;
        loadQuestion();
        startTimer();
    } else if (page === "history") {
        renderHistory();
    }
    toggleSidebar(); // Close mobile sidebar if open
}

// Sidebar toggle
function toggleSidebar() {
    document.getElementById("sidebar").classList.toggle("-translate-x-full");
}

// Auth Modal
function showAuth(type) {
    document.getElementById("authModal").classList.remove("hidden");
    switchAuthTab(type);
}

function switchAuthTab(type) {
    const loginForm = document.getElementById("loginForm");
    const signupForm = document.getElementById("signupForm");
    if (type === "login") {
        loginForm.classList.remove("hidden");
        signupForm.classList.add("hidden");
    } else {
        loginForm.classList.add("hidden");
        signupForm.classList.remove("hidden");
    }
}

// Load Question
function loadQuestion() {
    const q = appState.questions[appState.currentQuestion];
    document.getElementById("questionNum").textContent = appState.currentQuestion + 1;
    document.getElementById("questionText").textContent = q.q;

    const progress = ((appState.currentQuestion + 1) / appState.questions.length) * 100;
    document.getElementById("progressBar").style.width = progress + "%";

    const container = document.getElementById("optionsContainer");
    container.innerHTML = "";
    q.options.forEach((option, index) => {
        const isSelected = appState.userAnswers[appState.currentQuestion] === index;
        const btn = document.createElement("button");
        btn.className = `w-full p-6 rounded-2xl glass border-2 text-left text-lg transition-all duration-200 hover:scale-105 backdrop-blur-xl shadow-xl ${isSelected
            ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white border-transparent shadow-2xl scale-105"
            : "border-white/20"
            }`;
        btn.innerText = option;
        btn.onclick = () => selectAnswer(index);
        container.appendChild(btn);
    });

    document.getElementById("prevBtn").disabled = appState.currentQuestion === 0;
    document.getElementById("nextBtn").style.display =
        appState.currentQuestion === appState.questions.length - 1 ? "none" : "block";
    document.getElementById("submitBtn").style.display =
        appState.currentQuestion === appState.questions.length - 1 ? "inline-flex" : "none";
}

function selectAnswer(index) {
    appState.userAnswers[appState.currentQuestion] = index;
    loadQuestion();
}

function nextQuestion() {
    if (appState.currentQuestion < appState.questions.length - 1) {
        appState.currentQuestion++;
        loadQuestion();
    }
}

function previousQuestion() {
    if (appState.currentQuestion > 0) {
        appState.currentQuestion--;
        loadQuestion();
    }
}

// Timer
function startTimer() {
    if (appState.timer) clearInterval(appState.timer);
    appState.timer = setInterval(() => {
        appState.timeLeft--;
        const minutes = Math.floor(appState.timeLeft / 60);
        const seconds = appState.timeLeft % 60;
        document.getElementById("timer").textContent = `${minutes}:${seconds
            .toString()
            .padStart(2, "0")}`;
        if (appState.timeLeft <= 0) submitExam();
    }, 1000);
}

// Submit Exam
function submitExam() {
    clearInterval(appState.timer);
    let correct = 0;
    appState.questions.forEach((q, i) => {
        if (appState.userAnswers[i] === q.correct) correct++;
    });
    const percentage = Math.round((correct / appState.questions.length) * 100);
    const timeTaken = formatTime(1800 - appState.timeLeft);
    const examResult = {
        id: appState.examHistory.length + 1,
        score: percentage,
        correct,
        total: appState.questions.length,
        date: new Date().toLocaleDateString(),
        timeTaken,
        answers: { ...appState.userAnswers },
    };
    appState.examHistory.unshift(examResult);
    localStorage.setItem("examHistory", JSON.stringify(appState.examHistory));
    document.getElementById("finalScore").textContent = percentage + "%";
    document.getElementById("scoreTitle").textContent = `${correct}/${appState.questions.length} Correct`;
    const messages = ["Outstanding! 🎓", "Excellent! 👏", "Good Job! 📚", "Keep Practicing! 💪"];
    document.getElementById("scoreMessage").textContent =
        messages[Math.min(Math.floor(percentage / 25), 3)];
    navigate("results");
}

function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
}

function restartExam() {
    appState.currentQuestion = 0;
    appState.userAnswers = {};
    appState.timeLeft = 1800;
    navigate("exam");
}

// Render performance history
function renderHistory() {
    const tbody = document.getElementById("historyTable");
    tbody.innerHTML = "";

    if (appState.examHistory.length === 0) {
        tbody.innerHTML = `<tr><td colspan='6' class='py-12 text-center text-secondary'><i
        class='fas fa-inbox text-3xl mb-4 block'></i>No exams taken yet. <button onclick="navigate('exam')" class='text-blue-500 hover:underline font-bold'>Take your first exam →</button></td></tr>`;
        document.getElementById("avgScore").textContent = "0%";
        return;
    }

    let totalScore = 0;
    appState.examHistory.slice(0, 10).forEach((exam) => {
        const tr = document.createElement("tr");
        tr.className = "hover:bg-white/10 transition-colors duration-200";
        const scoreClass =
            exam.score >= 80
                ? "bg-green-500/20 text-green-400 border border-green-400/30"
                : "bg-yellow-500/20 text-yellow-400 border border-yellow-400/30";
        tr.innerHTML = `
          <td class="py-4 pr-8 font-bold text-primary">Exam #${exam.id}</td>
          <td class="py-4 pr-8">
            <div class="inline-flex items-center px-4 py-2 rounded-full font-bold ${scoreClass}">
              <i class="fas fa-star mr-2"></i>${exam.score}%
            </div>
          </td>
          <td class="py-4 pr-8 text-primary font-bold">${exam.correct}/${exam.total}</td>
          <td class="py-4 pr-8 text-secondary">${exam.date}</td>
          <td class="py-4 pr-8 text-secondary">${exam.timeTaken}</td>
          <td class="py-4">
            <button onclick="showExamDetails(${exam.id - 1})" class="px-4 py-2 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 hover:scale-105 transition-all text-sm">
              View
            </button>
          </td>
        `;
        tbody.appendChild(tr);
        totalScore += exam.score;
    });

    document.getElementById("avgScore").textContent = Math.round(totalScore / appState.examHistory.length) + "%";
}

function showExamDetails(index) {
    const exam = appState.examHistory[index];
    showNotification(
        `Exam #${exam.id} - Score: ${exam.score}% (${exam.correct}/${exam.total} correct) - Date: ${exam.date} - Time: ${exam.timeTaken}`,
        "info",
        6000
    );
}

// Toggle dark/light theme
function toggleTheme() {
    document.body.classList.toggle("theme-dark");
    document.body.classList.toggle("theme-light");
    const isDark = document.body.classList.contains("theme-dark");
    document.getElementById("themeToggle").classList.toggle("translate-x-full", isDark);
    localStorage.setItem("metaexam-theme", isDark ? "dark" : "light");
}

function applyStoredTheme() {
    const savedTheme = localStorage.getItem("metaexam-theme");
    if (savedTheme === "dark") {
        document.body.classList.add("theme-dark");
        document.body.classList.remove("theme-light");
        document.getElementById("themeToggle").classList.add("translate-x-full");
    }
}

function resetApp() {
    showCustomModal(
        "Reset All Data?",
        "This will remove all your exam history data. Are you sure?",
        "warning",
        true,
        () => {
            localStorage.removeItem("examHistory");
            appState.examHistory = [];
            renderHistory();
            showNotification("All data reset successfully!", "success");
            document.getElementById("settingsPanel").classList.add("hidden");
        }
    );
}

function toggleSettings() {
    document.getElementById("settingsPanel").classList.toggle("hidden");
}

// Admin Functions
let adminUsers = [
    { id: 1, name: "John Doe", email: "john@example.com", avgScore: 92, examsTaken: 15 },
    { id: 2, name: "Jane Smith", email: "jane@example.com", avgScore: 78, examsTaken: 8 },
    { id: 3, name: "Mike Johnson", email: "mike@example.com", avgScore: 89, examsTaken: 22 },
];

let adminExams = [
    { student: "John Doe", exam: "Math Test", score: 95, date: "2025-11-28", status: "Approved" },
    { student: "Jane Smith", exam: "Science Quiz", score: 76, date: "2025-11-27", status: "Pending" },
];

function showAdminTab(tab) {
    document.querySelectorAll(".admin-tab").forEach((t) => t.classList.add("hidden"));
    document.getElementById(`admin${tab.charAt(0).toUpperCase() + tab.slice(1)}Tab`).classList.remove("hidden");

    if (tab === "users") renderUsersTable();
    if (tab === "exams") renderExamsTable();
    if (tab === "analytics") renderAnalytics();
}

function renderUsersTable() {
    const tbody = document.getElementById("usersTable");
    tbody.innerHTML = "";
    adminUsers.forEach((user) => {
        const tr = document.createElement("tr");
        tr.className = "hover:bg-white/10 transition-colors duration-200";
        tr.innerHTML = `
          <td class="py-4 pr-8">
            <div class="flex items-center">
              <div class="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center mr-4">
                <i class="fas fa-user text-white text-sm"></i>
              </div>
              <div>
                <div class="font-bold text-primary">${user.name}</div>
                <div class="text-secondary text-sm">${user.email}</div>
              </div>
            </div>
          </td>
          <td class="py-4 pr-8 text-secondary">${user.email}</td>
          <td class="py-4 pr-8">
            <div class="inline-flex items-center px-4 py-2 bg-green-500/20 text-green-400 rounded-full font-bold">
              ${user.avgScore}%
            </div>
          </td>
          <td class="py-4 pr-8 text-primary font-bold">${user.examsTaken}</td>
          <td class="py-4">
            <button class="px-4 py-2 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 mr-2 text-sm">View</button>
            <button class="px-4 py-2 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 text-sm">Delete</button>
          </td>
        `;
        tbody.appendChild(tr);
    });
}

function renderExamsTable() {
    const tbody = document.getElementById("examsTable");
    tbody.innerHTML = "";
    adminExams.forEach((exam) => {
        const tr = document.createElement("tr");
        tr.className = "hover:bg-white/10 transition-colors duration-200";
        const statusColor =
            exam.status === "Approved"
                ? "bg-green-500/20 text-green-400"
                : "bg-yellow-500/20 text-yellow-400";
        tr.innerHTML = `
          <td class="py-4 pr-8 font-bold text-primary">${exam.student}</td>
          <td class="py-4 pr-8 text-primary">${exam.exam}</td>
          <td class="py-4 pr-8 font-bold text-primary">${exam.score}%</td>
          <td class="py-4 pr-8 text-secondary">${exam.date}</td>
          <td class="py-4 pr-8">
            <span class="px-4 py-2 ${statusColor} rounded-full text-xs font-bold">${exam.status}</span>
          </td>
        `;
        tbody.appendChild(tr);
    });
}

function renderAnalytics() {
    // Placeholder for future chart rendering, can use Chart.js or similar
}

// Admin actions
function showAddUserModal() {
    document.getElementById("addUserModal").classList.remove("hidden");
}
function hideAddUserModal() {
    document.getElementById("addUserModal").classList.add("hidden");
}
document.getElementById("addUserForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("newUserName").value;
    const email = document.getElementById("newUserEmail").value;
    adminUsers.push({
        id: adminUsers.length + 1,
        name,
        email,
        avgScore: 0,
        examsTaken: 0,
    });
    renderUsersTable();
    hideAddUserModal();
    showNotification(`User "${name}" added successfully!`, "success");
});

function exportData() {
    const data = { users: adminUsers, exams: adminExams, history: appState.examHistory };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "metaexam-data.json";
    a.click();
    URL.revokeObjectURL(url);
    showNotification("Data exported successfully!", "success");
}
function bulkApprove() {
    showNotification("All pending exams approved!", "success", 5000);
}
function generateReport() {
    showNotification("Report generated!", "success");
}
function resetAllScores() {
    showCustomModal(
        "Reset All Scores?",
        "This will reset all student scores. This action cannot be undone.",
        "warning",
        true,
        () => {
            showNotification("All scores reset successfully!", "success");
        }
    );
}
function backupData() {
    showNotification("Data backed up!", "success");
}

// Show auth modal with specific form
function showAuth(type) {
    const authModal = document.getElementById("authModal");
    const loginForm = document.getElementById("loginForm");
    const signupForm = document.getElementById("signupForm");

    authModal.classList.remove("hidden");
    if (type === "login") {
        loginForm.classList.remove("hidden");
        signupForm.classList.add("hidden");
    } else if (type === "signup") {
        signupForm.classList.remove("hidden");
        loginForm.classList.add("hidden");
    }
}

// Close auth modal
document.getElementById("closeAuthModal").addEventListener("click", () => {
    document.getElementById("authModal").classList.add("hidden");
});

// Switch between login and signup forms
document.getElementById("switchToSignup").addEventListener("click", (e) => {
    e.preventDefault();
    showAuth("signup");
});

document.getElementById("switchToLogin").addEventListener("click", (e) => {
    e.preventDefault();
    showAuth("login");
});

// Sample users array storing users
const users = [
    { username: "admin", password: "admin123", role: "admin", name: "Admin User" },
];

// Handle login form submission
document.getElementById("loginFormElem").addEventListener("submit", (e) => {
    e.preventDefault();
    const username = document.getElementById("loginUsername").value.trim();
    const password = document.getElementById("loginPassword").value;

    const user = users.find(
        (u) => u.username === username && u.password === password
    );
    if (!user) {
        alert("Invalid username or password.");
        return;
    }


    // After successful login
    currentUser = user;
    showNotification(`Welcome back, ${user.name}!`, "success");
    document.getElementById("authModal").classList.add("min-h-screen hidden");
    updateNavigationByUser(); // Update nav buttons
    showSection("exam"); // Directly show exam dashboard


});

// Handle signup form submission
document.getElementById("signupFormElem").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("signupName").value.trim();
    const username = document.getElementById("signupUsername").value.trim();
    const password = document.getElementById("signupPassword").value;

    if (!name || !username || !password) {
        alert("All fields are required.");
        return;
    }
    if (users.find((u) => u.username === username)) {
        alert("Username already exists. Choose another.");
        return;
    }
    users.push({ username, password, role: "student", name });
    alert("Account created successfully! Please log in.");
    // Reset signup form
    document.getElementById("signupFormElem").reset();
    showAuth("login");
});


// Custom Notification System
function showNotification(message, type = "success", duration = 4000) {
    const container = document.getElementById("notificationContainer");
    const id = "notify-" + Date.now();
    const icons = {
        success: "fas fa-check-circle text-green-400",
        error: "fas fa-exclamation-circle text-red-400",
        warning: "fas fa-exclamation-triangle text-yellow-400",
        info: "fas fa-info-circle text-blue-400",
    };
    const colors = {
        success: "from-green-500 to-emerald-500",
        error: "from-red-500 to-pink-500",
        warning: "from-yellow-500 to-orange-500",
        info: "from-blue-500 to-purple-500",
    };
    const notification = document.createElement("div");
    notification.id = id;
    notification.className =
        "glass p-6 rounded-2xl shadow-2xl backdrop-blur-xl border border-white/20 animate-slide-in-right transform translate-x-full opacity-0 transition-all duration-300 max-w-sm w-full text-primary backdrop-blur-xl";
    notification.innerHTML = `
        <div class="flex items-start gap-4">
          <div class="w-12 h-12 ${colors[type]} rounded-2xl flex items-center justify-center shadow-xl flex-shrink-0">
            <i class="${icons[type]} text-2xl"></i>
          </div>
          <div class="flex-1 min-w-0">
            <div class="font-bold text-lg mb-1">${type.charAt(0).toUpperCase() + type.slice(1)}</div>
            <div class="text-sm leading-relaxed">${message}</div>
          </div>
        </div>
      `;
    container.appendChild(notification);
    container.classList.remove("hidden");
    setTimeout(() => {
        notification.classList.remove("translate-x-full", "opacity-0");
        notification.classList.add("translate-x-0", "opacity-100");
    }, 100);
    setTimeout(() => {
        notification.classList.add("animate-slide-out-right");
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
                if (container.children.length === 0) {
                    container.classList.add("hidden");
                }
            }
        }, 300);
    }, duration);
}

// Custom Modal System
function showCustomModal(title, message, type = "success", showCancel = false, onConfirm = null) {
    const modal = document.getElementById("customModal");
    const modalTitle = document.getElementById("modalTitle");
    const modalMessage = document.getElementById("modalMessage");
    const modalIcon = document.getElementById("modalIcon");
    const confirmBtn = document.getElementById("modalConfirmBtn");
    const cancelBtn = document.getElementById("modalCancelBtn");
    const iconMap = {
        success: "fas fa-check-circle text-green-400",
        error: "fas fa-exclamation-circle text-red-400",
        warning: "fas fa-exclamation-triangle text-yellow-400",
        info: "fas fa-info-circle text-blue-400",
        question: "fas fa-question-circle text-purple-400",
    };
    const colorMap = {
        success: "from-green-500 to-emerald-500",
        error: "from-red-500 to-pink-500",
        warning: "from-yellow-500 to-orange-500",
        info: "from-blue-500 to-purple-500",
        question: "from-purple-500 to-pink-500",
    };
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    modalIcon.innerHTML = `<i class="${iconMap[type] || iconMap.info}"></i>`;
    modalIcon.className = `w-20 h-20 ${colorMap[type] || colorMap.info} rounded-2xl flex items-center justify-center shadow-2xl text-white text-3xl`;
    confirmBtn.textContent = "OK";
    cancelBtn.classList.add("hidden");
    if (showCancel) {
        cancelBtn.classList.remove("hidden");
        confirmBtn.textContent = "Confirm";
    }
    confirmBtn.onclick = () => {
        modal.classList.add("hidden");
        if (onConfirm) onConfirm();
    };
    cancelBtn.onclick = () => {
        modal.classList.add("hidden");
    };
    modal.classList.remove("hidden");
}
// Show signup modal
document.getElementById('createAccountBtn').addEventListener('click', () => {
    showSignup();
    document.getElementById('authModal').classList.remove('hidden');
});

function showSignup() {
    document.getElementById('signupForm').classList.remove('hidden');
    document.getElementById('loginForm').classList.add('hidden');
}

function showLogin() {
    document.getElementById('loginForm').classList.remove('hidden');
    document.getElementById('signupForm').classList.add('hidden');
}

// Signup form submit
document.getElementById('signupForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('signupName').value.trim();
    const username = document.getElementById('signupUsername').value.trim();
    const password = document.getElementById('signupPassword').value;

    if (!name || !username || !password) {
        showNotification('Please fill all signup fields.', 'warning');
        return;
    }
    if (users.find(u => u.username === username)) {
        showNotification('Username already exists, choose another.', 'error');
        return;
    }

    users.push({ username, password, role: 'student', name });
    showNotification(`Account created for ${name}, now please login.`, 'success');

    document.getElementById('signupForm').reset();
    showLogin();
});