const canvas = document.querySelector('#scene');
const context = canvas.getContext('2d');
const screen = document.querySelector('.screen');
const sceneButtons = [...document.querySelectorAll('[data-scene]')];
const filters = [...document.querySelectorAll('[data-filter]')];
const projects = [...document.querySelectorAll('.project')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const scenes = [
  ['Lecture Studio', 'DESKTOP SOFTWARE', 'lecture'],
  ['Campus Engineer', 'UNITY / C#', 'campus'],
  ['StarLink Pro', 'PYTHON / ESP32', 'starlink'],
  ['Bird Recognizer', 'YOLOV8 / GRADIO', 'birds'],
  ['HK Copilot', 'WINDOWS APP', 'copilot'],
];
let size = { width: 0, height: 0 };
let current = 0;
let visible = true;
let frameId = 0;
let started = performance.now();
let pointer = { x: 0, y: 0 };

function line(points, color, weight = 1) {
  context.beginPath();
  for (const [index, [x, y]] of points.entries()) {
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.strokeStyle = color;
  context.lineWidth = weight;
  context.stroke();
}

function circle(x, y, radius, color) {
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.strokeStyle = color;
  context.stroke();
}

function label(value, x, y, color = '#85b8b1') {
  context.font = '10px Consolas, monospace';
  context.fillStyle = color;
  context.fillText(value, x, y);
}

function rectangle(x, y, width, height, shade = '#5ba397') {
  context.fillStyle = '#102629';
  context.fillRect(x, y, width, height);
  context.strokeStyle = shade;
  context.strokeRect(x, y, width, height);
}

function draw(t) {
  const { width, height } = size;
  if (!context || !width || !height) return;
  context.clearRect(0, 0, width, height);
  const accent = '#9df6db';
  const soft = '#406661';
  const dim = '#1d3839';
  for (let x = (width % 24) / 2; x < width; x += 24) line([[x, 0], [x, height]], dim);
  for (let y = (height % 24) / 2; y < height; y += 24) line([[0, y], [width, y]], dim);

  context.save();
  context.translate(width * .5 + pointer.x * 7, height * .48 + pointer.y * 5);
  const scale = Math.min(width / 430, height / 320);
  context.scale(scale, scale);
  if (current === 0) {
    const lift = Math.sin(t * 1.9) * 8;
    rectangle(-143, -67, 116, 124);
    label('SOURCE SLIDE', -131, -46);
    for (let i = 0; i < 3; i++) rectangle(-130, -25 + i * 22, 88, 15, soft);
    rectangle(37, -58 - lift, 119, 118);
    rectangle(29, -67 - lift, 119, 118, accent);
    label('TEACHING NOTES', 40, -43 - lift, accent);
    for (let i = 0; i < 4; i++) line([[42, -20 + i * 15 - lift], [125 - i * 7, -20 + i * 15 - lift]], soft);
    line([[-27, 4], [0, 4], [0, -9 - lift], [28, -9 - lift]], accent);
  } else if (current === 1) {
    for (let i = 0; i < 10; i++) {
      const x = -130 + i % 5 * 56;
      const y = -37 + Math.floor(i / 5) * 40;
      rectangle(x, y, 39, 22, i === 4 ? accent : soft);
    }
    label('OCCUPANCY', -129, -70);
    line([[-130, 54], [-62, 54], [-62, 44], [11, 44], [11, 66], [70, 66], [70, 46], [126, 46]], accent, 1.5);
    const scan = -126 + (t * 50) % 250;
    line([[scan, -52], [scan, 66]], '#69978f');
  } else if (current === 2) {
    for (const r of [26, 50, 74, 94]) circle(0, 0, r, soft);
    line([[-108, 0], [108, 0]], soft);
    line([[0, -106], [0, 106]], soft);
    const point = [Math.cos(t * .55) * 74, Math.sin(t * .55) * 74];
    line([[0, 0], point], accent);
    circle(...point, 5, accent);
    label('ALT / AZ', -145, -73);
    label('TARGET', 105, 53);
  } else if (current === 3) {
    const cloud = [[-100,-12],[-67,-10],[-35,8],[-6,20],[25,1],[63,-18],[94,-26],[44,21],[12,49],[-37,35],[-51,12],[-18,11],[12,33],[50,15],[-24,49],[80,-6]];
    for (const [x,y] of cloud) circle(x,y,2.1,accent);
    line(cloud.slice(0,10), soft);
    context.strokeStyle = accent;
    context.strokeRect(-113,-43,220,103);
    line([[-113, -11 + Math.sin(t * 1.5) * 30], [107, -11 + Math.sin(t * 1.5) * 30]], soft);
    label('BIRD RECOGNIZER', -111, -54);
  } else {
    for (let i = 0; i < 3; i++) {
      const x = -147 + i * 100;
      rectangle(x, -44, 88, 86, soft);
      label(['FIND','FILTER','TRACK'][i], x + 10, -26, accent);
      for (let j = 0; j < 3; j++) rectangle(x + 10, -12 + j * 15, 66, 8, soft);
      if (i < 2) line([[x + 89, 0], [x + 99, 0]], accent);
    }
    circle(-136 + (t * 43) % 265, 58, 3, accent);
  }
  context.restore();
}

function tick(now) {
  frameId = 0;
  draw(reduced.matches ? 0 : (now - started) / 1000);
  if (visible && !reduced.matches) frameId = requestAnimationFrame(tick);
}

function refresh() {
  cancelAnimationFrame(frameId);
  frameId = requestAnimationFrame(tick);
}

if (context) {
  new ResizeObserver(([entry]) => {
    size = { width: entry.contentRect.width, height: entry.contentRect.height };
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(size.width * ratio);
    canvas.height = Math.round(size.height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    refresh();
  }).observe(screen);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) refresh();
    else cancelAnimationFrame(frameId);
  }).observe(screen);
  reduced.addEventListener('change', () => {
    pointer = { x: 0, y: 0 };
    refresh();
  });
  screen.addEventListener('pointermove', event => {
    if (reduced.matches || event.pointerType === 'touch') return;
    const bounds = screen.getBoundingClientRect();
    pointer = { x: (event.clientX - bounds.left) / bounds.width - .5, y: (event.clientY - bounds.top) / bounds.height - .5 };
  });
}

for (const button of sceneButtons) {
  button.addEventListener('click', () => {
    current = Number(button.dataset.scene);
    started = performance.now();
    const [name, category, id] = scenes[current];
    document.querySelector('#scene-title').textContent = name;
    document.querySelector('#scene-kind').textContent = String(current + 1).padStart(2, '0') + ' / ' + category;
    document.querySelector('#scene-link').href = '#' + id;
    for (const item of sceneButtons) item.setAttribute('aria-pressed', String(item === button));
    refresh();
  });
}

function filter(category) {
  for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === category));
  for (const project of projects) project.hidden = category !== 'all' && project.dataset.category !== category;
}
for (const button of filters) button.addEventListener('click', () => filter(button.dataset.filter));
document.querySelector('.filters').hidden = false;
document.querySelector('#scene-link').addEventListener('click', () => {
  const target = document.querySelector(scenes[current] ? '#' + scenes[current][2] : '#lecture');
  if (target.hidden) filter('all');
});

const theme = document.querySelector('.theme');
function setTheme(mode) {
  document.documentElement.dataset.theme = mode;
  theme.setAttribute('aria-label', mode === 'dark' ? '切换到浅色模式' : '切换到暗色模式');
}
try {
  const saved = localStorage.getItem('portfolio-theme');
  if (saved === 'light' || saved === 'dark') setTheme(saved);
} catch {}
theme.hidden = false;
theme.addEventListener('click', () => {
  const mode = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(mode);
  try { localStorage.setItem('portfolio-theme', mode); } catch {}
});

const progress = document.querySelector('.progress');
function updateProgress() {
  const range = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = 'scaleX(' + (range > 0 ? scrollY / range : 0) + ')';
}
window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);
updateProgress();
