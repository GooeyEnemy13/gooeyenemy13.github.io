document.querySelectorAll('.star-rating').forEach(function (box) {
  var qName = box.dataset.name;
  for (var i = 10; i >= 1; i--) {
    var id = qName + '-' + i;
    box.insertAdjacentHTML(
      'beforeend',
      '<input type="radio" name="' + qName + '" id="' + id + '" value="' + i + '" required>' +
      '<label for="' + id + '" title="' + i + '">★</label>'
    );
  }
});



const statuses = ["Planuojama", "Mokomasi", "Atlikta"];

const skills = [
  { name: "Energijos kaupimo sistemos (BESS)", status: "Planuojama", xp: 60 },
  { name: "Elektromobilių įkrovimo infrastruktūra", status: "Planuojama", xp: 30 },
  { name: "Python automatizavimui", status: "Mokomasi", xp: 40 },
  { name: "ETAP tinklų modeliavimas", status: "Mokomasi", xp: 50 },
  { name: "Elektros schemų projektavimas (AutoCAD Electrical)", status: "Atlikta", xp: 80 },
  { name: "PLC programavimas (Siemens)", status: "Atlikta", xp: 70 },
  { name: "Žemosios įtampos tinklų projektavimas", status: "Atlikta", xp: 60 },
  { name: "Techninės dokumentacijos rengimas", status: "Atlikta", xp: 20 }
];

const STORAGE_KEY = "skillStatuses";

function loadStatuses() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved) return;
    skills.forEach(s => {
      if (statuses.includes(saved[s.name])) s.status = saved[s.name];
    });
  } catch (e) {}
}

function saveStatuses() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(Object.fromEntries(skills.map(s => [s.name, s.status])))
  );
}

loadStatuses();

const levels = [
  { level: 1, min: 0,   rank: "Pradedantysis" },
  { level: 2, min: 50,  rank: "Praktikantas" },
  { level: 3, min: 150, rank: "Specialistas" },
  { level: 4, min: 300, rank: "Profesionalas" }
];

function renderCards() {
  statuses.forEach(s => {
    document.getElementById("col-" + s).innerHTML = "";
    document.getElementById("count-" + s).textContent =
      skills.filter(k => k.status === s).length;
  });

  skills.forEach((skill, i) => {
    const card = document.createElement("article");
    card.className = "kb-card";
    card.innerHTML = `
      <h4>${skill.name}</h4>
      <div class="kb-card-meta">
        <select data-index="${i}">
          ${statuses.map(s => `<option value="${s}" ${s === skill.status ? "selected" : ""}>${s}</option>`).join("")}
        </select>
        <span class="kb-xp">${skill.xp} XP</span>
      </div>`;
    card.querySelector("select").addEventListener("change", e => {
      skills[i].status = e.target.value;
      updateAll();
    });
    document.getElementById("col-" + skill.status).appendChild(card);
  });
}

function updateProgress() {
  const xp = skills.filter(s => s.status === "Atlikta").reduce((sum, s) => sum + s.xp, 0);
  let idx = 0;
  levels.forEach((l, i) => { if (xp >= l.min) idx = i; });
  const cur = levels[idx];
  const next = levels[idx + 1];

  document.getElementById("kb-xp").textContent = xp + " XP";
  document.getElementById("kb-level").textContent = cur.level;
  document.getElementById("kb-rank").textContent = cur.rank;

  let percent = 100;
  if (next) {
    percent = Math.round((xp - cur.min) / (next.min - cur.min) * 100);
    document.getElementById("kb-progress-label").textContent =
      `Pažanga iki ${next.level} lygio (${next.rank})`;
    document.getElementById("kb-progress-xp").textContent = `${xp} / ${next.min} XP`;
  } else {
    document.getElementById("kb-progress-label").textContent = "Pasiektas aukščiausias lygis";
    document.getElementById("kb-progress-xp").textContent = `${xp} XP`;
  }
  const fill = document.getElementById("kb-bar-fill");
  fill.style.width = percent + "%";
  fill.textContent = percent + "%";
}

function updateStats() {
  const total = skills.length;
  const done = skills.filter(s => s.status === "Atlikta").length;
  document.getElementById("kb-total").textContent = total;
  document.getElementById("kb-done-count").textContent = done;
  document.getElementById("kb-done-percent").textContent =
    Math.round(done / total * 100) + "%";
}

function updateAll() {
  renderCards();
  updateProgress();
  updateStats();
  saveStatuses();
}


if (document.getElementById('kanban')) updateAll();


const form = document.getElementById('contactForm');
const result = document.getElementById('result');
const submitBtn = form.querySelector('button[type="submit"]');
const clearBtn = document.getElementById('clearBtn');

const labels = {
  vardas: 'Vardas',
  pavarde: 'Pavardė',
  email: 'El. paštas',
  titulas: 'Titulas',
  telefonas: 'Tel. numeris',
  adresas: 'Adresas',
  q1: '1 klausimas',
  q2: '2 klausimas',
  q3: '3 klausimas',
  zinute: 'Žinutė'
};

const fields = Object.keys(labels);
const touched = new Set();

function getError(name) {
  const value = form.elements[name].value.trim();

  if (value === '') return 'Šis laukas privalomas';

  if (name === 'vardas' || name === 'pavarde') {
    if (!/^\p{L}+$/u.test(value)) return 'Leidžiamos tik raidės';
  }
  if (name === 'email') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Neteisingas el. pašto formatas';
  }
  if (name === 'telefonas') {
    if (!/^\+370 6\d{2} \d{5}$/.test(value)) return 'Formatas: +370 6xx xxxxx';
  }
  if (name === 'q1' || name === 'q2' || name === 'q3') {
    const n = Number(value);
    if (!(n >= 1 && n <= 10)) return 'Pasirinkite įvertinimą nuo 1 iki 10';
  }
  return '';
}

function showError(name, error) {
  document.getElementById('err-' + name).textContent = error;
  const el = form.elements[name];
  if (el instanceof HTMLElement) {
    el.classList.toggle('is-invalid', error !== '');
  }
}

function update() {
  let allValid = true;
  fields.forEach(function (name) {
    const error = getError(name);
    if (error) allValid = false;
    showError(name, touched.has(name) ? error : '');
  });
  submitBtn.disabled = !allValid;
}

function formatPhone(input) {
  let digits = input.value.replace(/\D/g, '');
  if (input.value.startsWith('+370')) digits = digits.slice(3);
  digits = digits.slice(0, 8);

  if (digits === '') { input.value = ''; return; }

  let formatted = '+370 ' + digits.slice(0, 3);
  if (digits.length > 3) formatted += ' ' + digits.slice(3);
  input.value = formatted;
}

form.addEventListener('input', function (event) {
  const field = event.target;
  if (field.name === 'telefonas') formatPhone(field);
  touched.add(field.name);
  update();
});

form.addEventListener('submit', function (event) {
  event.preventDefault();
  if (submitBtn.disabled) return;

  const data = Object.fromEntries(new FormData(form));
  console.log(data);

  result.innerHTML = '';
  for (const key in data) {
    const p = document.createElement('p');
    p.textContent = labels[key] + ': ' + data[key];
    result.appendChild(p);
  }

  const avg = (Number(data.q1) + Number(data.q2) + Number(data.q3)) / 3;
  const p = document.createElement('p');
  p.textContent = data.vardas + ' ' + data.pavarde + ': ' + avg.toFixed(2);
  result.appendChild(p);
});

clearBtn.addEventListener('click', function () {
  form.reset();
  result.innerHTML = '';
  touched.clear();
  update();
});

update();

