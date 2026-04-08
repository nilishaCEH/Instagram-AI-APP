/* ── State ── */
var lib      = [];
var selIds   = new Set();
var imgN     = 0;
var state    = { type: 'feed', topic: '', tone: 'fun & energetic', hs: 'mixed' };
var webhookUrl = localStorage.getItem('ig_webhook') || '';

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
  if (webhookUrl) document.getElementById('webhook-url').value = webhookUrl;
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

/* ── Build Option UI ── */
function buildUI() {
  var tg = document.getElementById('type-grid');
  tg.innerHTML = TYPES.map(function (t) {
    return '<button class="opt' + (t.v === state.type ? ' on' : '') + '" data-g="type" data-v="' + t.v + '">'
      + '<span class="ico">' + t.i + '</span>'
      + '<span class="lbl-sm">' + t.l + '</span>'
      + '</button>';
  }).join('');

  var topg = document.getElementById('topic-grid');
  topg.innerHTML = TOPICS.map(function (t) {
    return '<button class="opt' + (t.v === state.topic ? ' on' : '') + '" data-g="topic" data-v="' + t.v + '">' + t.l + '</button>';
  }).join('');

  var tr = document.getElementById('tone-row');
  tr.innerHTML = TONES.map(function (t) {
    var v = t.toLowerCase();
    return '<span class="chip' + (v === state.tone ? ' on' : '') + '" data-g="tone" data-v="' + v + '">' + t + '</span>';
  }).join('');

  var hg = document.getElementById('hs-grid');
  hg.innerHTML = HS_LIST.map(function (h) {
    return '<button class="opt' + (h.v === state.hs ? ' on' : '') + '" data-g="hs" data-v="' + h.v + '">' + h.l + '</button>';
  }).join('');
}

/* ── Delegated Click Handler ── */
function handleDelegatedClicks(e) {
  /* Option / chip selection */
  var el = e.target.closest('[data-g]');
  if (el) {
    var g = el.dataset.g, v = el.dataset.v;
    if (g === 'type') state.type = v;
    else if (g === 'topic') { state.topic = v; document.getElementById('custom-topic').value = ''; }
    else if (g === 'tone') state.tone = v;
    else if (g === 'hs') state.hs = v;
    buildUI();
    return;
  }
  /* Delete image */
  var delBtn = e.target.closest('[data-del]');
  if (delBtn) {
    e.stopPropagation();
    var id = delBtn.dataset.del;
    lib = lib.filter(function (i) { return i.id !== id; });
    selIds.delete(id);
    renderLib();
    return;
  }
  /* Select image thumb */
  var thumb = e.target.closest('.img-thumb');
  if (thumb && thumb.dataset.id) {
    var tid = thumb.dataset.id;
    selIds.has(tid) ? selIds.delete(tid) : selIds.add(tid);
    renderLib();
  }
}

/* ── Delegated Change Handler ── */
function handleDelegatedChange(e) {
  if (e.target.dataset.lbl) {
    var img = lib.find(function (i) { return i.id === e.target.dataset.lbl; });
    if (img) img.label = e.target.value;
    updateStats();
  }
}

/* ── Tab Switching ── */
function showTab(t) {
  ['lib', 'create', 'setup'].forEach(function (id) {
    document.getElementById('tab-' + id).classList.toggle('active', id === t);
    document.getElementById('panel-' + id).classList.toggle('active', id === t);
  });
  if (t === 'create') refreshImgStatus();
}

/* ── Upload Setup ── */
function setupUpload() {
  var dz   = document.getElementById('drop-zone');
  var fin  = document.getElementById('file-in');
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
      var id = 'i' + (++imgN);
      lib.push({ id: id, src: ev.target.result, label: f.name.replace(/\.[^.]+$/, ''), mtype: f.type || 'image/jpeg' });
      renderLib();
    };
    r.readAsDataURL(f);
  });
}

/* ── Render Library ── */
function renderLib() {
  var grid  = document.getElementById('img-grid');
  var empty = document.getElementById('empty-lib');
  empty.style.display = lib.length ? 'none' : 'block';
  grid.innerHTML = lib.map(function (img) {
    return '<div class="img-thumb' + (selIds.has(img.id) ? ' sel' : '') + '" data-id="' + img.id + '">'
      + '<img src="' + img.src + '" alt="' + escHtml(img.label) + '">'
      + '<div class="chk"><svg viewBox="0 0 10 10"><polyline points="2,5 4,8 8,3" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></div>'
      + '<button class="del-x" data-del="' + img.id + '" title="Remove">&#x2715;</button>'
      + '<div class="img-lbl"><input type="text" value="' + escHtml(img.label) + '" placeholder="Label…" data-lbl="' + img.id + '" onclick="event.stopPropagation()"></div>'
      + '</div>';
  }).join('');
  updateStats();
}

/* ── Update Stats ── */
function updateStats() {
  document.getElementById('s-total').textContent = lib.length;
  document.getElementById('s-sel').textContent   = selIds.size;
  document.getElementById('s-lbl').textContent   = lib.filter(function (i) { return i.label && i.label.trim(); }).length;
  var row = document.getElementById('sel-action-row');
  row.style.display = selIds.size > 0 ? 'flex' : 'none';
  document.getElementById('sel-txt').textContent = selIds.size + ' selected';
  var badge = document.getElementById('lib-badge');
  badge.style.display = lib.length > 0 ? 'inline' : 'none';
  badge.textContent = lib.length;
}

function clearSel() { selIds.clear(); renderLib(); }

/* ── Image Status Bar (Create panel) ── */
function refreshImgStatus() {
  var sel = lib.filter(function (i) { return selIds.has(i.id); });
  var bar = document.getElementById('img-status');
  var ww  = document.getElementById('webhook-warning');
  ww.style.display = webhookUrl ? 'none' : 'block';

  if (lib.length === 0) {
    bar.innerHTML = '<div class="warn-box">No images in library yet. '
      + '<span class="link-action" onclick="showTab(\'lib\')">Go to Image Library ↗</span>'
      + ' to upload product photos. You can still generate text-only content.</div>';
  } else if (sel.length === 0) {
    bar.innerHTML = '<div class="warn-box">You have ' + lib.length + ' image' + (lib.length > 1 ? 's' : '') + ' but none selected. '
      + '<span class="link-action" onclick="showTab(\'lib\')">Go to Image Library ↗</span>'
      + ', tap images to select (green border = selected), then come back.</div>';
  } else {
    var thumbs = sel.map(function (i) { return '<img class="sel-thumb" src="' + i.src + '" title="' + escHtml(i.label) + '">'; }).join('');
    bar.innerHTML = '<div class="info-box" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">'
      + '<div class="selected-preview">' + thumbs + '</div>'
      + '<div><strong>' + sel.length + ' image' + (sel.length > 1 ? 's' : '') + ' selected</strong><br>'
      + '<span style="font-size:12px;opacity:.8">AI will analyze your real product photos</span></div>'
      + '</div>';
  }
}

/* ── Save Webhook ── */
function saveWebhook() {
  webhookUrl = document.getElementById('webhook-url').value.trim();
  localStorage.setItem('ig_webhook', webhookUrl);
  var msg = document.getElementById('webhook-saved');
  msg.style.display = 'block';
  setTimeout(function () { msg.style.display = 'none'; }, 2500);
}

/* ── Generate Content ── */
async function generateContent() {
  var btn      = document.getElementById('gen-btn');
  var out      = document.getElementById('output-area');
  var sel      = lib.filter(function (i) { return selIds.has(i.id); });
  var hasImgs  = sel.length > 0;
  var topic    = document.getElementById('custom-topic').value.trim() || state.topic || 'probiotic fizzy beverages';
  var typeLabel= TYPE_LABELS[state.type];
  var hsInstr  = state.hs === 'niche'
    ? '10-12 niche hashtags only (under 500K posts each)'
    : '20-25 hashtags mixing broad (1M+), mid (100K-1M), and niche (under 100K)';

  btn.disabled    = true;
  btn.textContent = hasImgs ? 'Analyzing your photos…' : 'Generating content…';
  out.innerHTML   = '<div class="loading">Crafting your Instagram content<span class="loading-dots"></span></div>';

  try {
    var result;
    if (webhookUrl) {
      result = await callViaWebhook(sel, topic, typeLabel, hsInstr);
    } else {
      result = await callDirectAPI(sel, topic, typeLabel, hsInstr, hasImgs);
    }
    renderOutput(result, sel);
  } catch (err) {
    out.innerHTML = '<div class="err-box">'
      + '<strong>Error:</strong> ' + escHtml(err.message || 'Something went wrong.') + '<br><br>'
      + 'If you see a CORS error, go to the <strong>API Setup</strong> tab and add your Make.com webhook URL.'
      + '</div>';
  }

  btn.disabled    = false;
  btn.textContent = 'Generate Instagram Content';
}

/* ── Call via Make.com Webhook ── */
async function callViaWebhook(sel, topic, typeLabel, hsInstr) {
  var payload = {
    brand:              'Probiotic Fizzy Beverages',
    type:               state.type,
    type_label:         typeLabel,
    topic:              topic,
    tone:               state.tone,
    hashtag_strategy:   state.hs,
    hashtag_instruction:hsInstr,
    image_count:        sel.length,
    images:             sel.map(function (i) { return { label: i.label, mtype: i.mtype, data: i.src.split(',')[1] }; })
  };
  var resp = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!resp.ok) throw new Error('Webhook returned status ' + resp.status);
  var data = await resp.json();
  if (typeof data === 'string') return JSON.parse(data);
  return data;
}

/* ── Call Claude API Directly (CORS may block in browser) ── */
async function callDirectAPI(sel, topic, typeLabel, hsInstr, hasImgs) {
  var promptText = 'You are an expert Instagram content creator for a probiotic fizzy beverages brand — '
    + 'healthy, gut-friendly carbonated drinks with live cultures and natural flavors. '
    + 'Audience: health-conscious millennials and Gen Z.\n\n'
    + (hasImgs
      ? 'Carefully analyze the ' + sel.length + ' product image(s) provided (labeled: '
        + sel.map(function (i) { return i.label; }).join(', ')
        + '). Base content on what you actually see in these photos.\n\n'
      : '')
    + 'Create a ' + typeLabel + ' about: "' + topic + '". Tone: ' + state.tone + '.\n\n'
    + 'Return ONLY a valid JSON object, no markdown, no extra text:\n'
    + '{\n'
    + '  "hook": "scroll-stopping opening line under 10 words",\n'
    + '  "caption": "full caption with emojis and CTA",\n'
    + '  "hashtags": ["array of hashtags — ' + hsInstr + '"],\n'
    + '  "visual_tip": "specific tip for shooting this product for Instagram",\n'
    + (hasImgs ? '  "image_analysis": "2-3 sentences on what you see in the photos",\n' : '')
    + '  "cta": "the call-to-action used",\n'
    + '  "best_time": "best time to post this content type"\n'
    + '}';

  var msgContent = [];
  if (hasImgs) {
    sel.forEach(function (img) {
      msgContent.push({ type: 'image', source: { type: 'base64', media_type: img.mtype, data: img.src.split(',')[1] } });
    });
  }
  msgContent.push({ type: 'text', text: promptText });

  var resp = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{ role: 'user', content: msgContent }]
    })
  });
  var data = await resp.json();
  if (data.error) throw new Error(data.error.message);
  var raw = data.content.map(function (c) { return c.text || ''; }).join('');
  return JSON.parse(raw.replace(/```json|```/g, '').trim());
}

/* ── Render Output ── */
function renderOutput(d, imgs) {
  var hs = Array.isArray(d.hashtags)
    ? d.hashtags.map(function (h) { return '<span class="tag">' + escHtml(h.startsWith('#') ? h : '#' + h) + '</span>'; }).join('')
    : '';
  window._lastHashtags = Array.isArray(d.hashtags)
    ? d.hashtags.map(function (h) { return h.startsWith('#') ? h : '#' + h; }).join(' ')
    : '';

  var imgSection = '';
  if (imgs.length) {
    var thumbs = imgs.map(function (i) { return '<img class="sel-thumb" src="' + i.src + '" title="' + escHtml(i.label) + '">'; }).join('');
    imgSection = '<div class="out-sec">'
      + '<div class="out-lbl">Images used</div>'
      + '<div class="selected-preview">' + thumbs + '</div>'
      + (d.image_analysis ? '<div class="detail-box">' + escHtml(d.image_analysis) + '</div>' : '')
      + '</div>';
  }

  document.getElementById('output-area').innerHTML =
    '<div class="out-card">'
    + imgSection
    + '<div class="out-sec"><div class="out-lbl">Hook</div><div class="out-txt hook-txt" id="hook-txt">' + escHtml(d.hook || '') + '</div></div>'
    + '<div class="out-sec"><div class="out-lbl">Caption</div><div class="out-txt" id="cap-txt">' + escHtml(d.caption || '') + '</div>'
    + '<button class="btn-copy" onclick="copyEl(\'cap-txt\', this)">Copy caption</button></div>'
    + '<div class="out-sec"><div class="out-lbl">Hashtags</div><div class="tags-wrap">' + hs + '</div>'
    + '<button class="btn-copy" onclick="copyHashtags(this)">Copy all hashtags</button></div>'
    + '<div class="out-sec"><div class="out-lbl">Visual tip</div><div class="detail-box">' + escHtml(d.visual_tip || '') + '</div></div>'
    + '<div class="out-sec meta-row">'
    + '<div class="meta-item"><div class="out-lbl">CTA</div><div class="out-txt" style="font-size:13px">' + escHtml(d.cta || '') + '</div></div>'
    + '<div class="meta-item"><div class="out-lbl">Best time to post</div><div class="out-txt" style="font-size:13px">' + escHtml(d.best_time || '') + '</div></div>'
    + '</div>'
    + '</div>'
    + '<div style="margin-top:12px">'
    + '<button class="btn-more" onclick="generateContent()">Regenerate ↻</button>'
    + '<button class="btn-more" onclick="generateContent()">More variations ↗</button>'
    + '</div>';
}

/* ── Copy Helpers ── */
function copyEl(id, btn) {
  var el = document.getElementById(id);
  if (!el) return;
  navigator.clipboard.writeText(el.innerText).then(function () {
    var o = btn.textContent; btn.textContent = 'Copied!';
    setTimeout(function () { btn.textContent = o; }, 1500);
  });
}
function copyHashtags(btn) {
  navigator.clipboard.writeText(window._lastHashtags || '').then(function () {
    var o = btn.textContent; btn.textContent = 'Copied!';
    setTimeout(function () { btn.textContent = o; }, 1500);
  });
}

/* ── Utility ── */
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
