const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

/* confetti hearts */
const canvas = $('#fx'), ctx = canvas.getContext('2d');
let bits = [], running = false;
function burst(n = 140) {
  canvas.width = innerWidth; canvas.height = innerHeight;
  const chars = ['♥', '★', '✿', '●'], colors = ['#a8323f', '#e8b7b9', '#d9a441', '#fff', '#d6336c'];
  for (let i = 0; i < n; i++) bits.push({
    x: Math.random() * innerWidth, y: -Math.random() * innerHeight * .7,
    v: 2 + Math.random() * 3, s: 12 + Math.random() * 16, a: Math.random() * 7,
    ch: chars[i % 4], c: colors[i % 5]
  });
  if (!running) { running = true; requestAnimationFrame(draw); }
}
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  bits = bits.filter(b => b.y < canvas.height + 30);
  for (const b of bits) {
    b.y += b.v; b.a += .04; b.x += Math.sin(b.a) * 1.4;
    ctx.fillStyle = b.c; ctx.font = b.s + 'px serif'; ctx.fillText(b.ch, b.x, b.y);
  }
  running = bits.length > 0;
  if (running) requestAnimationFrame(draw);
}

/* envelope */
$('#envelope').addEventListener('click', () => {
  $('#envelope').classList.add('open');
  setTimeout(() => {
    $('#opener').classList.add('gone');
    document.body.classList.remove('locked');
    burst();
  }, 800);
});

/* music: plays song.mp3 if you add one, otherwise a music-box Happy Birthday */
const song = new Audio('song.mp3');
let hasSong = false, playing = false, ac, loop;
song.loop = true;
song.addEventListener('canplaythrough', () => hasSong = true);
const notes = [
  [392,.75],[392,.25],[440,1],[392,1],[523,1],[494,2],
  [392,.75],[392,.25],[440,1],[392,1],[587,1],[523,2],
  [392,.75],[392,.25],[784,1],[659,1],[523,1],[494,1],[440,2],
  [698,.75],[698,.25],[659,1],[523,1],[587,1],[523,2]
];
function musicBox() {
  ac = new (window.AudioContext || window.webkitAudioContext)();
  let t = ac.currentTime + .05;
  for (const [f, beats] of notes) {
    for (const [mult, vol] of [[1, .2], [2, .05]]) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'triangle'; o.frequency.value = f * mult;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(.001, t + beats * .55 + .25);
      o.connect(g).connect(ac.destination);
      o.start(t); o.stop(t + beats * .55 + .3);
    }
    t += beats * .5;
  }
  loop = setTimeout(() => { ac.close(); musicBox(); }, (t - ac.currentTime + 1) * 1000);
}
$('#play').addEventListener('click', () => {
  playing = !playing;
  $('#vinyl').classList.toggle('on', playing);
  $('#play').textContent = playing ? '❚❚ pause' : '▶ play the song';
  if (playing) hasSong ? song.play() : musicBox();
  else { song.pause(); clearTimeout(loop); if (ac) { ac.close(); ac = null; } }
});

/* candles */
$$('.candle').forEach(c => c.addEventListener('click', () => {
  c.classList.add('out');
  if ($$('.candle.out').length === 3) {
    $('#wish').textContent = 'yay!! may every wish come true ♡';
    burst(200);
  }
}));

/* draggable polaroids */
let top_ = 1;
$$('#board figure').forEach(f => {
  let x = 0, y = 0, sx, sy, drag = false;
  f.addEventListener('pointerdown', e => {
    drag = true; sx = e.clientX - x; sy = e.clientY - y;
    f.style.zIndex = ++top_; f.setPointerCapture(e.pointerId);
  });
  f.addEventListener('pointermove', e => {
    if (!drag) return;
    x = e.clientX - sx; y = e.clientY - sy;
    f.style.transform = `translate(${x}px,${y}px)`;
  });
  ['pointerup', 'pointercancel'].forEach(n => f.addEventListener(n, () => drag = false));
});

$$('.note').forEach(n => n.addEventListener('click', () => n.classList.toggle('open')));
$('#more').addEventListener('click', () => burst(220));

/* scroll reveal */
document.documentElement.classList.add('js');
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: 0, rootMargin: '0px 0px -60px' });
$$('.reveal').forEach(el => io.observe(el));
