const MAX = 2 * 1024 * 1024;              // 2 MB
const SIZES = {
  photo: { w: 413, h: 531 },              // 35 x 45 mm at 300 DPI
  sign:  { w: 413, h: 177 }               // change to match your form
};
const $ = id => document.getElementById(id);
const canvas = $('editor'), ctx = canvas.getContext('2d');

let mode = 'photo';
const saved = { photo: null, sign: null }; // each tab keeps its own image
let blobUrl = null, job = 0, drag = null;

function setStatus(text, isError = false) {
  $('status').textContent = text;
  $('status').classList.toggle('error', isError);
}

$('file').addEventListener('change', e => {
  const file = e.target.files[0];
  e.target.value = '';                    // allows picking the same file again
  if (!file) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
    return setStatus('Choose a JPG, PNG or WEBP image.', true);
  if (file.size > MAX)
    return setStatus(`That file is ${(file.size / 1048576).toFixed(2)} MB. Choose one up to 2 MB.`, true);

  const target = mode;
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(url);
    saved[target] = { img, zoom: 1, x: 0, y: 0 };
    if (mode === target) show();
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    setStatus('This image could not be opened. Try another file.', true);
  };
  img.src = url;
});

function draw() {
  const s = saved[mode];
  const { width: W, height: H } = canvas;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, W, H);
  if (!s) return;
  // Photos fill the frame; signatures fit inside it
  const fit = mode === 'photo' ? Math.max : Math.min;
  const scale = fit(W / s.img.width, H / s.img.height) * s.zoom;
  const w = s.img.width * scale, h = s.img.height * scale;
  // Keep the image from being dragged out of the frame
  const limitX = Math.abs(w - W) / 2, limitY = Math.abs(h - H) / 2;
  s.x = Math.max(-limitX, Math.min(limitX, s.x));
  s.y = Math.max(-limitY, Math.min(limitY, s.y));
  ctx.drawImage(s.img, (W - w) / 2 + s.x, (H - h) / 2 + s.y, w, h);
}

function exportImage(quality = 0.95) {
  const id = ++job;
  $('download').disabled = true;
  canvas.toBlob(blob => {
    if (id !== job) return;               // a newer edit replaced this one
    if (blob.size > MAX && quality > 0.3) return exportImage(quality - 0.1);
    URL.revokeObjectURL(blobUrl);
    blobUrl = URL.createObjectURL(blob);
    $('preview').src = blobUrl;
    $('preview').hidden = false;
    $('outHolder').hidden = true;
    $('download').disabled = false;
    setStatus(`✓ Ready to download (${(blob.size / 1024).toFixed(1)} KB)`);
  }, 'image/jpeg', quality);
}

function show() {
  const { w, h } = SIZES[mode], s = saved[mode];
  canvas.width = w;
  canvas.height = h;
  $('editFrame').style.aspectRatio = $('outFrame').style.aspectRatio = `${w}/${h}`;
  $('dims').textContent = `${w} x ${h} px`;
  $('editHolder').hidden = !!s;
  $('oval').hidden = !(s && mode === 'photo');
  $('zoom').disabled = !s;
  $('zoom').value = s ? s.zoom : 1;
  draw();
  if (s) return exportImage();
  job++;
  $('preview').hidden = true;
  $('outHolder').hidden = false;
  $('download').disabled = true;
  setStatus('Awaiting upload…');
}

function setMode(next) {
  mode = next;
  $('photoTab').setAttribute('aria-pressed', mode === 'photo');
  $('signTab').setAttribute('aria-pressed', mode === 'sign');
  show();
}
$('photoTab').onclick = () => setMode('photo');
$('signTab').onclick = () => setMode('sign');

$('zoom').addEventListener('input', e => {
  saved[mode].zoom = +e.target.value;
  draw();
  exportImage();
});

// Drag to reposition (mouse and touch)
canvas.addEventListener('pointerdown', e => {
  if (!saved[mode]) return;
  canvas.setPointerCapture(e.pointerId);
  drag = { x: e.clientX, y: e.clientY };
});
canvas.addEventListener('pointermove', e => {
  if (!drag) return;
  const ratio = canvas.width / canvas.clientWidth;
  saved[mode].x += (e.clientX - drag.x) * ratio;
  saved[mode].y += (e.clientY - drag.y) * ratio;
  drag = { x: e.clientX, y: e.clientY };
  draw();
});
['pointerup', 'pointercancel'].forEach(type =>
  canvas.addEventListener(type, () => {
    if (drag) exportImage();
    drag = null;
  }));

$('download').onclick = () => {
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = mode === 'photo' ? 'passport-photo.jpg' : 'signature.jpg';
  a.click();
};
