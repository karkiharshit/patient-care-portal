const $ = (id) => document.getElementById(id);

// Sample data only. Ranges are simplified adult resting values.
const patients = [
  { name: "Patient A", heart: 72, systolic: 118, diastolic: 76, temp: 36.8, oxygen: 98 },
  { name: "Patient B", heart: 112, systolic: 146, diastolic: 94, temp: 38.4, oxygen: 93 },
];

function showVitals() {
  const p = patients[$("patient").value];
  const cards = [
    ["Heart rate", p.heart + " bpm", p.heart < 60 || p.heart > 100],
    ["Blood pressure", p.systolic + "/" + p.diastolic, p.systolic < 90 || p.systolic >= 140 || p.diastolic < 60 || p.diastolic >= 90],
    ["Temperature", p.temp + " °C", p.temp < 36 || p.temp >= 38],
    ["Oxygen (SpO₂)", p.oxygen + "%", p.oxygen < 95],
  ];
  $("vitals").innerHTML = cards.map(([label, value, bad]) =>
    `<div class="card ${bad ? "alert" : ""}">${label}<strong>${value}</strong>${bad ? "Out of range" : "Within range"}</div>`
  ).join("");
}

patients.forEach((p, i) => $("patient").add(new Option(p.name, i)));
$("patient").addEventListener("change", showVitals);
showVitals();

// Appointments are saved in the browser
let appointments = [];
try { appointments = JSON.parse(localStorage.getItem("appointments")) || []; } catch (e) {}

function save() {
  try { localStorage.setItem("appointments", JSON.stringify(appointments)); } catch (e) {}
}

function showAppointments() {
  $("list").innerHTML = "";
  if (!appointments.length) $("list").textContent = "No appointments yet. Book one above.";
  appointments.forEach((a, i) => {
    const li = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = `${a.name}: ${a.doctor}, ${a.date} at ${a.time}`;
    const cancel = document.createElement("button");
    cancel.textContent = "Cancel";
    cancel.onclick = () => { appointments.splice(i, 1); save(); showAppointments(); };
    li.append(text, cancel);
    $("list").append(li);
  });
}

// Block past dates (local time)
const now = new Date();
$("date").min = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const a = {};
  ["name", "phone", "doctor", "date", "time"].forEach((id) => (a[id] = $(id).value.trim()));
  if (a.name.length < 2) { $("message").textContent = "Enter your name."; return; }
  if (new Date(`${a.date}T${a.time}`) < new Date()) { $("message").textContent = "That time has passed. Choose a later one."; return; }
  const taken = appointments.some((x) => x.doctor === a.doctor && x.date === a.date && x.time === a.time);
  if (taken) { $("message").textContent = "That slot is taken. Choose another time."; return; }
  appointments.push(a);
  save();
  showAppointments();
  e.target.reset();
  $("message").textContent = "Appointment booked.";
});

$("theme").addEventListener("click", () => {
  const dark = document.body.classList.toggle("dark");
  $("theme").textContent = dark ? "Light mode" : "Dark mode";
});

showAppointments();
