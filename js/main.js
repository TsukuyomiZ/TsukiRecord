(function () {
  const overlay = document.getElementById('player-overlay');
  const caption = overlay.querySelector('.player-caption');
  const page = document.getElementById('track-page');
  const rail = document.getElementById('tp-rail');
  let busy = false;
  let timers = [];

  // ===== 曲目資料：標題、標籤色、Track List 內容（自行編輯這裡即可） =====
  const TRACKS = {
    '01': {
      title: '關於我', label: '#6f6c4b',
      items: [
        ['#1', 'Jacky Li', 'Based in Taiwan'],
        ['#2', '軟體與資料', '日常的主旋律'],
        ['#3', '黑膠與老設計', '靈感來源'],
        ['#4', '這個網站', '正在錄製中'],
        ['#5', '（自訂欄位）', '換成你的介紹'],
      ],
    },
    '02': {
      title: '工作經歷', label: '#d98e3b',
      items: [
        ['#1', '現職公司／職稱', '2023 — Now'],
        ['#2', '前一份工作', '2020 — 2023'],
        ['#3', '更早之前', '2018 — 2020'],
        ['#4', '實習經歷', '2017'],
        ['#5', '（依序補上）', ''],
      ],
    },
    '03': {
      title: '專案作品', label: '#5d7485',
      items: [
        ['#1', '專案一', 'Python × Power BI'],
        ['#2', '專案二', 'JavaScript × 自動化'],
        ['#3', '專案三', 'Excel VBA'],
        ['#4', '專案四', 'SQL × 報表'],
        ['#5', '（持續發行中）', ''],
      ],
    },
    '04': {
      title: '技能專長', label: '#c4553a',
      items: [
        ['#1', 'Python', '資料處理 × 自動化'],
        ['#2', 'JavaScript', '網頁 × 互動'],
        ['#3', 'SQL', '資料查詢'],
        ['#4', 'HTML × CSS', '版面與設計'],
        ['#5', 'Power BI', '視覺化報表'],
        ['#6', 'Excel × VBA', '辦公自動化'],
        ['#7', 'Git', '版本控制'],
        ['#8', '（你的其他技術）', ''],
      ],
    },
    '05': {
      title: '興趣收藏', label: '#7a8a5e',
      items: [
        ['#1', '黑膠唱片', '收藏中'],
        ['#2', '音樂', '常駐歌單'],
        ['#3', '攝影', '街拍'],
        ['#4', '閱讀', '設計 × 科技'],
        ['#5', '（自訂欄位）', ''],
      ],
    },
    '06': {
      title: '聯絡方式', label: '#a8815a',
      items: [
        ['#1', 'Email', 'jacky.li015@pouchen.com'],
        ['#2', 'LinkedIn', '（放上連結）'],
        ['#3', 'GitHub', '（放上連結）'],
        ['#4', 'Instagram', '（放上帳號）'],
      ],
    },
  };

  const stage = page.querySelector('.tp-stage');
  const rpmEl = page.querySelector('.tp-stage-bar .rpm');
  const itemsEl = document.getElementById('tp-items');
  const RPM_STANDBY = '<b>◦ Standby</b> · 33⅓ RPM · Stereo';

  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  // 停止播放：唱盤靜止、收起模糊層與文字
  function stopPlaying() {
    stage.classList.remove('playing');
    rpmEl.innerHTML = RPM_STANDBY;
    itemsEl.querySelectorAll('li.playing').forEach(function (li) {
      li.classList.remove('playing');
    });
  }

  // 播放指定 item：該列亮起、唱盤旋轉、三層舞台（唱盤→模糊→文字）
  function playItem(li, it) {
    stopPlaying();
    li.classList.add('playing');
    stage.classList.add('playing');
    rpmEl.innerHTML = '<b>● Now Playing</b> · ' + it[1];
    document.getElementById('tps-eyebrow').textContent = it[0] + ' · Now Playing';
    document.getElementById('tps-title').textContent = it[1];
    document.getElementById('tps-sub').textContent = it[2] || '';
  }

  let currentTrackId = null;

  function openTrack(id) {
    const t = TRACKS[id];
    if (!t) return;
    currentTrackId = id;
    stopPlaying(); // 切換曲目時回到待機
    page.style.setProperty('--label', t.label);
    // 封面貼紙：路徑以 index.html 為基準，載不到就整個藏起來
    const cover = document.getElementById('tp-cover');
    cover.onerror = function () { cover.hidden = true; };
    cover.hidden = false;
    cover.src = 'img/track-' + id + '.jpg';
    document.getElementById('tp-no').textContent = 'TRK-' + id + ' · Side A';
    document.getElementById('tp-title').textContent = t.title;
    itemsEl.innerHTML = t.items.map(function (it) {
      return '<li>' +
        '<span class="no">' +
          '<span class="num">' + it[0] + '</span>' +
          '<span class="eq"><i></i><i></i><i></i></span>' +
        '</span>' +
        '<span class="name">' + it[1] +
          (it[2] ? '<small>' + it[2] + '</small>' : '') +
        '</span>' +
        '<span class="tp-play-cell">' +
          '<button class="tp-play" aria-label="Play ' + it[1] + '">' +
            '<svg class="ic-play" viewBox="0 0 10 12" width="10" height="12"><path d="M0 0 L10 6 L0 12 Z" fill="currentColor"/></svg>' +
            '<svg class="ic-pause" viewBox="0 0 10 12" width="10" height="12"><path d="M1 0 h2.6 v12 h-2.6 Z M6.4 0 h2.6 v12 h-2.6 Z" fill="currentColor"/></svg>' +
          '</button>' +
        '</span>' +
        '</li>';
    }).join('');
    // 綁定每列的播放按鈕：點擊播放，再點一次暫停
    itemsEl.querySelectorAll('.tp-play').forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        const li = btn.closest('li');
        const wasPlaying = li.classList.contains('playing');
        if (wasPlaying) { stopPlaying(); }
        else { playItem(li, t.items[idx]); }
      });
    });
    rail.querySelectorAll('button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.id === id);
    });
    page.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeTrackPage() {
    stopPlaying();
    page.classList.remove('open');
    document.body.style.overflow = '';
  }

  // Eject 退場動畫：入場的反向（指針停止 → 唱臂抬回 → 唱片飛回 → 淡出），約 2 秒
  function ejectWithAnimation() {
    if (busy || !page.classList.contains('open')) return;
    busy = true;

    const t = TRACKS[currentTrackId] || {};
    if (t.label) overlay.style.setProperty('--label', t.label);
    caption.textContent = 'Ejecting · ' + (t.title || '');

    // 瞬間佈置起始狀態：畫面放大、唱片在轉盤上、唱臂壓著、旋轉中
    overlay.classList.add('no-anim', 'visible', 'landed', 'arm-on', 'spinning', 'zoom', 'eject');
    void overlay.offsetHeight; // 強制 reflow，讓 no-anim 狀態先生效
    overlay.classList.remove('no-anim');
    closeTrackPage();

    later(function () { overlay.classList.remove('zoom'); }, 30);      // 畫面縮回（un-zoom）
    later(function () { overlay.classList.remove('spinning'); }, 500); // 唱片停轉、指示燈熄滅
    later(function () { overlay.classList.remove('arm-on'); }, 750);   // 唱臂抬回
    later(function () { overlay.classList.remove('landed'); }, 1300);  // 唱片飛回上方
    later(function () { overlay.classList.remove('visible'); }, 1750); // 背景淡出
    later(function () {
      overlay.classList.remove('eject');
      busy = false;
    }, 2000);
  }

  // 左側細軌：直接切換曲目（hover 展開顯示標題）
  Object.keys(TRACKS).forEach(function (id) {
    const b = document.createElement('button');
    b.innerHTML = '<span class="rn">' + id + '</span><span class="rt">' + TRACKS[id].title + '</span>';
    b.dataset.id = id;
    b.setAttribute('aria-label', 'TRK-' + id + ' ' + TRACKS[id].title);
    b.addEventListener('click', function () { openTrack(id); });
    rail.appendChild(b);
  });

  // 點唱片卡片 → 播放機動畫 → 進內頁
  document.querySelectorAll('.record').forEach(function (card, i) {
    const trackId = String(i + 1).padStart(2, '0');
    card.addEventListener('click', function () {
      if (busy) return;
      busy = true;

      const label = getComputedStyle(card).getPropertyValue('--label').trim();
      const title = card.querySelector('.title').textContent;
      overlay.style.setProperty('--label', label);
      caption.textContent = 'Now Playing · ' + title;

      overlay.classList.add('visible');
      later(function () { overlay.classList.add('landed'); }, 150);   // 唱片落到轉盤
      later(function () { overlay.classList.add('arm-on'); }, 800);   // 唱臂擺上
      later(function () { overlay.classList.add('spinning'); }, 1350); // 開始旋轉
      later(function () { overlay.classList.add('zoom'); }, 1550);    // 放大轉場
      later(function () {
        openTrack(trackId);
        overlay.classList.remove('visible', 'landed', 'arm-on', 'spinning', 'zoom');
        busy = false;
      }, 2000);
    });
  });

  document.querySelectorAll('.eject-btn').forEach(function (btn) {
    btn.addEventListener('click', ejectWithAnimation);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (busy) { // 動畫中按 Esc 直接取消
      clearTimers();
      overlay.classList.remove('visible', 'landed', 'arm-on', 'spinning', 'zoom', 'eject', 'no-anim');
      busy = false;
      return;
    }
    ejectWithAnimation();
  });
})();
