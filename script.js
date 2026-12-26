const $ = id => document.getElementById(id);
const board = $('board'), tower = $('tower'), overlay = $('overlay'), toast = $('toast');
let level, top_, current, playing = false, best = 0;

try { best = Number(localStorage.getItem('neonSpireBest')) || 0; } catch (e) {}
$('best').textContent = best;

function makeBlock(x, w, i) {
  const el = document.createElement('div');
  el.className = 'block';
  el.style.setProperty('--x', x + '%');
  el.style.setProperty('--w', w + '%');
  el.style.setProperty('--i', i);
  el.style.setProperty('--h', (180 + i * 14) % 360);
  tower.appendChild(el);
  return el;
}

function spawn() {
  current = makeBlock(0, top_.w, level + 1);
  current.style.setProperty('--speed', Math.max(0.6, 1.7 - level * 0.035) + 's');
  current.classList.add('moving');
  const visible = Math.floor(board.clientHeight / current.offsetHeight / 2);
  tower.style.setProperty('--scroll', Math.max(0, level + 1 - visible));
}

function start() {
  tower.innerHTML = '';
  level = 0;
  top_ = { x: 20, w: 60 };
  makeBlock(top_.x, top_.w, 0);
  $('score').textContent = 0;
  overlay.className = 'overlay hidden';
  playing = true;
  spawn();
}

function say(text) {
  toast.textContent = text;
  toast.classList.remove('show');
  void toast.offsetWidth;
  toast.classList.add('show');
}

function drop() {
  if (!playing) return;
  let x = current.offsetLeft / board.clientWidth * 100;
  let w = top_.w;
  const diff = x - top_.x;
  const i = level + 1;
  current.classList.remove('moving');

  if (Math.abs(diff) >= w) {
    current.style.setProperty('--x', x + '%');
    current.classList.add('falling');
    return end();
  }

  if (Math.abs(diff) < 2) {
    x = top_.x;
    current.classList.add('perfect');
    say('Perfect!');
  } else {
    const cutX = diff > 0 ? top_.x + w : x;
    w -= Math.abs(diff);
    x = Math.max(x, top_.x);
    makeBlock(cutX, Math.abs(diff), i).classList.add('falling');
    current.classList.add('landed');
  }

  current.style.setProperty('--x', x + '%');
  current.style.setProperty('--w', w + '%');
  top_ = { x, w };
  level = i;
  $('score').textContent = level;
  spawn();
}

function end() {
  playing = false;
  if (level > best) {
    best = level;
    $('best').textContent = best;
    try { localStorage.setItem('neonSpireBest', best); } catch (e) {}
  }
  $('title').textContent = 'Spire collapsed';
  $('message').textContent = 'You reached height ' + level + '.';
  $('start').textContent = 'Build again';
  overlay.className = 'overlay over';
}

$('start').addEventListener('click', start);
board.addEventListener('pointerdown', drop);
document.addEventListener('keydown', e => {
  if (playing && (e.code === 'Space' || e.code === 'Enter')) {
    e.preventDefault();
    if (!e.repeat) drop();
  }
});