// === DE SCHAT VAN PROFESSOR KNOEST - SPEL ENGINE ===

const PUZZLES = [
  {
    id: 1,
    titel: "Het Rekenraadsel",
    icoon: "🧮",
    antwoord: "7",
    hint: "12 min 5 is..."
  },
  {
    id: 2,
    titel: "Tel de Emoji's",
    icoon: "🌙",
    antwoord: "5",
    hint: "Tel ze één voor één!"
  },
  {
    id: 3,
    titel: "Het Geheugenspel",
    icoon: "🧠",
    antwoord: null, // dynamic
    hint: "Probeer te onthouden waar elk figuurtje staat!"
  },
  {
    id: 4,
    titel: "De Woordzoeker",
    icoon: "🔤",
    antwoord: "STER",
    hint: "Begin bij de letter S en lees verder!"
  },
  {
    id: 5,
    titel: "Het Doolhof",
    icoon: "🏰",
    antwoord: "VRIJ",
    hint: "Klik van het gele punt naar het groene punt!"
  },
  {
    id: 6,
    titel: "Schaduw Match",
    icoon: "👤",
    antwoord: null, // dynamic
    hint: "Let op de vorm van elk figuurtje!"
  },
  {
    id: 7,
    titel: "De Cijferreeks",
    icoon: "🔢",
    antwoord: "8",
    hint: "Tel steeds 2 op!"
  }
];

let huidigePuzzel = 0;
let opgelost = [false, false, false, false, false, false, false];
let memoryAntwoord = "";
let schaduwAntwoord = "";
let mazeOpgelost = false;

// === NAVIGATION ===
function startSpel() {
  huidigePuzzel = 0;
  opgelost = [false, false, false, false, false, false, false];
  toonPuzzel(0);
}

function toonPuzzel(index) {
  huidigePuzzel = index;
  const p = PUZZLES[index];
  const container = document.getElementById('spel-container');
  
  // Update progress
  const progress = document.getElementById('progress-fill');
  const progressText = document.getElementById('progress-text');
  const solved = opgelost.filter(Boolean).length;
  progress.style.width = `${(solved / 7) * 100}%`;
  progressText.textContent = `Puzzel ${index + 1} van 7 — ${solved} opgelost`;

  // Update nav dots
  document.querySelectorAll('.puzzle-dot').forEach((dot, i) => {
    dot.classList.remove('active');
    if (i === index) dot.classList.add('active');
    if (opgelost[i]) {
      dot.classList.add('solved');
      dot.innerHTML = '✓';
    } else {
      dot.classList.remove('solved');
      dot.innerHTML = i + 1;
    }
  });

  // Render puzzle
  container.innerHTML = '';
  container.appendChild(renderPuzzel(index));
}

function renderPuzzel(index) {
  const card = document.createElement('div');
  card.className = 'card';
  card.id = 'puzzel-card';

  let html = `<h2>${PUZZLES[index].icoon} ${PUZZLES[index].titel}</h2>`;
  
  if (opgelost[index]) {
    html += `<div class="feedback correct">✅ Je hebt deze puzzel al opgelost!</div>`;
    html += `<div style="text-align:center; margin-top:15px;">`;
    if (index < 6) {
      html += `<button class="btn btn-primary btn-small" onclick="toonPuzzel(${index + 1})">Volgende puzzel →</button>`;
    } else {
      html += `<button class="btn btn-success btn-small" onclick="toonEindscherm()">🏆 Bekijk je beloning!</button>`;
    }
    html += `</div>`;
    card.innerHTML = html;
    return card;
  }

  switch(index) {
    case 0: html += renderP1(); break;
    case 1: html += renderP2(); break;
    case 2: html += renderP3(); break;
    case 3: html += renderP4(); break;
    case 4: html += renderP5(); break;
    case 5: html += renderP6(); break;
    case 6: html += renderP7(); break;
  }

  card.innerHTML = html;
  
  // Init interactive puzzles after DOM insert
  setTimeout(() => {
    if (index === 2) initMemory();
    if (index === 4) initMaze();
    if (index === 5) initSchaduw();
  }, 50);

  return card;
}

// === PUZZEL 1: REKENRAADSEL ===
function renderP1() {
  return `
    <div class="puzzle-text">
      Professor Knoest had <strong>12 bollen ijs</strong>. 🍦<br>
      Hij gaf er <strong>5</strong> aan zijn kat. 🐱<br><br>
      Hoeveel bollen had hij nog over?
    </div>
    <input type="number" class="input-groot" id="p1-input" placeholder="Typ je antwoord..." min="0" max="99" onkeydown="if(event.key==='Enter')checkP1()">
    <div style="text-align:center">
      <button class="btn btn-primary btn-small" onclick="checkP1()">Controleer 🔍</button>
    </div>
    <div id="p1-feedback" class="feedback"></div>
    ${renderHint(0)}
  `;
}

function checkP1() {
  const val = document.getElementById('p1-input').value.trim();
  checkAntwoord(0, val);
}

// === PUZZEL 2: EMOJI REBUS ===
function renderP2() {
  return `
    <div class="puzzle-text">
      Tel alle manen en sterren!<br>
      Geef het <strong>totaal</strong> als antwoord.
    </div>
    <div class="puzzle-emoji">
      🌙 ⭐ 🌙 ⭐ 🌙
    </div>
    <div class="puzzle-text" style="color: rgba(255,255,255,0.6); font-size:1em;">
      ( 🌙 = maan &nbsp; ⭐ = ster )
    </div>
    <input type="number" class="input-groot" id="p2-input" placeholder="Hoeveel?" min="0" max="99" onkeydown="if(event.key==='Enter')checkP2()">
    <div style="text-align:center">
      <button class="btn btn-primary btn-small" onclick="checkP2()">Controleer 🔍</button>
    </div>
    <div id="p2-feedback" class="feedback"></div>
    ${renderHint(1)}
  `;
}

function checkP2() {
  const val = document.getElementById('p2-input').value.trim();
  checkAntwoord(1, val);
}

// === PUZZEL 3: GEHEUGENSPEL ===
let memoryEmojis = [];
let memoryShown = false;
let memoryPhase = 'show'; // 'show' or 'answer'

function renderP3() {
  memoryEmojis = [];
  memoryShown = false;
  memoryPhase = 'show';
  
  // Pick 4 random emojis
  const allEmojis = ['🐶', '🐱', '🐸', '🦊', '🦁', '🐼', '🐨', '🦋', '🐢', '🐙', '🦄', '🐝', '🐬', '🦜', '🦀'];
  const shuffled = allEmojis.sort(() => Math.random() - 0.5);
  memoryEmojis = shuffled.slice(0, 4);
  memoryAntwoord = memoryEmojis[1]; // position 2 (index 1)

  return `
    <div class="puzzle-text">
      Onthoud de volgorde van deze 4 figuurtjes!<br>
      Je hebt <strong>3 seconden</strong>... ⏱️
    </div>
    <div class="memory-grid" id="memory-display">
      ${memoryEmojis.map((e, i) => `<div class="memory-card" id="mc-${i}">${e}</div>`).join('')}
    </div>
    <div style="text-align:center">
      <button class="btn btn-primary btn-small" id="memory-start-btn" onclick="startMemoryTimer()">Start! 👀</button>
    </div>
    <div id="memory-question" style="display:none;">
      <div class="puzzle-text" style="margin-top:20px;">
        Welke emoji stond op <strong>positie 2</strong> (tweede van links)?
      </div>
      <div class="option-grid" id="memory-options"></div>
    </div>
    <div id="p3-feedback" class="feedback"></div>
    ${renderHint(2)}
  `;
}

function startMemoryTimer() {
  const btn = document.getElementById('memory-start-btn');
  btn.style.display = 'none';
  
  // Show for 3 seconds
  memoryPhase = 'show';
  setTimeout(() => {
    // Hide all
    for (let i = 0; i < 4; i++) {
      document.getElementById(`mc-${i}`).classList.add('hidden');
      document.getElementById(`mc-${i}`).textContent = '';
    }
    
    // Show options
    setTimeout(() => {
      const qDiv = document.getElementById('memory-question');
      qDiv.style.display = 'block';
      
      const optionsDiv = document.getElementById('memory-options');
      const shuffled = [...memoryEmojis].sort(() => Math.random() - 0.5);
      optionsDiv.innerHTML = shuffled.map(e => 
        `<button class="option-btn" onclick="checkMemoryAnswer('${e}', this)">${e}</button>`
      ).join('');
    }, 300);
  }, 3000);
}

function checkMemoryAnswer(emoji, btn) {
  if (emoji === memoryAntwoord) {
    btn.classList.add('correct');
    opgelost[2] = true;
    showFeedback('p3-feedback', true, 'Goed geheugen! Slot 3 ontgrendeld! 🔓');
    updateNav();
    setTimeout(() => toonPuzzel(2), 1500);
  } else {
    btn.classList.add('wrong');
    showFeedback('p3-feedback', false, 'Niet helemaal! Probeer opnieuw...');
    setTimeout(() => btn.classList.remove('wrong'), 1000);
  }
}

// === PUZZEL 4: WOORDZOEKER ===
function renderP4() {
  // Grid met verborgen woord STER
  // S T E R verspreid in een grid
  const grid = [
    ['K', 'P', 'M', 'A', 'L'],
    ['X', 'S', 'T', 'E', 'R'],
    ['B', 'V', 'O', 'N', 'D'],
    ['G', 'H', 'I', 'J', 'F'],
    ['W', 'Q', 'Z', 'C', 'U']
  ];

  return `
    <div class="puzzle-text">
      Zoek het <strong>verstopte woord</strong> in het grid!<br>
      Het woord heeft 4 letters: <strong>S _ _ _</strong>
    </div>
    <div class="cijfer-grid" style="grid-template-columns: repeat(5, 1fr); font-family: 'Courier New', monospace; font-size: 1.3em; font-weight: bold;">
      ${grid.flat().map(l => `<div class="cijfer-item" style="cursor:default;">${l}</div>`).join('')}
    </div>
    <input type="text" class="input-groot" id="p4-input" placeholder="Typ het woord..." maxlength="10" style="text-transform:uppercase;" onkeydown="if(event.key==='Enter')checkP4()">
    <div style="text-align:center">
      <button class="btn btn-primary btn-small" onclick="checkP4()">Controleer 🔍</button>
    </div>
    <div id="p4-feedback" class="feedback"></div>
    ${renderHint(3)}
  `;
}

function checkP4() {
  const val = document.getElementById('p4-input').value.trim().toUpperCase();
  checkAntwoord(3, val);
}

// === PUZZEL 5: DOOLHOF ===
function renderP5() {
  mazeOpgelost = false;
  return `
    <div class="puzzle-text">
      Help Professor Knoest door het doolhof!<br>
      Klik op het <strong>groene pad</strong> om van start naar finish te gaan.
    </div>
    <div class="maze-container">
      <canvas id="maze-canvas" width="300" height="300"></canvas>
    </div>
    <div class="puzzle-text" style="font-size:1em; color:rgba(255,255,255,0.6);">
      Klik op het gele punt (linksboven) en sleep naar het groene punt (rechtsonder).
    </div>
    <div id="p5-feedback" class="feedback"></div>
    ${renderHint(4)}
  `;
}

function initMaze() {
  const canvas = document.getElementById('maze-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = 300, h = 300;
  const cellSize = 50;
  const cols = w / cellSize;
  const rows = h / cellSize;

  // Simple maze (0=wall, 1=path)
  const maze = [
    [1,0,1,1,1,0],
    [1,0,1,0,1,0],
    [1,1,1,0,1,1],
    [0,0,1,0,0,1],
    [1,1,1,1,1,1],
    [0,0,1,0,0,1]
  ];

  let currentPos = {x: 0, y: 0};
  let path = [{x:0, y:0}];
  let dragging = false;

  function drawMaze() {
    ctx.clearRect(0, 0, w, h);
    
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const px = x * cellSize;
        const py = y * cellSize;
        
        if (maze[y][x] === 0) {
          ctx.fillStyle = '#1a1a2e';
        } else {
          ctx.fillStyle = '#2a2a4e';
        }
        ctx.fillRect(px, py, cellSize - 1, cellSize - 1);
      }
    }

    // Draw path
    ctx.strokeStyle = 'rgba(255,217,61,0.5)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    if (path.length > 1) {
      ctx.beginPath();
      ctx.moveTo(path[0].x * cellSize + cellSize/2, path[0].y * cellSize + cellSize/2);
      for (let i = 1; i < path.length; i++) {
        ctx.lineTo(path[i].x * cellSize + cellSize/2, path[i].y * cellSize + cellSize/2);
      }
      ctx.stroke();
    }

    // Start (yellow)
    ctx.fillStyle = '#FFD93D';
    ctx.beginPath();
    ctx.arc(cellSize/2, cellSize/2, 15, 0, Math.PI*2);
    ctx.fill();

    // End (green)
    ctx.fillStyle = '#6BCB77';
    ctx.beginPath();
    ctx.arc((cols-1)*cellSize + cellSize/2, (rows-1)*cellSize + cellSize/2, 15, 0, Math.PI*2);
    ctx.fill();

    // Current position indicator
    if (dragging || path.length > 1) {
      ctx.fillStyle = 'rgba(255,140,66,0.8)';
      ctx.beginPath();
      ctx.arc(currentPos.x * cellSize + cellSize/2, currentPos.y * cellSize + cellSize/2, 10, 0, Math.PI*2);
      ctx.fill();
    }
  }

  function getCell(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = w / rect.width;
    const scaleY = h / rect.height;
    const x = Math.floor((e.clientX - rect.left) * scaleX / cellSize);
    const y = Math.floor((e.clientY - rect.top) * scaleY / cellSize);
    return {x: Math.max(0, Math.min(cols-1, x)), y: Math.max(0, Math.min(rows-1, y))};
  }

  function isAdjacent(a, b) {
    return (Math.abs(a.x - b.x) + Math.abs(a.y - b.y)) === 1;
  }

  canvas.addEventListener('mousedown', (e) => {
    const cell = getCell(e);
    if (cell.x === 0 && cell.y === 0) {
      dragging = true;
      currentPos = {x:0, y:0};
      path = [{x:0, y:0}];
      drawMaze();
    }
  });

  canvas.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    const cell = getCell(e);
    if (maze[cell.y][cell.x] === 1 && isAdjacent(currentPos, cell)) {
      // Check not going back
      const lastInPath = path.length > 1 ? path[path.length - 2] : null;
      if (!lastInPath || !(lastInPath.x === cell.x && lastInPath.y === cell.y)) {
        currentPos = cell;
        path.push({...cell});
        drawMaze();
        
        // Check finish
        if (cell.x === cols-1 && cell.y === rows-1) {
          dragging = false;
          mazeOpgelost = true;
          opgelost[4] = true;
          showFeedback('p5-feedback', true, 'Je hebt het doolhof opgelost! Slot 5 ontgrendeld! 🔓');
          updateNav();
          setTimeout(() => toonPuzzel(4), 1500);
        }
      }
    }
  });

  canvas.addEventListener('mouseup', () => {
    if (dragging && !mazeOpgelost) {
      dragging = false;
      currentPos = {x:0, y:0};
      path = [{x:0, y:0}];
      drawMaze();
    }
  });

  // Touch support
  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const cell = getCell(touch);
    if (cell.x === 0 && cell.y === 0) {
      dragging = true;
      currentPos = {x:0, y:0};
      path = [{x:0, y:0}];
      drawMaze();
    }
  });

  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (!dragging) return;
    const touch = e.touches[0];
    const cell = getCell(touch);
    if (maze[cell.y][cell.x] === 1 && isAdjacent(currentPos, cell)) {
      const lastInPath = path.length > 1 ? path[path.length - 2] : null;
      if (!lastInPath || !(lastInPath.x === cell.x && lastInPath.y === cell.y)) {
        currentPos = cell;
        path.push({...cell});
        drawMaze();
        if (cell.x === cols-1 && cell.y === rows-1) {
          dragging = false;
          mazeOpgelost = true;
          opgelost[4] = true;
          showFeedback('p5-feedback', true, 'Je hebt het doolhof opgelost! Slot 5 ontgrendeld! 🔓');
          updateNav();
          setTimeout(() => toonPuzzel(4), 1500);
        }
      }
    }
  });

  canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    if (dragging && !mazeOpgelost) {
      dragging = false;
      currentPos = {x:0, y:0};
      path = [{x:0, y:0}];
      drawMaze();
    }
  });

  drawMaze();
}

// === PUZZEL 6: SCHADUW MATCH ===
let schaduwVragen = [];
let schaduwIndex = 0;
let schaduwCorrect = 0;

function renderP6() {
  schaduwIndex = 0;
  schaduwCorrect = 0;
  
  const vormen = [
    { naam: 'cirkel', icon: '⭕', opties: ['⭕','⬜','🔺','⭐'], antwoord: '⭕' },
    { naam: 'ster', icon: '⭐', opties: ['⭐','🔵','⬜','🔺'], antwoord: '⭐' },
    { naam: 'driehoek', icon: '🔺', opties: ['🟡','🔺','⭐','⭕'], antwoord: '🔺' },
    { naam: 'vierkant', icon: '⬜', opties: ['🔺','⭕','⬜','⭐'], antwoord: '⬜' }
  ];
  
  // Shuffle option order for each question
  schaduwVragen = vormen.map(v => {
    const shuffled = [...v.opties].sort(() => Math.random() - 0.5);
    return { ...v, opties: shuffled };
  });

  return renderSchaduwVraag();
}

function renderSchaduwVraag() {
  const v = schaduwVragen[schaduwIndex];
  return `
    <div class="puzzle-text">
      Vraag ${schaduwIndex + 1} van 4:<br>
      Welke vorm is een <strong>${v.naam}</strong>?
    </div>
    <div class="puzzle-emoji">${v.icon}</div>
    <div class="option-grid" id="schaduw-options">
      ${v.opties.map(o => `<button class="option-btn" onclick="checkSchaduw('${o}', this)">${o}</button>`).join('')}
    </div>
    <div id="p6-feedback" class="feedback"></div>
    ${renderHint(5)}
  `;
}

function checkSchaduw(emoji, btn) {
  const v = schaduwVragen[schaduwIndex];
  if (emoji === v.antwoord) {
    btn.classList.add('correct');
    schaduwCorrect++;
    
    if (schaduwIndex < 3) {
      schaduwIndex++;
      showFeedback('p6-feedback', true, 'Correct! ✅');
      setTimeout(() => {
        const card = document.getElementById('puzzel-card');
        card.innerHTML = renderSchaduwVraag().replace(/<h2>.*<\/h2>/, `<h2>${PUZZLES[5].icoon} ${PUZZLES[5].titel}</h2>`);
      }, 800);
    } else {
      opgelost[5] = true;
      showFeedback('p6-feedback', true, 'Alle schaduwen gevonden! Slot 6 ontgrendeld! 🔓');
      updateNav();
      setTimeout(() => toonPuzzel(5), 1500);
    }
  } else {
    btn.classList.add('wrong');
    showFeedback('p6-feedback', false, 'Niet juist, probeer opnieuw! 🤔');
    setTimeout(() => btn.classList.remove('wrong'), 1000);
  }
}

// === PUZZEL 7: CIJFERREEKS ===
function renderP7() {
  return `
    <div class="puzzle-text">
      Welk getal ontbreekt in deze reeks?<br><br>
      <strong style="font-size:1.5em; letter-spacing:8px;">
        2 &nbsp; 4 &nbsp; 6 &nbsp; ? &nbsp; 10 &nbsp; 12
      </strong>
    </div>
    <input type="number" class="input-groot" id="p7-input" placeholder="Typ het ontbrekende getal..." min="0" max="99" onkeydown="if(event.key==='Enter')checkP7()">
    <div style="text-align:center">
      <button class="btn btn-primary btn-small" onclick="checkP7()">Controleer 🔍</button>
    </div>
    <div id="p7-feedback" class="feedback"></div>
    ${renderHint(6)}
  `;
}

function checkP7() {
  const val = document.getElementById('p7-input').value.trim();
  checkAntwoord(6, val);
}

// === SHARED FUNCTIONS ===
function renderHint(index) {
  return `
    <div class="hint-container">
      <button class="hint-btn" onclick="toonHint(${index})">💡 Hint?</button>
      <div class="hint-text" id="hint-${index}">${PUZZLES[index].hint}</div>
    </div>
  `;
}

function toonHint(index) {
  const el = document.getElementById(`hint-${index}`);
  el.style.display = el.style.display === 'block' ? 'none' : 'block';
}

function checkAntwoord(index, waarde) {
  const p = PUZZLES[index];
  const feedbackId = `p${index + 1}-feedback`;
  
  if (waarde.toString().toUpperCase().trim() === p.antwoord.toString().toUpperCase().trim()) {
    opgelost[index] = true;
    showFeedback(feedbackId, true, `Goed zo! Slot ${index + 1} ontgrendeld! 🔓`);
    updateNav();
    setTimeout(() => toonPuzzel(index), 1500);
  } else {
    showFeedback(feedbackId, false, 'Hmm, probeer het nog eens! 🤔');
    const card = document.getElementById('puzzel-card');
    card.classList.add('shake');
    setTimeout(() => card.classList.remove('shake'), 500);
  }
}

function showFeedback(id, correct, text) {
  const el = document.getElementById(id);
  el.className = `feedback ${correct ? 'correct' : 'wrong'}`;
  el.textContent = (correct ? '✅ ' : '❌ ') + text;
}

function updateNav() {
  document.querySelectorAll('.puzzle-dot').forEach((dot, i) => {
    if (opgelost[i]) {
      dot.classList.add('solved');
      dot.innerHTML = '✓';
    }
  });
}

// === EINDSCHERM ===
function toonEindscherm() {
  const container = document.getElementById('spel-container');
  container.innerHTML = `
    <div class="card celebration">
      <div class="schatkist">🏆</div>
      <h2>🎉 GEFELICITEERD! 🎉</h2>
      <p>Je hebt alle 7 puzzels opgelost!</p>
      <p>De schatkist is geopend!</p>
      <br>
      <p style="font-size:1.5em;">Professor Knoest is <strong>trots</strong> op je! 🧙‍♂️</p>
      <br>
      <div class="puzzle-emoji">💎 🪙 💍 👑 💰</div>
      <br>
      <div style="text-align:center;">
        <a href="index.html" class="btn btn-primary">🏠 Terug naar start</a>
      </div>
    </div>
  `;
  
  // Progress to 100%
  document.getElementById('progress-fill').style.width = '100%';
  document.getElementById('progress-text').textContent = 'Alle puzzels opgelost! 🎉';
  
  // Confetti!
  startConfetti();
}

function startConfetti() {
  const colors = ['#FFD93D', '#FF6B6B', '#6BCB77', '#4A90D9', '#FF8C42', '#9B59B6'];
  for (let i = 0; i < 100; i++) {
    setTimeout(() => {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + 'vw';
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      piece.style.width = (Math.random() * 10 + 5) + 'px';
      piece.style.height = (Math.random() * 10 + 5) + 'px';
      piece.style.animationDuration = (Math.random() * 2 + 2) + 's';
      piece.style.animationDelay = '0s';
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 4000);
    }, i * 30);
  }
}

// === INIT ===
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('spel-container')) {
    startSpel();
  }
});
