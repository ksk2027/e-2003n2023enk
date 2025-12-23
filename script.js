// ====== AYARLAR (SEN DOLDUR) ======
const LOVER_NAME = "Aşkım";          // sevgilinin adı
const FROM_NAME  = "Ben";            // senin adın / takma adın
const CHANGE_ME_PASSWORD = "1234";   // şifre (sadece siz bilin)
// ==================================

const $ = (id) => document.getElementById(id);

const lockView = $("lockView");
const contentView = $("contentView");
const lockForm = $("lockForm");
const pw = $("pw");
const hint = $("hint");

$("name").innerText = LOVER_NAME;
$("from").innerText = FROM_NAME;

// SHA-256 hash (şifre düz metin kontrolü yerine)
async function sha256(text){
  const enc = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest("SHA-256", enc);
  return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("");
}

const passHashPromise = sha256(CHANGE_ME_PASSWORD);

function isUnlocked(){
  return localStorage.getItem("private_unlocked") === "1";
}
function setUnlocked(val){
  localStorage.setItem("private_unlocked", val ? "1" : "0");
}

function showContent(){
  lockView.classList.add("hidden");
  contentView.classList.remove("hidden");
  document.title = "💌";
}
function showLock(){
  contentView.classList.add("hidden");
  lockView.classList.remove("hidden");
  document.title = "Bir Sürpriz";
  pw.value = "";
  hint.innerText = "";
}

if (isUnlocked()) showContent();

lockForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const typed = pw.value.trim();
  if (!typed) return;

  const [typedHash, passHash] = await Promise.all([sha256(typed), passHashPromise]);

  if (typedHash === passHash) {
    setUnlocked(true);
    showContent();
  } else {
    hint.innerText = "Şifre yanlış.";
    pw.select();
  }
});

$("lockBtn").addEventListener("click", () => {
  setUnlocked(false);
  showLock();
});

// ====== CANVAS KALP PATLAMASI ======
const canvas = $("fx");
const ctx = canvas.getContext("2d");

function resize(){
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = window.innerWidth + "px";
  canvas.style.height = window.innerHeight + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resize);
resize();

let hearts = [];
let raf = null;

function rand(min, max){ return min + Math.random() * (max - min); }

function spawnHearts(count=160){
  const w = window.innerWidth;
  const h = window.innerHeight;
  for (let i=0;i<count;i++){
    hearts.push({
      x: rand(0, w),
      y: rand(h - 40, h + 120),
      vx: rand(-0.8, 0.8),
      vy: rand(1.4, 3.4),
      s: rand(8, 20),
      a: rand(0.55, 0.95),
      r: rand(0, Math.PI * 2),
      rr: rand(-0.03, 0.03)
    });
  }
}

function drawHeart(x,y,size,rot,alpha){
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;

  const g = ctx.createLinearGradient(-size, -size, size, size);
  g.addColorStop(0, "rgba(255,79,216,1)");
  g.addColorStop(0.5, "rgba(124,58,237,1)");
  g.addColorStop(1, "rgba(6,182,212,1)");
  ctx.fillStyle = g;

  ctx.beginPath();
  const s = size;
  ctx.moveTo(0, s*0.35);
  ctx.bezierCurveTo(s*0.75, -s*0.2, s*0.9, s*0.7, 0, s);
  ctx.bezierCurveTo(-s*0.9, s*0.7, -s*0.75, -s*0.2, 0, s*0.35);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function step(){
  const w = window.innerWidth;
  const h = window.innerHeight;
  ctx.clearRect(0,0,w,h);

  for (const p of hearts){
    p.y -= p.vy;
    p.x += p.vx;
    p.r += p.rr;
    drawHeart(p.x, p.y, p.s, p.r, p.a);
  }

  hearts = hearts.filter(p => p.y > -80);

  if (hearts.length > 0) raf = requestAnimationFrame(step);
  else raf = null;
}

$("surpriseBtn").addEventListener("click", () => {
  spawnHearts(160);
  if (!raf) step();
});
