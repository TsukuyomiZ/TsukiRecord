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
    const text = raw.replace(/\[\[(\d{2})(#\d+)?\]\]/g, function (_, id, no) {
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
        // 小螢幕上聊天室窗會蓋住內容，跳轉後自動收起
        if (opened && window.matchMedia('(max-width: 760px)').matches) setOpen(false);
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
    try {
      const raw = await ask(text);
      waiting.remove();
      const reply = parseReply(raw);
      addMessage('bot', reply.text || '點下面的按鈕看看：');
      addLinks(reply.links);
      history.push({ role: 'user', text: text }, { role: 'model', text: raw });
    } catch (e) {
      waiting.remove();
      addMessage('bot error', ERRORS[e.message] || ERRORS.fallback);
      if (!input.value) input.value = text;   // 把問題放回去，方便重送
    } finally {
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
  addMessage('bot', GREETING);
})();
