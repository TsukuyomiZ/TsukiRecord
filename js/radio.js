/* ===== 右下角電台：AI 導覽聊天室窗 =====
   訊息送到 api/chat.mjs，由它帶金鑰去問 Gemini。前端不放任何金鑰。
   AI 回覆裡的 [[03]]、[[03#7]] 會變成按鈕，點了直接打開對應的唱片。 */
(function () {
  // 網頁和 API 都在 Vercel，同網域直接用相對路徑
  const API_URL = '/api/chat';
  const GREETING = '歡迎收聽寰宇電台，你在宇宙中接收到了這一絲訊號，想了解作者的經歷、技能或專案，都可以調頻接收。';
  const SUGGESTIONS = ['作者是做什麼的？', '擅長哪些技術？', '推薦幾個專案給我看'];
  const ERRORS = {
    rate_limited: '現在點播的人有點多，請稍等一分鐘再試。',
    not_configured: '電台還沒接上訊號，請先逛逛唱片，或直接來信聯絡作者。',
    fallback: '訊號不太穩，沒有收到回覆，請再試一次。',
  };
  const MAX_HISTORY = 11;
  const TIMEOUT_MS = 25000;

  const root = document.getElementById('radio');
  if (!root) return;
  // GitHub Pages 沒有後端，舊網址上不顯示電台
  if (location.hostname.endsWith('.github.io')) { root.hidden = true; return; }
  const toggleBtn = document.getElementById('radio-toggle');
  const panel = document.getElementById('radio-panel');
  const log = document.getElementById('radio-log');
  const chips = document.getElementById('radio-chips');
  const form = document.getElementById('radio-form');
  const input = document.getElementById('radio-input');
  const sendBtn = form.querySelector('button');
  const TRACKS = globalThis.SITE_TRACKS;

  const history = [];   // 只存成功的問答：{ role: 'user' | 'model', text }
  let pending = false;
  let warmed = false;

  /* ---------- 液晶頻率：七段顯示器 ---------- */
  const freqSvg = document.getElementById('radio-freq');
  const statusEl = document.getElementById('radio-status');
  // 七段依序為 a b c d e f g（上、右上、右下、下、左下、左上、中）
  const SEGMENTS = ['M4 2h10', 'M16 4v10', 'M16 18v10', 'M4 30h10', 'M2 18v10', 'M2 4v10', 'M4 16h10'];
  const DIGITS = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
  const DIGIT_X = [0, 22, 44, 69];
  let freq = 991;        // 單位 0.1 MHz，用整數避免小數誤差
  let scanTimer = null;

  function drawFreq(f) {
    const chars = String(f).padStart(4, ' ');
    freqSvg.innerHTML = DIGIT_X.map(function (x, i) {
      const lit = DIGITS[chars[i]] || '';   // 空白 → 全暗
      return '<g transform="translate(' + x + ')">' + SEGMENTS.map(function (d, s) {
        return '<path d="' + d + '"' + (lit.includes('abcdefg'[s]) ? ' class="on"' : '') + '/>';
      }).join('') + '</g>';
    }).join('') + '<circle cx="65.5" cy="30" r="1.8"/>';
  }
  // FM 頻段 87.5 – 108.0，保證和目前頻率不同
  function randomFreq() {
    let f;
    do { f = 875 + Math.floor(Math.random() * 206); } while (f === freq);
    return f;
  }
  function startScan() {
    statusEl.textContent = 'TUNING';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let f = freq;
    scanTimer = setInterval(function () {
      f = f >= 1080 ? 875 : f + 1;
      drawFreq(f);
    }, 45);
  }
  function lockFreq(f) {
    clearInterval(scanTimer);
    freq = f;
    drawFreq(f);
    statusEl.textContent = 'STEREO';
  }

  // 第一次打開時先叫醒後端函式，減少第一個提問的冷啟動等待；失敗也無所謂
  function warmUp() {
    if (warmed) return;
    warmed = true;
    fetch(API_URL).catch(function () {});
  }

  function setOpen(open) {
    root.classList.toggle('open', open);
    panel.inert = !open;
    toggleBtn.setAttribute('aria-expanded', String(open));
    toggleBtn.setAttribute('aria-label', open ? '關閉電台' : '打開電台，詢問 AI 導覽員');
    if (open) warmUp();
    if (open) input.focus({ preventScroll: true });
    else toggleBtn.focus({ preventScroll: true });
  }

  function scrollToEnd() { log.scrollTop = log.scrollHeight; }

  // 一律用文字節點組出來，不用 innerHTML，AI 回覆就不可能插入標籤
  function appendText(el, text) {
    const re = /https?:\/\/[\w.\-/?=&%#~+]*[\w/]/g;
    let last = 0, m;
    while ((m = re.exec(text))) {
      el.appendChild(document.createTextNode(text.slice(last, m.index)));
      const a = document.createElement('a');
      a.href = a.textContent = m[0];
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      el.appendChild(a);
      last = m.index + m[0].length;
    }
    el.appendChild(document.createTextNode(text.slice(last)));
  }

  function addMessage(kind, text) {
    const el = document.createElement('div');
    el.className = 'radio-msg ' + kind;
    appendText(el, text);
    log.appendChild(el);
    scrollToEnd();
    return el;
  }

  // 拆出導覽代碼；不存在的代碼直接丟掉
  function parseReply(raw) {
    const links = [];
    // AI 有時會用頓號隔開代碼，先去掉，免得畫面上留下孤立的標點
    const text = raw.replace(/\]\][\s、，,]+(?=\[\[)/g, ']]').replace(/\[\[(\d{2})(#\d+)?\]\]/g, function (_, id, no) {
      const t = TRACKS[id];
      if (!t) return '';
      const idx = no ? t.items.findIndex(function (it) { return it[0] === no; }) : 0;
      const dup = links.some(function (l) { return l.id === id && l.idx === idx; });
      if (idx >= 0 && !dup) {
        links.push({ id: id, idx: idx, label: no ? t.items[idx][1] : t.title });
      }
      return '';
    }).replace(/\*\*/g, '').replace(/[ \t]+\n/g, '\n').trim();
    return { text: text, links: links.slice(0, 3) };
  }

  function addLinks(links) {
    if (!links.length) return;
    const box = document.createElement('div');
    box.className = 'radio-links';
    links.forEach(function (l) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = '▶ ' + l.label;
      b.addEventListener('click', function () {
        const opened = window.SiteGuide && window.SiteGuide.open(l.id, l.idx);
        // 視窗不夠寬時聊天室窗會蓋住內頁說明，跳轉後自動收起（對話會保留）
        if (opened && window.matchMedia('(max-width: 1280px)').matches) setOpen(false);
      });
      box.appendChild(b);
    });
    log.appendChild(box);
    scrollToEnd();
  }

  async function ask(text) {
    const ctrl = new AbortController();
    const timer = setTimeout(function () { ctrl.abort(); }, TIMEOUT_MS);
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: history.concat({ role: 'user', text: text }).slice(-MAX_HISTORY),
        }),
        signal: ctrl.signal,
      });
      const data = await res.json().catch(function () { return {}; });
      if (!res.ok || !data.text) throw new Error(data.error || 'fallback');
      return data.text;
    } finally {
      clearTimeout(timer);
    }
  }

  async function send(text) {
    text = text.trim();
    if (!text || pending) return;
    pending = true;
    sendBtn.disabled = true;
    chips.hidden = true;
    input.value = '';
    addMessage('user', text);
    const waiting = addMessage('bot waiting', '調頻中…');
    startScan();
    let nextFreq = freq;
    try {
      const raw = await ask(text);
      waiting.remove();
      nextFreq = randomFreq();   // 每次收到回答就換一個頻率
      const reply = parseReply(raw);
      addMessage('bot', reply.text || '點下面的按鈕看看：');
      addLinks(reply.links);
      history.push({ role: 'user', text: text }, { role: 'model', text: raw });
    } catch (e) {
      waiting.remove();
      addMessage('bot error', ERRORS[e.message] || ERRORS.fallback);
      if (!input.value) input.value = text;   // 把問題放回去，方便重送
    } finally {
      lockFreq(nextFreq);
      pending = false;
      sendBtn.disabled = false;
    }
  }

  toggleBtn.addEventListener('click', function () { setOpen(!root.classList.contains('open')); });
  document.getElementById('radio-close').addEventListener('click', function () { setOpen(false); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    send(input.value);
  });
  // 焦點在電台裡時，Esc 只收起電台，不要連內頁一起 Eject；選字中的 Esc 交給輸入法
  root.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !root.classList.contains('open')) return;
    e.stopPropagation();
    if (!e.isComposing) setOpen(false);
  });

  SUGGESTIONS.forEach(function (q) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = q;
    b.addEventListener('click', function () { send(q); });
    chips.appendChild(b);
  });
  drawFreq(freq);
  addMessage('bot', GREETING);
})();
