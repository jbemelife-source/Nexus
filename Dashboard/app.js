// Load data from localStorage or use defaults
let exams = JSON.parse(localStorage.getItem("exams")) || [
  { name: "Maths Midterm", date: "2025-11-01", duration: "90" },
  { name: "Science Final", date: "2025-12-10", duration: "120" }
];

let students = JSON.parse(localStorage.getItem("students")) || [
  { id: 1, name: "Jane Doe", grade: "10", reg: "NM/001/2025" },
  { id: 2, name: "John Smith", grade: "11", reg: "NM/002/2025" },
  { id: 3, name: "Alice Johnson", grade: "10", reg: "NM/003/2025" }
];

let questions = JSON.parse(localStorage.getItem("questions")) || [
  { question: "What is 2+2?", category: "Math", marks: 2 },
  { question: "Explain photosynthesis.", category: "Science", marks: 5 }
];

// Utility functions for saving
function saveData() {
  localStorage.setItem("exams", JSON.stringify(exams));
  localStorage.setItem("students", JSON.stringify(students));
  localStorage.setItem("questions", JSON.stringify(questions));
}

document.addEventListener("DOMContentLoaded", function () {
  const sidebarLinks = document.querySelectorAll(".sidebar ul li");
  const pageTitle = document.getElementById("page-title");
  const contentArea = document.getElementById("content-area");

  function renderDashboard() {
    contentArea.innerHTML = `
      <h2>Welcome, Admin!</h2>
      <p>Overview of exams, students, and results.</p>

      <div class="stats">
        <div>Exams: <strong>${exams.length}</strong></div>
        <div>Students: <strong>${students.length}</strong></div>
        <div>Questions: <strong>${questions.length}</strong></div>
      </div>
    `;
  }

  function renderExams() {
    contentArea.innerHTML = `
      <div class="form-section">
        <h2>Create Exam</h2>
        <form id="exam-form">
          <div class="form-group">
            <label for="exam-name">Exam Name</label>
            <input type="text" id="exam-name" required />
          </div>
          <div class="form-group">
            <label for="exam-date">Date</label>
            <input type="date" id="exam-date" required />
          </div>
          <div class="form-group">
            <label for="exam-duration">Duration (minutes)</label>
            <input type="number" id="exam-duration" min="1" required />
          </div>
          <button type="submit" class="primary-btn">Add Exam</button>
        </form>
      </div>
      <div class="table-section">
        <h2>Exams List</h2>
        <input type="text" placeholder="Search Exams..." class="filter-input" id="exam-filter" />
        <table class="student-table" id="exams-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Date</th>
              <th>Duration</th>
            </tr>
          </thead>
          <tbody>
            ${exams
        .map(
          (exam) => `
              <tr>
                <td>${exam.name}</td>
                <td>${exam.date}</td>
                <td>${exam.duration} min</td>
              </tr>
            `
        )
        .join("")}
          </tbody>
        </table>
      </div>
    `;

    document.getElementById("exam-form").addEventListener("submit", function (e) {
      e.preventDefault();
      const name = document.getElementById("exam-name").value.trim();
      const date = document.getElementById("exam-date").value;
      const duration = document.getElementById("exam-duration").value;
      if (name && date && duration) {
        exams.push({ name, date, duration });
        saveData();
        renderExams();
      }
    });

    document.getElementById("exam-filter").addEventListener("input", function (e) {
      const filter = e.target.value.toLowerCase();
      const filteredExams = exams.filter((exam) =>
        exam.name.toLowerCase().includes(filter)
      );
      const tableBody = document.querySelector("#exams-table tbody");
      tableBody.innerHTML = filteredExams
        .map(
          (exam) => `
        <tr>
          <td>${exam.name}</td>
          <td>${exam.date}</td>
          <td>${exam.duration} min</td>
        </tr>
      `
        )
        .join("");
    });
  }

  function renderStudents() {
    contentArea.innerHTML = `
      <div class="form-section">
        <h2>Add Student</h2>
        <form id="student-form">
          <div class="form-group">
            <label for="student-name">Name</label>
            <input type="text" id="student-name" required />
          </div>
          <div class="form-group">
            <label for="student-grade">Grade</label>
            <select id="student-grade" required>
              <option value="">Select Grade</option>
              <option value="10">10</option>
              <option value="11">11</option>
              <option value="12">12</option>
            </select>
          </div>
          <div class="form-group">
            <label for="student-reg">Reg</label>
            <input type="text" id="student-reg" required />
          </div>
          <button type="submit" class="primary-btn">Add Student</button>
        </form>
      </div>
      <div class="table-section">
        <h2>Students List</h2>
        <input type="text" placeholder="Search Students..." class="filter-input" id="student-filter" />
        <table class="student-table" id="students-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Grade</th>
              <th>Reg</th>
            </tr>
          </thead>
          <tbody>
            ${students
        .map(
          (student) => `
              <tr>
                <td>${student.name}</td>
                <td>${student.grade}</td>
                <td>${student.reg}</td>
              </tr>
            `
        )
        .join("")}
          </tbody>
        </table>
      </div>
    `;

    document.getElementById("student-form").addEventListener("submit", function (e) {
      e.preventDefault();
      const name = document.getElementById("student-name").value.trim();
      const grade = document.getElementById("student-grade").value.trim();
      const reg = document.getElementById("student-reg").value.trim();
      if (name && grade && reg) {
        students.push({ id: students.length + 1, name, grade, reg });
        saveData();
        renderStudents();
      }
    });

    document.getElementById("student-filter").addEventListener("input", function (e) {
      const filter = e.target.value.toLowerCase();
      const filteredStudents = students.filter(
        (student) =>
          student.name.toLowerCase().includes(filter) ||
          student.reg.toLowerCase().includes(filter) ||
          student.grade.includes(filter)
      );
      const tableBody = document.querySelector("#students-table tbody");
      tableBody.innerHTML = filteredStudents
        .map(
          (student) => `
        <tr>
          <td>${student.name}</td>
          <td>${student.grade}</td>
          <td>${student.reg}</td>
        </tr>
      `
        )
        .join("");
    });
  }

  //  Offline Question Management
  function renderQuestions() {
    contentArea.innerHTML = `
      <div class="form-section">
        <h2>Add Question</h2>
        <form id="question-form">
          <div class="form-group">
            <label for="question-text">Question</label>
            <textarea id="question-text" rows="2" required></textarea>
          </div>
          <div class="form-group">
            <label for="question-category">Category</label>
            <input type="text" id="question-category" required />
          </div>
          <div class="form-group">
            <label for="question-marks">Marks</label>
            <input type="number" id="question-marks" min="1" required />
          </div>
          <button type="submit" class="primary-btn">Add Question</button>
        </form>
      </div>
      <div class="table-section">
        <h2>Question Bank</h2>
        <input type="text" placeholder="Search Questions..." class="filter-input" id="question-filter" />
        <table class="student-table" id="questions-table">
          <thead>
            <tr>
              <th>Question</th>
              <th>Category</th>
              <th>Marks</th>
            </tr>
          </thead>
          <tbody>
            ${questions
        .map(
          (q) => `
              <tr>
                <td>${q.question}</td>
                <td>${q.category}</td>
                <td>${q.marks}</td>
              </tr>
            `
        )
        .join("")}
          </tbody>
        </table>
      </div>
    `;

    // Add new question
    document.getElementById("question-form").addEventListener("submit", function (e) {
      e.preventDefault();
      const question = document.getElementById("question-text").value.trim();
      const category = document.getElementById("question-category").value.trim();
      const marks = document.getElementById("question-marks").value;
      if (question && category && marks) {
        questions.push({ question, category, marks });
        saveData();
        renderQuestions();
      }
    });

    // Search/filter questions
    document.getElementById("question-filter").addEventListener("input", function (e) {
      const filter = e.target.value.toLowerCase();
      const filteredQuestions = questions.filter(
        (q) =>
          q.question.toLowerCase().includes(filter) ||
          q.category.toLowerCase().includes(filter)
      );
      const tableBody = document.querySelector("#questions-table tbody");
      tableBody.innerHTML = filteredQuestions
        .map(
          (q) => `
        <tr>
          <td>${q.question}</td>
          <td>${q.category}</td>
          <td>${q.marks}</td>
        </tr>
      `
        )
        .join("");
    });
  }

  function renderResults() {
    contentArea.innerHTML = `
      <h2>View Results</h2>
      <p>(Results display is not implemented in this demo.)</p>
    `;
  }

  function renderSettings() {
    contentArea.innerHTML = `
      <h2>Settings</h2>
      <p>(Settings display is not implemented in this demo.)</p>
    `;
  }

  function renderLogout() {
    contentArea.innerHTML = `
      <h2>Logout</h2>
      <p>You have been logged out.</p>
    `;
  }

  // Navigation
  sidebarLinks.forEach((link) => {
    link.addEventListener("click", function () {
      sidebarLinks.forEach((l) => l.classList.remove("active"));
      this.classList.add("active");
      const page = this.getAttribute("data-page");
      pageTitle.textContent = this.textContent;
      switch (page) {
        case "dashboard":
          renderDashboard();
          break;
        case "exams":
          renderExams();
          break;
        case "students":
          renderStudents();
          break;
        case "questions":
          renderQuestions();
          break;
        case "results":
          renderResults();
          break;
        case "settings":
          renderSettings();
          break;
        case "logout":
          renderLogout();
          break;
        default:
          contentArea.innerHTML = `<h2>Not Found</h2>`;
          break;
      }
    });
  });

  // Load default dashboard
  renderDashboard();
});
