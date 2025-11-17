// FIREBASE SETUP
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  fetchSignInMethodsForEmail,
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyADae4lQxSEwbVakZY-h6ym8iCUkVVdbM0",
  authDomain: "runalyticsstemposium.firebaseapp.com",
  projectId: "runalyticsstemposium",
  storageBucket: "runalyticsstemposium.firebasestorage.app",
  messagingSenderId: "149435688833",
  appId: "1:149435688833:web:e1215b896a85c918eb2a80",
  measurementId: "G-PC2WDX7NE3"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// ELEMENTS
const message = document.getElementById("message");
const signUpBtn = document.getElementById("signUpBtn");
const signInBtn = document.getElementById("signInBtn");
const addBtn = document.getElementById("addBtn");
const homeAddBtn = document.getElementById("homeAddBtn");
const dateDisplay = document.getElementById("selectedDateDisplay");

// SIGN UP
if (signUpBtn) {
  signUpBtn.addEventListener("click", async () => {
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;

    try {
      const methods = await fetchSignInMethodsForEmail(auth, email);
      if (methods.length > 0) {
        message.textContent = "⚠️ Account already exists. Please log in.";
        return;
      }

      const userCred = await createUserWithEmailAndPassword(auth, email, password);
      localStorage.setItem("currentUID", userCred.user.uid);

      message.style.color = "green";
      message.textContent = "✅ Account created! Redirecting...";
      setTimeout(() => (window.location.href = "runreport.html"), 1500);
    } catch (error) {
      message.textContent = error.message;
    }
  });
}

// LOGIN
if (signInBtn) {
  signInBtn.addEventListener("click", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;

    if (!email || !password) {
      message.textContent = "⚠️ Please enter both email and password.";
      message.style.color = "red";
      return;
    }

    try {
      const userCred = await signInWithEmailAndPassword(auth, email, password);
      localStorage.setItem("currentUID", userCred.user.uid);

      message.style.color = "green";
      message.textContent = "✅ Logged in! Redirecting...";
      setTimeout(() => (window.location.href = "runreport.html"), 1500);
    } catch (error) {
      if (error.code === "auth/user-not-found") {
        message.textContent = "⚠️ No account found. Please sign up.";
      } else if (error.code === "auth/wrong-password") {
        message.textContent = "⚠️ Incorrect password.";
      } else {
        message.textContent = "⚠️ " + error.message;
      }
      message.style.color = "red";
    }
  });
}

// RUN DATA HELPERS
function getCurrentUID() {
  return localStorage.getItem("currentUID");
}

function getUserRunData(uid) {
  return JSON.parse(localStorage.getItem(`runData_${uid}`)) || {
    dates: [],
    miles: [],
    heartRates: [],
    vo2max: [],
    pace: [],
    rpe: [],
    time: [],
  };
}

//  Sort by date before saving
function saveUserRunData(uid, data) {
  const combined = data.dates.map((date, i) => ({
    date: new Date(date),
    dateStr: date,
    miles: data.miles[i],
    heartRate: data.heartRates[i],
    vo2max: data.vo2max[i],
    pace: data.pace[i],
    rpe: data.rpe[i],
    time: data.time[i],
  }));

  combined.sort((a, b) => a.date - b.date); // oldest → newest

  data.dates = combined.map((r) => r.dateStr);
  data.miles = combined.map((r) => r.miles);
  data.heartRates = combined.map((r) => r.heartRate);
  data.vo2max = combined.map((r) => r.vo2max);
  data.pace = combined.map((r) => r.pace);
  data.rpe = combined.map((r) => r.rpe);
  data.time = combined.map((r) => r.time);

  localStorage.setItem(`runData_${uid}`, JSON.stringify(data));
  window.dispatchEvent(new Event("runDataUpdated"));
}

// ADD RUN (Runreport Page)
if (addBtn) {
  addBtn.addEventListener("click", () => {
    const uid = getCurrentUID();
    if (!uid) return alert("⚠️ Not logged in!");

    const dateInput = prompt("Enter the date of this run (MM/DD/YYYY):");
    if (!dateInput) return alert("❌ Date is required!");

    const date = new Date(dateInput);
    if (isNaN(date.getTime())) return alert("❌ Invalid date format!");

    const formattedDate = date.toLocaleDateString("en-US");

    const miles = prompt("Miles run:");
    const heartRate = prompt("Heart rate (bpm):");
    const vo2max = prompt("VO₂ Max:");
    const pace = prompt("Pace:");
    const rpe = prompt("RPE (1-10):");
    const time = prompt("Time:");

    if (!miles || !heartRate || !vo2max || !pace || !rpe || !time)
      return alert("❌ Please fill all fields!");

    const data = getUserRunData(uid);
    data.dates.push(formattedDate);
    data.miles.push(parseFloat(miles));
    data.heartRates.push(parseFloat(heartRate));
    data.vo2max.push(parseFloat(vo2max));
    data.pace.push(parseFloat(pace));
    data.rpe.push(parseFloat(rpe));
    data.time.push(parseFloat(time));

    saveUserRunData(uid, data);
    alert("✅ Run data saved for " + formattedDate);
  });
}

// HOME PAGE DUPLICATE BUTTONS 
if (homeAddBtn) {
  homeAddBtn.addEventListener("click", () => {
    const uid = getCurrentUID();
    if (!uid) return alert("⚠️ Not logged in!");

    const dateInput = prompt("Enter the date of this run (MM/DD/YYYY):");
    if (!dateInput) return alert("❌ Date required!");

    const date = new Date(dateInput);
    if (isNaN(date.getTime())) return alert("❌ Invalid date!");

    const formattedDate = date.toLocaleDateString("en-US");

    const miles = prompt("Miles run:");
    const heartRate = prompt("Heart rate:");
    const vo2max = prompt("VO₂ Max:");
    const pace = prompt("Pace:");
    const rpe = prompt("RPE (1-10):");
    const time = prompt("Time:");

    if (!miles || !heartRate || !vo2max || !pace || !rpe || !time)
      return alert("❌ Please fill all fields!");

    const data = getUserRunData(uid);
    data.dates.push(formattedDate);
    data.miles.push(parseFloat(miles));
    data.heartRates.push(parseFloat(heartRate));
    data.vo2max.push(parseFloat(vo2max));
    data.pace.push(parseFloat(pace));
    data.rpe.push(parseFloat(rpe));
    data.time.push(parseFloat(time));
    saveUserRunData(uid, data);

    if (dateDisplay) {
      dateDisplay.textContent = `📅 Selected Run Date: ${formattedDate}`;
      dateDisplay.style.textAlign = "center";
      dateDisplay.style.fontWeight = "bold";
      dateDisplay.style.fontSize = "1.2em";
      dateDisplay.style.marginTop = "1em";
    }

    const newBtn = document.createElement("button");
    newBtn.textContent = formattedDate;
    newBtn.style.display = "inline-block";
    newBtn.style.textAlign = "center";
    newBtn.style.justifyContent = "center";
    newBtn.style.alignItems = "center";
    newBtn.style.margin = "5px";
    newBtn.style.padding = "10px 14px";
    newBtn.style.fontWeight = "bold";
    newBtn.style.borderRadius = "8px";
    newBtn.style.minWidth = "120px";
    newBtn.style.boxShadow = "0 2px 4px rgba(0,0,0,0.15)";
    newBtn.style.cursor = "pointer";
    newBtn.style.transition = "transform 0.2s";
    newBtn.addEventListener("mouseenter", () => (newBtn.style.transform = "scale(1.05)"));
    newBtn.addEventListener("mouseleave", () => (newBtn.style.transform = "scale(1)"));
    newBtn.addEventListener("click", () => {
      alert(
        `Run on ${formattedDate}:\nMiles: ${miles}\nHeart Rate: ${heartRate}\nVO₂ Max: ${vo2max}\nPace: ${pace}\nRPE: ${rpe}\nTime: ${time}`
      );
    });
    document.body.appendChild(newBtn);
  });
}

// PROGRESS PAGE CHARTS
document.addEventListener("DOMContentLoaded", () => {
  const chartsContainer = document.getElementById("chartsContainer");
  if (!chartsContainer) return;

  function loadAndRenderCharts() {
    const uid = getCurrentUID();
    if (!uid) return;

    const runData = getUserRunData(uid);
    if (!runData.dates.length) {
      chartsContainer.innerHTML = "<p style='color:red; text-align:center;'>No run data available.</p>";
      return;
    }

    chartsContainer.innerHTML = `
      <canvas id="milesChart"></canvas>
      <canvas id="heartRateChart"></canvas>
      <canvas id="vo2maxChart"></canvas>
      <canvas id="paceChart"></canvas>
      <canvas id="rpeChart"></canvas>
      <canvas id="timeChart"></canvas>
    `;

    function createChart(ctxId, label, data, color) {
      const ctx = document.getElementById(ctxId);
      new Chart(ctx, {
        type: "line",
        data: {
          labels: runData.dates,
          datasets: [{ label, data, borderColor: color, fill: false, tension: 0.3 }],
        },
        options: {
          responsive: true,
          scales: {
            x: { title: { display: true, text: "Date" } },
            y: { beginAtZero: true, title: { display: true, text: label } },
          },
        },
      });
    }

    createChart("milesChart", "Miles Run", runData.miles, "#1f77b4");
    createChart("heartRateChart", "Heart Rate", runData.heartRates, "#d62728");
    createChart("vo2maxChart", "VO₂ Max", runData.vo2max, "#ff7f0e");
    createChart("paceChart", "Pace", runData.pace, "#2ca02c");
    createChart("rpeChart", "RPE", runData.rpe, "#9467bd");
    createChart("timeChart", "Time", runData.time, "#000000");
  }

  loadAndRenderCharts();
  window.addEventListener("runDataUpdated", loadAndRenderCharts);
});
