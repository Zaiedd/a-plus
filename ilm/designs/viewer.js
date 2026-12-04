(function () {
  var canvas = document.querySelector('.canvas');
  if (!canvas) return;

  var TARGET = 1504; // 1440 frame + 2 * 32 padding
  var scale = 1;

  var style = document.createElement('style');
  style.textContent =
    '.zoom-bar{position:fixed;left:18px;bottom:18px;z-index:999;display:flex;align-items:center;gap:4px;' +
    'background:#fff;border:1px solid rgba(0,0,0,.12);border-radius:12px;padding:5px;' +
    'box-shadow:0 10px 30px -10px rgba(0,0,0,.35);font:600 12px/1 system-ui,sans-serif;color:#333}' +
    '.zoom-bar button{min-width:34px;height:32px;border:0;border-radius:8px;background:transparent;' +
    'color:#333;font:600 12px/1 system-ui,sans-serif;cursor:pointer;padding:0 9px}' +
    '.zoom-bar button:hover{background:#f0f0f0}' +
    '.zoom-bar .zl{min-width:42px;text-align:center;color:#666;font-variant-numeric:tabular-nums}' +
    '.zoom-bar .hint{color:#999;font-weight:500;padding:0 8px 0 4px;border-left:1px solid #eee;margin-left:2px}' +
    '@media(max-width:520px){.zoom-bar .hint{display:none}}';
  document.head.appendChild(style);

  var bar = document.createElement('div');
  bar.className = 'zoom-bar';
  bar.innerHTML =
    '<button data-z="out" aria-label="Zoom out">&minus;</button>' +
    '<button data-z="fit" aria-label="Fit to width">Fit</button>' +
    '<button data-z="in" aria-label="Zoom in">+</button>' +
    '<span class="zl">100%</span>' +
    '<span class="hint">Scroll to pan</span>';
  document.body.appendChild(bar);

  var label = bar.querySelector('.zl');

  function apply(next) {
    scale = Math.max(0.2, Math.min(1.6, next));
    canvas.style.width = TARGET + 'px';
    canvas.style.margin = '0 auto';
    canvas.style.zoom = scale;
    label.textContent = Math.round(scale * 100) + '%';
  }

  function fit() {
    apply(document.documentElement.clientWidth / TARGET);
  }

  bar.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.z === 'fit') fit();
    else if (b.dataset.z === 'in') apply(scale * 1.15);
    else if (b.dataset.z === 'out') apply(scale / 1.15);
  });

  window.addEventListener('resize', fit);
  fit();
})();
