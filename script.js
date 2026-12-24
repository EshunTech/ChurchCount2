/* =====================================
   CHURCH COUNTER 2.0
   VERSION 1.8
===================================== */

// 1. STORAGE KEYS
// These are different from the first Church Counter.

const CURRENT_KEY = "churchCounter2V18";
const HISTORY_KEY = "churchCounter2HistoryV18";

// 2. COUNTER SETTINGS

const counterKeys = [
  "men",
  "women",
  "children",
  "visitors",
  "communionMen",
  "communionWomen",
];

let counters = {
  men: 0,
  women: 0,
  children: 0,
  visitors: 0,
  communionMen: 0,
  communionWomen: 0,
};

let history = [];

let attendanceChart = null;
let monthlyAttendanceChart = null;
let yearlyAttendanceChart = null;

// 3. GET HTML ELEMENTS

const serviceDate = document.getElementById("serviceDate");

const totalAttendance = document.getElementById("totalAttendance");
const totalCommunion = document.getElementById("totalCommunion");

const report = document.getElementById("report");
const historyList = document.getElementById("historyList");

const saveReportBtn = document.getElementById("saveReportBtn");
const resetBtn = document.getElementById("resetBtn");

const exportBtn = document.getElementById("exportBtn");
const importBtn = document.getElementById("importBtn");
const backupFile = document.getElementById("backupFile");

const monthlyYear = document.getElementById("monthlyYear");
const pdfReportBtn = document.getElementById("pdfReportBtn");

// 4. DATE FUNCTION

function getToday() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// 5. STORAGE FUNCTIONS

function saveCurrent() {
  const currentData = {
    date: serviceDate.value,
    counters: counters,
  };

  localStorage.setItem(CURRENT_KEY, JSON.stringify(currentData));
}

function loadCurrent() {
  const saved = localStorage.getItem(CURRENT_KEY);

  if (!saved) return;

  try {
    const data = JSON.parse(saved);

    if (data.counters) {
      counterKeys.forEach((key) => {
        counters[key] = Math.max(0, Number(data.counters[key]) || 0);
      });
    }

    if (data.date) {
      serviceDate.value = data.date;
    }
  } catch (error) {
    console.error("Could not load current data:", error);
  }
}

function saveHistory() {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

function loadHistory() {
  try {
    history = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");

    if (!Array.isArray(history)) {
      history = [];
    }
  } catch (error) {
    history = [];
  }
}

// 6. CALCULATE TOTALS

function calculateAttendance() {
  return counters.men + counters.women + counters.children + counters.visitors;
}

function calculateCommunion() {
  return counters.communionMen + counters.communionWomen;
}

// 7. GENERATE REPORT DATA

function generateReport() {
  return {
    date: serviceDate.value,
    counters: { ...counters },
    totalAttendance: calculateAttendance(),
    totalCommunion: calculateCommunion(),
  };
}

// 8. UPDATE REPORT DISPLAY

function updateReport() {
  const data = generateReport();

  report.textContent =
    "SERVICE DATE: " +
    data.date +
    "\n\n" +
    "GENERAL ATTENDANCE\n" +
    "Men: " +
    data.counters.men +
    "\n" +
    "Women: " +
    data.counters.women +
    "\n" +
    "Children: " +
    data.counters.children +
    "\n" +
    "Visitors: " +
    data.counters.visitors +
    "\n\n" +
    "TOTAL ATTENDANCE: " +
    data.totalAttendance +
    "\n\n" +
    "COMMUNION ATTENDANCE\n" +
    "Men: " +
    data.counters.communionMen +
    "\n" +
    "Women: " +
    data.counters.communionWomen +
    "\n\n" +
    "TOTAL COMMUNION: " +
    data.totalCommunion;
}

// 9. UPDATE COUNTER DISPLAY

function updateDisplay() {
  counterKeys.forEach((key) => {
    const element = document.getElementById(key);

    if (element) {
      element.textContent = counters[key];
    }
  });

  totalAttendance.textContent = calculateAttendance();
  totalCommunion.textContent = calculateCommunion();

  updateReport();
  updateChart();
  saveCurrent();
}

// 10. TAP-TO-COUNT

document.querySelectorAll(".counter-card").forEach((card) => {
  card.addEventListener("click", function (event) {
    if (event.target.closest(".undo-btn")) return;

    const key = card.dataset.key;

    if (!counterKeys.includes(key)) return;

    counters[key]++;

    updateDisplay();
  });
});

// 11. UNDO COUNTING

document.querySelectorAll(".undo-btn").forEach((button) => {
  button.addEventListener("click", function (event) {
    event.stopPropagation();

    const key = button.dataset.key;

    if (!counterKeys.includes(key)) return;

    if (counters[key] > 0) {
      counters[key]--;
    }

    updateDisplay();
  });
});

// 12. SERVICE DATE CHANGE

serviceDate.addEventListener("change", function () {
  updateDisplay();
});

// 13. SAVE REPORT

saveReportBtn.addEventListener("click", function () {
  if (!serviceDate.value) {
    alert("Please select a service date.");
    return;
  }

  const data = generateReport();

  const existingIndex = history.findIndex((item) => item.date === data.date);

  if (existingIndex !== -1) {
    history[existingIndex] = data;
  } else {
    history.push(data);
  }

  history.sort((a, b) => b.date.localeCompare(a.date));

  saveHistory();
  displayHistory();

  alert("Report saved successfully!");
});

// 14. DISPLAY SAVED REPORTS

function displayHistory() {
  historyList.innerHTML = "";

  if (history.length === 0) {
    historyList.textContent = "No saved reports yet.";
    updateStatisticsCharts();
    return;
  }

  history.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "history-item";

    const heading = document.createElement("h3");
    heading.textContent = "Service Date: " + item.date;

    const attendance = document.createElement("p");
    attendance.textContent = "Total Attendance: " + item.totalAttendance;

    const communion = document.createElement("p");
    communion.textContent = "Total Communion: " + item.totalCommunion;

    const viewButton = document.createElement("button");
    viewButton.className = "view-report-btn";
    viewButton.textContent = "View Report";

    viewButton.addEventListener("click", function () {
      alert(
        "SERVICE DATE: " +
          item.date +
          "\n\n" +
          "GENERAL ATTENDANCE\n" +
          "Men: " +
          item.counters.men +
          "\n" +
          "Women: " +
          item.counters.women +
          "\n" +
          "Children: " +
          item.counters.children +
          "\n" +
          "Visitors: " +
          item.counters.visitors +
          "\n\n" +
          "TOTAL ATTENDANCE: " +
          item.totalAttendance +
          "\n\n" +
          "COMMUNION ATTENDANCE\n" +
          "Men: " +
          item.counters.communionMen +
          "\n" +
          "Women: " +
          item.counters.communionWomen +
          "\n\n" +
          "TOTAL COMMUNION: " +
          item.totalCommunion,
      );
    });

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-report-btn";
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", function () {
      if (!confirm("Are you sure you want to delete this report?")) {
        return;
      }

      history.splice(index, 1);

      saveHistory();
      displayHistory();
    });

    card.appendChild(heading);
    card.appendChild(attendance);
    card.appendChild(communion);
    card.appendChild(viewButton);
    card.appendChild(deleteButton);

    historyList.appendChild(card);
  });

  updateStatisticsCharts();
}

// 15. RESET COUNTERS

resetBtn.addEventListener("click", function () {
  if (!confirm("Are you sure you want to reset all counters?")) {
    return;
  }

  counterKeys.forEach((key) => {
    counters[key] = 0;
  });

  updateDisplay();
});

// 16. DAILY ATTENDANCE CHART

function updateChart() {
  const canvas = document.getElementById("attendanceChart");

  if (!canvas || typeof Chart === "undefined") return;

  const values = [
    counters.men,
    counters.women,
    counters.children,
    counters.visitors,
  ];

  if (attendanceChart) {
    attendanceChart.destroy();
  }

  attendanceChart = new Chart(canvas, {
    type: "bar",

    data: {
      labels: ["Men", "Women", "Children", "Visitors"],

      datasets: [
        {
          label: "Attendance",
          data: values,
          backgroundColor: ["#1746a2", "#b01862", "#b45309", "#087a38"],
        },
      ],
    },

    options: {
      responsive: true,
      maintainAspectRatio: true,

      scales: {
        y: {
          beginAtZero: true,
        },
      },
    },
  });
}

// 17. MONTHLY ATTENDANCE CHART

function updateMonthlyChart() {
  const canvas = document.getElementById("monthlyAttendanceChart");

  if (!canvas || typeof Chart === "undefined") return;

  const selectedYear = Number(monthlyYear.value);

  const monthlyTotals = Array(12).fill(0);

  history.forEach((item) => {
    if (!item.date) return;

    const parts = item.date.split("-");

    const year = Number(parts[0]);
    const month = Number(parts[1]) - 1;

    if (year === selectedYear && month >= 0 && month < 12) {
      monthlyTotals[month] += Number(item.totalAttendance) || 0;
    }
  });

  if (monthlyAttendanceChart) {
    monthlyAttendanceChart.destroy();
  }

  monthlyAttendanceChart = new Chart(canvas, {
    type: "bar",

    data: {
      labels: [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ],

      datasets: [
        {
          label: "Monthly Attendance",
          data: monthlyTotals,
          backgroundColor: "#1746a2",
        },
      ],
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      scales: {
        y: {
          beginAtZero: true,
        },
      },
    },
  });
}

// 18. YEARLY ATTENDANCE CHART

function updateYearlyChart() {
  const canvas = document.getElementById("yearlyAttendanceChart");

  if (!canvas || typeof Chart === "undefined") return;

  const yearlyTotals = {};

  history.forEach((item) => {
    if (!item.date) return;

    const year = item.date.substring(0, 4);

    yearlyTotals[year] =
      (yearlyTotals[year] || 0) + (Number(item.totalAttendance) || 0);
  });

  const years = Object.keys(yearlyTotals).sort();

  const values = years.map((year) => yearlyTotals[year]);

  if (yearlyAttendanceChart) {
    yearlyAttendanceChart.destroy();
  }

  yearlyAttendanceChart = new Chart(canvas, {
    type: "bar",

    data: {
      labels: years,

      datasets: [
        {
          label: "Yearly Attendance",
          data: values,
          backgroundColor: "#087a38",
        },
      ],
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      scales: {
        y: {
          beginAtZero: true,
        },
      },
    },
  });
}

// 19. UPDATE ALL STATISTICS

function updateStatisticsCharts() {
  updateMonthlyChart();
  updateYearlyChart();
}

// 20. MONTHLY YEAR SELECTION

monthlyYear.value = new Date().getFullYear();

monthlyYear.addEventListener("change", function () {
  updateMonthlyChart();
});

// 21. EXPORT BACKUP

exportBtn.addEventListener("click", function () {
  const backup = {
    version: "2.0",
    current: {
      date: serviceDate.value,
      counters: counters,
    },
    history: history,
  };

  const file = new Blob([JSON.stringify(backup, null, 2)], {
    type: "application/json",
  });

  const url = URL.createObjectURL(file);

  const link = document.createElement("a");

  link.href = url;
  link.download = "ChurchCounter2-Backup.json";

  link.click();

  URL.revokeObjectURL(url);
});

// 22. IMPORT BACKUP

importBtn.addEventListener("click", function () {
  backupFile.click();
});

backupFile.addEventListener("change", function () {
  const file = backupFile.files[0];

  if (!file) return;

  const reader = new FileReader();

  reader.onload = function (event) {
    try {
      const backup = JSON.parse(event.target.result);

      if (
        !backup.current ||
        !backup.current.counters ||
        !Array.isArray(backup.history)
      ) {
        throw new Error("Invalid backup format");
      }

      if (
        !confirm(
          "Importing will replace the current Church Counter 2 data. Continue?",
        )
      ) {
        backupFile.value = "";
        return;
      }

      counterKeys.forEach((key) => {
        counters[key] = Math.max(0, Number(backup.current.counters[key]) || 0);
      });

      serviceDate.value = backup.current.date || getToday();

      history = backup.history;

      saveCurrent();
      saveHistory();

      updateDisplay();
      displayHistory();

      alert("Backup imported successfully!");
    } catch (error) {
      alert(
        "Invalid backup file. Please select a valid Church Counter 2 backup.",
      );
    }

    backupFile.value = "";
  };

  reader.readAsText(file);
});

// 23. PDF REPORT GENERATION

pdfReportBtn.addEventListener("click", function () {
  if (!serviceDate.value) {
    alert("Please select a service date first.");
    return;
  }

  if (!window.jspdf || !window.jspdf.jsPDF) {
    alert(
      "PDF library is not available. Check your internet connection and refresh the app.",
    );
    return;
  }

  const data = generateReport();

  const { jsPDF } = window.jspdf;

  const pdf = new jsPDF();

  pdf.setFontSize(20);
  pdf.setTextColor(18, 59, 50);

  pdf.text("CHURCH ATTENDANCE REPORT", 105, 25, {
    align: "center",
  });

  pdf.setFontSize(12);
  pdf.setTextColor(60, 60, 60);

  pdf.text("Service Date: " + data.date, 20, 40);

  pdf.setFontSize(15);
  pdf.setTextColor(23, 70, 162);

  pdf.text("GENERAL ATTENDANCE", 20, 55);

  pdf.setFontSize(12);
  pdf.setTextColor(40, 40, 40);

  pdf.text("Men: " + data.counters.men, 25, 68);
  pdf.text("Women: " + data.counters.women, 25, 78);
  pdf.text("Children: " + data.counters.children, 25, 88);
  pdf.text("Visitors: " + data.counters.visitors, 25, 98);

  pdf.setFontSize(13);
  pdf.setTextColor(8, 122, 56);

  pdf.text("TOTAL ATTENDANCE: " + data.totalAttendance, 20, 113);

  pdf.setFontSize(15);
  pdf.setTextColor(176, 24, 98);

  pdf.text("COMMUNION ATTENDANCE", 20, 135);

  pdf.setFontSize(12);
  pdf.setTextColor(40, 40, 40);

  pdf.text("Men: " + data.counters.communionMen, 25, 148);
  pdf.text("Women: " + data.counters.communionWomen, 25, 158);

  pdf.setFontSize(13);
  pdf.setTextColor(86, 50, 138);

  pdf.text("TOTAL COMMUNION: " + data.totalCommunion, 20, 173);

  pdf.setFontSize(9);
  pdf.setTextColor(120, 120, 120);

  pdf.text("Generated by Church Counter 2.0", 105, 285, {
    align: "center",
  });

  pdf.save("ChurchCounter2-Report-" + data.date + ".pdf");
});

// 24. INITIALIZE APPLICATION

loadCurrent();
loadHistory();

if (!serviceDate.value) {
  serviceDate.value = getToday();
}

updateDisplay();
displayHistory();
saveCurrent();
