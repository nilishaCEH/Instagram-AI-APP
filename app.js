/* ── Backend URL — update this after deploying to Render ── */
var BACKEND_URL = localStorage.getItem('ig_backend_url') || '';

/* ── State ── */
var lib    = [];
var selIds = new Set();
var imgN   = 0;
var state  = { type: 'feed', topic: '', tone: 'fun & energetic', hs: 'mixed' };

/* ── Config ── */
var TYPES = [
  { v: 'feed',        i: '◼', l: 'Feed post' },
  { v: 'reel',        i: '▶', l: 'Reel script' },
  { v: 'story',       i: '○', l: 'Story copy' },
  { v: 'carousel',    i: '⧉', l: 'Carousel' },
  { v: 'product',     i: '●', l: 'Product spotlight' },
  { v: 'educational', i: '◆', l: 'Educational' }
];
var TOPICS = [
  { v: 'gut health benefits',    l: 'Gut health benefits' },
  { v: 'natural ingredients',    l: 'Natural ingredients' },
  { v: 'energy & immunity boost',l: 'Energy & immunity' },
  { v: 'refreshing summer drink',l: 'Refreshing summer drink' },
  { v: 'daily wellness routine', l: 'Daily wellness routine' },
  { v: 'zero sugar, low calorie',l: 'Zero sugar / low cal' }
];
var TONES = [
  'Fun & energetic', 'Educational', 'Wellness & calm', 'Bold & punchy', 'Conversational'
];
var HS_LIST = [
  { v: 'mixed', l: 'Mixed (broad + niche)' },
  { v: 'niche', l: 'Niche only (deep reach)' }
];
var TYPE_LABELS = {
  feed:        'Instagram feed post',
  reel:        'Instagram Reel script (15-30 sec)',
  story:       'Instagram Story copy (3 slides)',
  carousel:    'Instagram carousel post (5 slides)',
  product:     'Instagram product spotlight post',
  educational: 'Instagram educational post'
};

/* ── Init ── */
document.addEventListener('DOMContentLoaded', function () {
  buildUI();
  setupUpload();
  if (BACKEND_URL) document.getElementById('backend-url').value = BACKEND_URL;
  document.getElementById('gen-btn').addEventListener('click', generateContent);
  document.addEventListener('click', handleDelegatedClicks);
  document.addEventListener('change', handleDelegatedChange);
  document.getElementById('custom-topic').addEventListener('input', function () {
    if (this.value.trim()) {
      state.topic = '';
      document.querySelectorAll('[data-g="topic"]').forEach(function (b) { b.classList.remove('on'); });
    }
  });
});

function buildUI() {
  var tg = document.getElementById('type-grid');
  tg.innerHTML = TYPES.map(function (t) {
    return '<button class="opt' + (t.v === state.type ? ' on' : '') + '" data-g="type" data-v="' + t.v + '">'
      + '<span class="ico">' + t.i + '</span><span class="lbl-sm">' + t.l + '</span></button>';
  }).join('');

  document.getElementById('topic-grid').innerHTML = TOPICS.map(function (t) {
    return '<button class="opt' + (t.v === state.topic ? ' on' : '') + '" data-g="topic" data-v="' + t.v + '">' + t.l + '</button>';
  }).join('');

  document.getElementById('tone-row').innerHTML = TONES.map(function (t) {
    var v = t.toLowerCase();
    return '<span class="chip' + (v === state.tone ? ' on' : '') + '" data-g="tone" data-v="' + v + '">' + t + '</span>';
  }).join('');

  document.getElementById('hs-grid').innerHTML = HS_LIST.map(function (h) {
    return '<button class="opt' + (h.v === state.hs ? ' on' : '') + '" data-g="hs" data-v="' + h.v + '">' + h.l + '</button>';
  }).join('');
}

function handleDelegatedClicks(e) {
  var el = e.target.closest('[data-g]');
  if (el) {
    var g = el.dataset.g, v = el.dataset.v;
    if (g === 'type') state.type = v;
    else if (g === 'topic') { state.topic = v; document.getElementById('custom-topic').value = ''; }
    else if (g === 'tone') state.tone = v;
    else if (g === 'hs') state.hs = v;
    buildUI(); return;
  }
  var delBtn = e.target.closest('[data-del]');
  if (delBtn) {
    e.stopPropagation();
    lib = lib.filter(function (i) { return i.id !== delBtn.dataset.del; });
    selIds.delete(delBtn.dataset.del);
    renderLib(); return;
  }
  var thumb = e.target.closest('.img-thumb');
  if (thumb && thumb.dataset.id) {
    selIds.has(thumb.dataset.id) ? selIds.delete(thumb.dataset.id) : selIds.add(thumb.dataset.id);
    renderLib();
  }
}

function handleDelegatedChange(e) {
  if (e.target.dataset.lbl) {
    var img = lib.find(function (i) { return i.id === e.target.dataset.lbl; });
    if (img) img.label = e.target.value;
    updateStats();
  }
}

function showTab(t) {
  ['lib', 'create', 'setup'].forEach(function (id) {
    document.getElementById('tab-' + id).classList.toggle('active', id === t);
    document.getElementById('panel-' + id).classList.toggle('active', id === t);
  });
  if (t === 'create') refreshImgStatus();
}

function setupUpload() {
  var dz = document.getElementById('drop-zone');
  var fin = document.getElementById('file-in');
  dz.addEventListener('click', function () { fin.click(); });
  dz.addEventListener('dragover', function (e) { e.preventDefault(); dz.style.borderColor = 'var(--green-mid)'; });
  dz.addEventListener('dragleave', function () { dz.style.borderColor = ''; });
  dz.addEventListener('drop', function (e) {
    e.preventDefault(); dz.style.borderColor = '';
    processFiles(Array.from(e.dataTransfer.files).filter(function (f) { return f.type.startsWith('image/'); }));
  });
  fin.addEventListener('change', function (e) { processFiles(Array.from(e.target.files)); e.target.value = ''; });
}

function processFiles(files) {
  files.forEach(function (f) {
    var r = new FileReader();
    r.onload = function (ev) {
      lib.push({ id: 'i' + (++imgN), src: ev.target.result, label: f.name.replace(/\.[^.]+$/, ''), mtype: f.type || 'image/jpeg' });
      renderLib();
    };
    r.readAsDataURL(f);
  });
}

function renderLib() {
  document.getElementById('empty-lib').style.display = lib.length ? 'none' : 'block';
  document.getElementById('img-grid').innerHTML = lib.map(function (img) {
    return '<div class="img-thumb' + (selIds.has(img.id) ? ' sel' : '') + '" data-id="' + img.id + '">'
      + '<img src="' + img.src + '" alt="' + escHtml(img.label) + '">'
      + '<div class="chk"><svg viewBox="0 0 10 10"><polyline points="2,5 4,8 8,3" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></div>'
      + '<button class="del-x" data-del="' + img.id + '">&#x2715;</button>'
      + '<div class="img-lbl"><input type="text" value="' + escHtml(img.label) + '" placeholder="Label…" data-lbl="' + img.id + '" onclick="event.stopPropagation()"></div>'
      + '</div>';
  }).join('');
  updateStats();
}

function updateStats() {
  document.getElementById('s-total').textContent = lib.length;
  document.getElementById('s-sel').textContent   = selIds.size;
  document.getElementById('s-lbl').textContent   = lib.filter(function (i) { return i.label && i.label.trim(); }).length;
  document.getElementById('sel-action-row').style.display = selIds.size > 0 ? 'flex' : 'none';
  document.getElementById('sel-txt').textContent = selIds.size + ' selected';
  var badge = document.getElementById('lib-badge');
  badge.style.display = lib.length > 0 ? 'inline' : 'none';
  badge.textContent = lib.length;
}

function clearSel() { selIds.clear(); renderLib(); }

function refreshImgStatus() {
  var sel = lib.filter(function (i) { return selIds.has(i.id); });
  var bar = document.getElementById('img-status');
  document.getElementById('webhook-warning').style.display = BACKEND_URL ? 'none' : 'block';

  if (lib.length === 0) {
    bar.innerHTML = '<div class="warn-box">No images yet. <span class="link-action" onclick="showTab(\'lib\')">Go to Image Library ↗</span> to upload product photos.</div>';
  } else if (sel.length === 0) {
    bar.innerHTML = '<div class="warn-box">No images selected. <span class="link-action" onclick="showTab(\'lib\')">Go to Image Library ↗</span> and tap photos to select them.</div>';
  } else {
    var thumbs = sel.map(function (i) { return '<img class="sel-thumb" src="' + i.src + '">'; }).join('');
    bar.innerHTML = '<div class="info-box" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><div class="selected-preview">' + thumbs + '</div>'
      + '<div><strong>' + sel.length + ' image' + (sel.length > 1 ? 's' : '') + ' selected</strong><br><span style="font-size:12px;opacity:.8">AI will analyze your real product photos</span></div></div>';
  }
}

function saveBackendUrl() {
  BACKEND_URL = document.getElementById('backend-url').value.trim().replace(/\/$/, '');
  localStorage.setItem('ig_backend_url', BACKEND_URL);
  var msg = document.getElementById('backend-saved');
  msg.style.display = 'block';
  document.getElementById('webhook-warning').style.display = 'none';
  setTimeout(function () { msg.style.display = 'none'; }, 2500);
}

async function generateContent() {
  var btn     = document.getElementById('gen-btn');
  var out     = document.getElementById('output-area');
  var sel     = lib.filter(function (i) { return selIds.has(i.id); });
  var topic   = document.getElementById('custom-topic').value.trim() || state.topic || 'probiotic fizzy beverages';
  var hsInstr = state.hs === 'niche'
    ? '10-12 niche hashtags only (under 500K posts each)'
    : '20-25 hashtags mixing broad (1M+), mid (100K-1M), and niche (under 100K)';

  if (!BACKEND_URL) {
    out.innerHTML = '<div class="err-box">No backend URL set. Go to the <strong>API Setup</strong> tab, enter your Render URL, and click Save.</div>';
    return;
  }

  btn.disabled    = true;
  btn.textContent = sel.length ? 'Analyzing your photos…' : 'Generating content…';
  out.innerHTML   = '<div class="loading">Crafting your Instagram content<span class="loading-dots"></span></div>';

  try {
    var resp = await fetch(BACKEND_URL + '/generate', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type_label:          TYPE_LABELS[state.type],
        topic:               topic,
        tone:                state.tone,
        hashtag_instruction: hsInstr,
        images:              sel.map(function (i) {
          return { label: i.label, mtype: i.mtype, data: i.src.split(',')[1] };
        })
      })
    });

    if (!resp.ok) {
      var e = await resp.json().catch(function () { return {}; });
      throw new Error(e.error || 'Server returned ' + resp.status);
    }

    renderOutput(await resp.json(), sel);

  } catch (err) {
    out.innerHTML = '<div class="err-box"><strong>Error:</strong> ' + escHtml(err.message) + '<br><br>Make sure your Render backend is running and the URL in API Setup is correct.</div>';
  }

  btn.disabled    = false;
  btn.textContent = 'Generate Instagram Content';
}

function renderOutput(d, imgs) {
  var hs = Array.isArray(d.hashtags)
    ? d.hashtags.map(function (h) { return '<span class="tag">' + escHtml(h.startsWith('#') ? h : '#' + h) + '</span>'; }).join('') : '';
  window._lastHashtags = Array.isArray(d.hashtags) ? d.hashtags.map(function (h) { return h.startsWith('#') ? h : '#' + h; }).join(' ') : '';

  var imgSection = imgs.length ? '<div class="out-sec"><div class="out-lbl">Images used</div>'
    + '<div class="selected-preview">' + imgs.map(function (i) { return '<img class="sel-thumb" src="' + i.src + '">'; }).join('') + '</div>'
    + (d.image_analysis ? '<div class="detail-box">' + escHtml(d.image_analysis) + '</div>' : '') + '</div>' : '';

  document.getElementById('output-area').innerHTML =
    '<div class="out-card">' + imgSection
    + '<div class="out-sec"><div class="out-lbl">Hook</div><div class="out-txt hook-txt">' + escHtml(d.hook || '') + '</div></div>'
    + '<div class="out-sec"><div class="out-lbl">Caption</div><div class="out-txt" id="cap-txt">' + escHtml(d.caption || '') + '</div>'
    + '<button class="btn-copy" onclick="copyEl(\'cap-txt\',this)">Copy caption</button></div>'
    + '<div class="out-sec"><div class="out-lbl">Hashtags</div><div class="tags-wrap">' + hs + '</div>'
    + '<button class="btn-copy" onclick="copyHashtags(this)">Copy all hashtags</button></div>'
    + '<div class="out-sec"><div class="out-lbl">Visual tip</div><div class="detail-box">' + escHtml(d.visual_tip || '') + '</div></div>'
    + '<div class="out-sec meta-row">'
    + '<div class="meta-item"><div class="out-lbl">CTA</div><div class="out-txt" style="font-size:13px">' + escHtml(d.cta || '') + '</div></div>'
    + '<div class="meta-item"><div class="out-lbl">Best time to post</div><div class="out-txt" style="font-size:13px">' + escHtml(d.best_time || '') + '</div></div>'
    + '</div></div>'
    + '<div style="margin-top:12px"><button class="btn-more" onclick="generateContent()">Regenerate ↻</button></div>';
}

function copyEl(id, btn) {
  navigator.clipboard.writeText(document.getElementById(id).innerText).then(function () {
    var o = btn.textContent; btn.textContent = 'Copied!'; setTimeout(function () { btn.textContent = o; }, 1500);
  });
}
function copyHashtags(btn) {
  navigator.clipboard.writeText(window._lastHashtags || '').then(function () {
    var o = btn.textContent; btn.textContent = 'Copied!'; setTimeout(function () { btn.textContent = o; }, 1500);
  });
}
function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
