// sounds.js — Audio for Berry Cal
const ambient = new Audio('./assets/ambient.mp3');
ambient.loop = true;
ambient.volume = 0.8;

let ambientOn = false;

// ── Ambient auto-start ──
ambient.play().then(() => {
  ambientOn = true;
  updateMuteBtn();
}).catch(e => console.log("ambient blocked:", e));

// ── Click and chime ──
function playClick() {
  const s = new Audio('./assets/click.mp3');
  s.volume = 0.85;
  s.play().catch(e => console.log("click error:", e));
}

function playChime() {
  const s = new Audio('./assets/chime.mp3');
  s.volume = 0.9;
  s.play().catch(e => console.log("chime error:", e));
}

function startAmbient() {
  ambient.play();
  ambientOn = true;
  updateMuteBtn();
}

function stopAmbient() {
  ambient.pause();
  ambient.currentTime = 0;
  ambientOn = false;
  updateMuteBtn();
}

function toggleAmbient() {
  ambientOn ? stopAmbient() : startAmbient();
}

function updateMuteBtn() {
  const btn = document.getElementById("muteBtn");
  if (btn) btn.textContent = ambientOn ? "♪" : "🔇";
}