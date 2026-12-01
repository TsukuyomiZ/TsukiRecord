(function () {
  const overlay = document.getElementById('player-overlay');
  const caption = overlay.querySelector('.player-caption');
  const page = document.getElementById('track-page');
  const rail = document.getElementById('tp-rail');
  let busy = false;
  let timers = [];

  // ===== 曲目資料：標題、標籤色、Track List 內容（自行編輯這裡即可） =====
  // 每一列格式：[編號, 名稱, 小字副標, 播放時的詳細說明（可省略）, 狀態（可省略：'done' 已完成 / 'wip' 開發中）]
  const TRACKS = {
    '01': {
      title: '關於我', label: '#6f6c4b',
      music: 'music/aboutme.mp3', musicTitle: 'Midnight Shuffle',
      items: [
        // 詳細說明用 \n 斷行，每一行會被排成一個帶「·」的條列項
        ['#1', '李仁傑 · Jacky Li', 'APP × 全端工程師',
          '· 台南應用科技大學 資訊管理系畢業（四技 · 2016/9 — 2020/6）。\n' +
          '· 從 ASP.NET 網頁後端，到 Vue、Flutter 的前端與跨平台 APP，也在 GIS 領域用 ArcGIS、Leaflet 開發過圖台系統。\n' +
          '· 希望職稱：後端工程師 · APP 開發軟體工程師\n' +
          '· 希望地點：南投縣、台中市，對遠端工作有意願。'],
      ],
    },
    '02': {
      title: '工作經歷', label: '#d98e3b',
      items: [
        ['#1', '寶成工業股份有限公司', '資深高級工程師 · 2026/1 — Now',
          '後端工程師｜鞋類製造業，500 人以上規模。\n' +
          '主要負責後端系統的架構設計、API 開發與維運，使用 Node.js、Express 建置後端服務，並以 MongoDB 作為主要資料庫。隨著專案需求持續擴充，負責開發與維護數百支 API，涵蓋多項核心業務功能。\n' +
          '同時負責 AWS 雲端環境的伺服器部署、設定與維護，確保系統穩定運行。專案前期因團隊人力配置需求，在完成後端業務開發後，也支援 Angular 前端開發，透過 AI 輔助快速熟悉 Angular 技術與開發流程，協助完成前後端功能整合。\n' +
          '在專案開發過程中，與前端團隊密切合作，參與 API 規格制定、前後端串接及功能整合，累積完整的後端開發、雲端部署與跨前後端協作經驗。'],
        ['#2', 'NEC 台灣分公司', 'Analyst Programmer · 2024/8 — 2025/12',
          '香港商日本電氣香港有限公司台灣分公司，軟體工程師｜台中市西屯區，1 年 5 個月。負責 ArcGIS Pro／Server 相關開發、機場無人車購票平台與長照 APP 雙平台系統。'],
        ['#3', '采義科技有限公司', '系統工程師 · 2020/10 — 2024/4',
          '全端工程師｜台中市西屯區，3 年 7 個月。以 ASP.NET Framework + Ajax 開發網頁，也用 .NET Core + Vue 撰寫並以 IIS 上架；資料庫為 Microsoft SQL Server，並用 leaflet、ArcGIS 開發圖台。期間也為公司設計維運所需的表單與流程。'],
        ['#4', '實習經歷', '助理工程師 · 樹梅派教材製作',
          '大四下分別在兩家公司實習：第一家擔任助理工程師，分擔網頁的工作；第二家負責樹梅派教材的實作與教學影片拍攝。']
      ],
    },
    '03': {
      title: '專案作品', label: '#5d7485',
      music: 'music/project.mp3', musicTitle: 'Project',
      items: [
        ['#1', 'ArcGIS Pro 優化與轉檔 · ArcGIS Server 建設', 'ArcGIS Pro × Python × ArcPy × SQL Server',
          '以 ArcPy 處理地圖相關資料（例如距離之間的演算），並為 ArcGIS Pro 撰寫擴充功能，可列印當前地圖、顯示圖層。也利用 ArcPy 架設 ArcGIS Service，與 SQL Server 中的空間資料溝通，使資料可透過 API 查詢；並參與 ArcGIS Server 建設，依不同權限建立帳號進行管理。'],
        ['#2', '機場無人車購票平台系統', 'Vue × Java × WebSocket × Git',
          '前端以 Vue 開發、後端以 Java 開發，並以 WebSocket 進行資料傳遞，讓使用者／操作者看到不同畫面。與其他工程師協同合作，使用 Git 進行版本控制；並運用 AI 進行程式碼優化與架構改善。'],
        ['#3', '長照 APP 雙平台系統', 'Python × Flutter × Raspberry Pi',
          '以 Python 和 Flutter 開發，搭配樹梅派與硬體（或硬體 API）溝通，打造可偵測心率、追蹤健康狀況的感應系統；出現異常時會於網頁上發出警示聲音，達到照護效果。'],
        ['#4', '國土測量系統（Web）', 'HTML × JS × Bootstrap × ArcGIS JS',
          '以 HTML + JS + Bootstrap 結合 ArcGIS JS 開發並設有 RWD。由我與客戶對接、訪談，前輩控管時程。實作點位之間的距離計算、地圖上繪圖並將結果存回資料庫，登入方式含 AD 登入與憑證卡登入。應用 WebSocket 讓多人共同操作圖台時能即時看見對方的新增、刪除與編輯；資料庫設有雙向複寫機制。'],
        ['#5', '地籍盤點系統（Web）', 'Vue.js × Bootstrap × RFID × WebSocket',
          '協助將盤點作業從紙本電子化，提供基本建單。盤點時以平板搭配 RFID 掃描器藍芽連線，再由平板以 WebSocket 將資料傳回資料庫，實現即時盤點；系統設有隨機抽樣，自動篩選近期尚未盤點的物品。後台具權限控制，網站亦通過弱點掃描並處理低等級風險。'],
        ['#6', '文物盤點系統（Android）', 'Android Studio × RFID × Bluetooth',
          '以 Android Studio 開發、帳密登入。盤點時透過 RFID 掃描器以藍芽連接，將掃描到的文物編碼傳回資料庫比對，實現即時盤點；並設有隨機抽樣自動篩選近期尚未盤點的物品，大幅提升作業效率。'],
        ['#7', '伊弗利特 · 火獄之楔 模擬器', 'HTML × JavaScript × Canvas × Node.js',
          'FF14 絕神兵 P2 伊弗利特（00:36 – 02:10）的機制模擬器，可單人練習或最多 4 人連線，空位由電腦自動完成機制。\n' +
          '線上版 · ff14-fire-dash-simu.onrender.com\n' +
          'GitHub · github.com/TsukuyomiZ/FF14-fire-dash-simu', 'done'],
        ['#8', '莊芳宜桌寵 · Claude Code Mod', 'TypeScript × PowerShell × SVG',
          'Claude Code 外掛：角色以對話泡泡說出回覆，處理中時顯示思考／工作／等你確認等姿勢；Windows 桌寵即時顯示每個 session 的狀態，跑完時歡呼並響一聲提醒。\n' +
          'GitHub · github.com/TsukuyomiZ/fangyi-pet', 'done'],
        ['#9', 'Shooting Hero', 'Canvas × Vanilla JS × Node.js × WebSocket',
          '回合制拋物線射擊網頁遊戲，支援 PVE 共鬥（最多 4 人）與 3v3 對戰。伺服器為唯一裁判，遊戲邏輯前後端共用一份；具公開／私人房間大廳、肉鴿關卡與版本履歷。\n' +
          '線上版 · shoooting-hero.onrender.com\n' +
          'GitHub · github.com/TsukuyomiZ/shoooting_hero', 'wip'],
        // 阿珠菜攤：repo 轉私人前先不放，之後要放回來把這段取消註解並重新編號
        // ['#10', '阿珠菜攤 · 訂單管理', 'Next.js × MongoDB × Gemini × LINE API × Vercel',
        //   '為家人打造的手機優先菜攤訂單系統，管理客戶、訂單、價目表與統計；可用 AI 解析文字訂單、LINE 自動收單，部署於 Vercel。\n' +
        //   '線上版 · a-zhu-veggie-stall.vercel.app\n' +
        //   'GitHub · github.com/TsukuyomiZ/AZhu-Veggie-Stall', 'done'],
        ['#10', '瑪奇英雄傳 Discord Bot', 'Node.js × Discord.js v14 × MongoDB Atlas × OCR',
          '瑪奇英雄傳的 Discord 機器人：角色屬性註冊（支援截圖 OCR 自動辨識）、角色間數值比較、關卡需求比對、粉末價格計算與每週更新提醒訂閱。\n' +
          'GitHub · github.com/TsukuyomiZ/maginobi-bot', 'done'],
        ['#11', '民俗除靈師：尋靈', 'Flutter × Google Maps × Geolocator × Camera',
          '結合地理定位的視覺小說手機遊戲：在真實地圖上遭遇鬼魂，透過相機畫面在黃紙上劃符戰鬥，搭配劇情對話系統。\n' +
          'GitHub · github.com/TsukuyomiZ/ghostcapture', 'wip'],
        ['#12', '（持續發行中）', '其他專案陸續補上'],
      ],
    },
    '04': {
      title: '技能專長', label: '#c4553a',
      items: [
        ['#1', 'Python', '資料處理 × ArcPy × 自動化'],
        ['#2', 'Java', '後端服務開發'],
        ['#3', 'JavaScript × jQuery × AJAX', '網頁互動與非同步資料傳輸'],
        ['#4', 'HTML × CSS × Bootstrap', '版面設計與 RWD 響應'],
        ['#5', 'ASP.NET Framework × .NET Core', '網頁後端 × IIS 部署'],
        ['#6', 'Vue.js', '前端框架'],
        ['#7', 'Flutter', '跨平台 APP 開發'],
        ['#8', 'MS SQL × MySQL', '資料庫設計與查詢'],
        ['#9', 'ArcGIS × Leaflet', 'GIS 圖台開發'],
        ['#10', 'WebSocket × LDAP × Bluetooth', '即時通訊與系統整合'],
        ['#11', 'Git', '版本控制'],
        ['#12', 'Excel × Word × PowerPoint × Access', '辦公室應用'],
      ],
    },
    '05': {
      title: '資格認證', label: '#7a8a5e',
      items: [
        ['#1', '乙級電腦軟體應用技術士', '勞動部勞動力發展署技能檢定中心'],
        ['#2', '丙級電腦軟體應用技術士', '勞動部勞動力發展署技能檢定中心'],
        ['#3', 'CCNA', 'Cisco'],
        ['#4', 'TQC+ 網頁設計專業人員', '財團法人中華民國電腦技能基金會'],
        ['#5', 'TQC∕EEC 網際網路及行動通訊', '財團法人中華民國電腦技能基金會'],
        ['#6', 'TQC 專業 e-office 人員', '財團法人中華民國電腦技能基金會'],
        ['#7', 'TQC-OA 系列', 'Word · Excel · PowerPoint · 中文輸入'],
        ['#8', '英文', '聽 / 說 / 讀 / 寫　中等'],
      ],
    },
    '06': {
      title: '聯絡方式', label: '#a8815a',
      items: [
        ['#1', 'Email', 'despair.612@gmail.com'],
        ['#2', '手機', '0976-212-839'],
        ['#3', '所在地', '南投縣草屯鎮'],
        ['#4', '遠端工作', '有意願 · 希望地點 南投 / 台中'],
        ['#5', 'LinkedIn', '（放上連結）'],
        ['#6', 'GitHub', 'https://github.com/TsukuyomiZ?tab=repositories'],
      ],
    },
  };

  // 專案狀態標籤
  const STATUS = { done: '已完成', wip: '開發中' };
  function statusBadge(s) {
    return STATUS[s] ? '<span class="tp-status ' + s + '">' + STATUS[s] + '</span>' : '';
  }

  // 詳細說明裡「標籤 · 網址」格式的行（例如「GitHub · github.com/xxx」）會變成可點的連結
  const LINK_LINE = /^([^·]+?) · ((?:https?:\/\/)?[\w.-]+\.[a-z]{2,}(?:\/\S*)?)$/i;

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
    document.getElementById('tps-eyebrow').textContent =
      it[0] + ' · Now Playing' + (STATUS[it[4]] ? ' · ' + STATUS[it[4]] : '');
    const titleEl = document.getElementById('tps-title');
    titleEl.textContent = it[1];
    // 標題較長時縮一級字，避免舞台文字爆版
    titleEl.classList.toggle('long', it[1].length > 12);
    document.getElementById('tps-sub').textContent = it[2] || '';
    const detail = document.getElementById('tps-detail');
    // 詳細說明以 \n 斷行：每行獨立成一個 block，長句換行時會維持懸掛縮排
    const text = it[3] || '';
    detail.innerHTML = '';
    text.split('\n').forEach(function (line) {
      const span = document.createElement('span');
      const link = line.match(LINK_LINE);
      if (link) {
        // 「標籤 · 網址」：網址做成另開分頁的連結（沒寫 https:// 會自動補上）
        span.className = 'tps-line link';
        span.appendChild(document.createTextNode(link[1] + ' · '));
        const a = document.createElement('a');
        a.href = /^https?:\/\//i.test(link[2]) ? link[2] : 'https://' + link[2];
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = link[2];
        span.appendChild(a);
      } else {
        // 以「·」開頭的當條列項（懸掛縮排），其餘視為段落（段間留白）
        span.className = line.charAt(0) === '·' ? 'tps-line bullet' : 'tps-line';
        span.textContent = line;
      }
      detail.appendChild(span);
    });
    detail.hidden = !text;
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
        '<span class="name">' + it[1] + statusBadge(it[4]) +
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
    if (window.BGM) window.BGM.switchTo(t.music, t.musicTitle);
    page.classList.add('open');
    document.body.style.overflow = 'hidden';

    // 一進內頁就自動點開第一項，不用再等使用者點
    const firstLi = itemsEl.querySelector('li');
    if (firstLi) later(function () {
      // 期間又切了曲目的話這個 timer 就作廢，否則會把上一張的第一首畫到新頁面上
      if (currentTrackId !== id || !firstLi.isConnected) return;
      playItem(firstLi, t.items[0]);
    }, 260);
  }

  function closeTrackPage() {
    stopPlaying();
    if (window.BGM) window.BGM.toHome();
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

/* ===== 背景音樂 + 內頁頻譜顯示器 =====
   首頁播 music/homepage.mp3；某張唱片要有自己的曲子，就在上面 TRACKS 那筆加：
     music: 'music/xxx.mp3', musicTitle: '顯示用的歌名'
   沒設定的曲目會延用首頁那首。進內頁 / Eject 時會交叉淡出淡入。

   控制項只有右上角那一組：喇叭鈕 = 開/關，滑桿 = 音量（拉到 0 等同關閉）。 */
(function () {
  const HOME_SRC = 'music/homepage.mp3';
  const HOME_TITLE = '黑膠晚風';
  const ARTIST = 'Jacky Li';
  const DEFAULT_VOL = 0.55;
  const FADE_IN_MS = 1400;  // 開啟時淡入
  const SWAP_MS = 550;      // 換曲時的淡出／淡入
  const RETRY_MS = 700;     // 兩次自動試播的最短間隔，避免捲動時瘋狂重試
  const BARS = 46;          // 頻譜柱數

  const audio = document.getElementById('bgm');
  const ctl = document.getElementById('vol-ctl');
  if (!audio || !ctl) return;

  const muteBtn = document.getElementById('vol-btn');
  const slider = document.getElementById('vol-range');
  const trackPage = document.getElementById('track-page');
  const canvas = document.getElementById('tps-canvas');

  let wantPlaying = false;   // 目前是否「該有聲音」，跟 audio.paused 分開記，淡出期間才不會閃
  let loadedSrc = HOME_SRC;  // 實際載進 <audio> 的檔案
  let desiredSrc = HOME_SRC; // 想要播的檔案（換曲被打斷時靠這兩個對帳）
  let fadeTimer = null;
  let fadeGen = 0;           // 淡入淡出的世代編號，被取代的那次不准跑 done
  let lastTry = 0;

  /* ---------- 音量（0 就是關閉） ---------- */
  // 存在 localStorage，回訪沿用（file:// 或無痕可能丟 SecurityError，所以包 try）
  function readStoredVol() {
    try {
      const v = parseFloat(localStorage.getItem('bgm-volume'));
      return isNaN(v) ? DEFAULT_VOL : Math.min(1, Math.max(0, v));
    } catch (e) { return DEFAULT_VOL; }
  }
  function storeVol(v) {
    try { localStorage.setItem('bgm-volume', String(v)); } catch (e) { /* 忽略 */ }
  }

  let volume = readStoredVol();
  let lastAudible = volume > 0 ? volume : DEFAULT_VOL;  // 給喇叭鈕還原用
  audio.volume = 0;

  function paintCtl() {
    const pct = Math.round(volume * 100);
    if (Number(slider.value) !== pct) slider.value = pct;
    ctl.classList.toggle('silent', volume <= 0.001);
    ctl.classList.toggle('low', volume > 0.001 && volume < 0.4);
    ctl.classList.toggle('playing', wantPlaying);
    muteBtn.setAttribute('aria-label', volume > 0.001 ? '關閉背景音樂' : '開啟背景音樂');
  }

  function setTitle(name) {
    ctl.title = (name || HOME_TITLE) + ' · ' + ARTIST;
  }

  /* ---------- 淡入淡出 ---------- */
  function cancelFade() {
    fadeGen += 1;
    clearInterval(fadeTimer);
    fadeTimer = null;
  }

  function fadeTo(target, ms, done) {
    cancelFade();
    const gen = fadeGen;
    const from = audio.volume;
    const steps = Math.max(1, Math.round(ms / 40));
    let i = 0;
    fadeTimer = setInterval(function () {
      if (gen !== fadeGen) return;   // 已被新的淡入淡出取代，安靜退場
      i += 1;
      audio.volume = Math.min(1, Math.max(0, from + (target - from) * (i / steps)));
      if (i >= steps) {
        clearInterval(fadeTimer);
        fadeTimer = null;
        if (done) done();
      }
    }, 40);
  }

  /* ---------- Web Audio ----------
     重點：AudioContext 一定要等到「真的有使用者手勢」才建立。
     createMediaElementSource() 一旦接上，<audio> 就不再直接送到喇叭，
     只能經由這條 graph 出去；context 還是 suspended 的話就會完全沒聲音。 */
  let actx = null, analyser = null, freq = null, srcNode = null;
  let analyserState = 'idle';   // idle | ok | failed
  let rafId = null, silentFrames = 0, phase = 0, frame = 0;
  let labelColor = '#d98e3b';
  const cctx = canvas ? canvas.getContext('2d') : null;

  function resumeAudio() {
    if (actx && actx.state !== 'running') actx.resume();
  }

  function initAnalyser() {
    if (analyserState !== 'idle' || !cctx) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) throw new Error('no AudioContext');
      actx = new Ctx();
      srcNode = actx.createMediaElementSource(audio);
      // 先接一條直連保底：後面任何一步爆掉，聲音都還在，只是沒有頻譜
      srcNode.connect(actx.destination);

      analyser = actx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.78;
      srcNode.connect(analyser);
      analyser.connect(actx.destination);
      srcNode.disconnect(actx.destination);   // 換成走 analyser 那條，避免兩條疊加變兩倍大聲
      freq = new Uint8Array(analyser.frequencyBinCount);
      analyserState = 'ok';
    } catch (e) {
      analyserState = 'failed';   // 保底直連還在，聲音正常
    }
    resumeAudio();
  }

  /* ---------- 播放控制 ---------- */
  // 換曲被打斷時，loadedSrc 會停在舊值、desiredSrc 是新值，下次還會再試，不會卡死
  function syncSrc() {
    if (loadedSrc === desiredSrc) return;
    loadedSrc = desiredSrc;
    audio.src = desiredSrc;
  }

  function onPlayFail() {
    wantPlaying = false;
    paintCtl();
    armKickoff();   // play() 被拒 → 把自動開播的監聽掛回去
  }

  function start(ms) {
    if (volume <= 0.001) return;
    cancelFade();   // 取消還在跑的淡出，免得它的 done 稍後把剛播起來的音樂按暫停
    wantPlaying = true;
    paintCtl();
    initAnalyser();   // 已建立就會 early-return；沒建立時這裡也是手勢路徑
    resumeAudio();    // 每次都叫，不藏在 initAnalyser 的 early-return 後面
    syncSrc();
    audio.play().then(function () {
      fadeTo(volume, ms);
    }).catch(onPlayFail);
  }

  function stop() {
    wantPlaying = false;
    paintCtl();
    fadeTo(0, SWAP_MS, function () {
      audio.pause();
      syncSrc();   // 換曲淡出到一半被停掉的話，在這裡把檔案補換掉
    });
  }

  function setVolume(v) {
    volume = Math.min(1, Math.max(0, v));
    if (volume > 0.001) lastAudible = volume;
    storeVol(volume);

    if (volume <= 0.001) {
      if (wantPlaying) stop();
      else paintCtl();
      return;
    }
    if (!wantPlaying) {
      start(FADE_IN_MS);
    } else {
      cancelFade();          // 不論淡入或淡出都要中斷，否則使用者調的音量會被蓋回去
      audio.volume = volume;
      paintCtl();
    }
  }

  slider.addEventListener('input', function () {
    setVolume(Number(slider.value) / 100);
  });

  muteBtn.addEventListener('click', function () {
    // 還沒開始播 → 這一下就是「開音樂」，不然使用者要按兩下才有聲音
    if (!wantPlaying && volume > 0.001) { start(FADE_IN_MS); return; }
    if (volume > 0.001) {
      slider.value = 0;
      setVolume(0);
    } else {
      slider.value = Math.round(lastAudible * 100);
      setVolume(lastAudible);
    }
  });

  /* ---------- 對外 API：給上面的 openTrack / closeTrackPage 呼叫 ---------- */
  window.BGM = {
    switchTo: function (src, title) {
      desiredSrc = src || HOME_SRC;
      setTitle(src ? title : HOME_TITLE);
      if (loadedSrc === desiredSrc) return;

      // 沒在播就只換檔，不強迫發聲
      if (!wantPlaying) { syncSrc(); return; }

      fadeTo(0, SWAP_MS, function () {
        syncSrc();
        resumeAudio();
        audio.play().then(function () {
          fadeTo(volume, SWAP_MS);
        }).catch(onPlayFail);
      });
    },
    toHome: function () { window.BGM.switchTo(null, HOME_TITLE); },
  };

  /* ---------- 頻譜顯示器 ----------
     左邊是低頻（鼓、貝斯），右邊是高頻（人聲、鈸），哪個頻段大聲哪根柱子就高。 */
  function sizeCanvas() {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // 拿真實頻譜；拿不到就回 null，由 draw() 改畫示意波形
  function readSpectrum() {
    if (analyserState !== 'ok') return null;
    analyser.getByteFrequencyData(freq);
    let sum = 0;
    for (let i = 0; i < freq.length; i++) sum += freq[i];
    if (sum !== 0) { silentFrames = 0; return freq; }

    // 全 0 只有在「確實正在出聲」時才算異常；暫停或 context 沒 running 時本來就是 0
    if (wantPlaying && !audio.paused && actx && actx.state === 'running') {
      silentFrames += 1;
      // 連續約 1.5 秒 → 判定讀不到（例如 file:// 下音檔被當成跨來源），改畫示意波形
      if (silentFrames > 90) analyserState = 'failed';
    }
    return null;
  }

  function draw() {
    rafId = requestAnimationFrame(draw);
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(r.width * dpr)) sizeCanvas();

    const w = r.width, h = r.height;
    cctx.clearRect(0, 0, w, h);

    // getComputedStyle 很貴，--label 只在開啟曲目時會變，約每半秒讀一次就夠
    if (frame % 30 === 0) {
      labelColor = (getComputedStyle(trackPage).getPropertyValue('--label') || '').trim() || '#d98e3b';
    }
    frame += 1;
    const gap = 2;
    const bw = Math.max(1, (w - gap * (BARS - 1)) / BARS);
    const data = readSpectrum();
    phase += 0.045;

    cctx.fillStyle = labelColor;
    for (let i = 0; i < BARS; i++) {
      let v;
      if (data) {
        // 只取前 3/4 的 bin：最高頻那段幾乎永遠是 0，畫出來右邊會空一塊
        const idx = Math.floor(i / BARS * data.length * 0.75);
        v = data[idx] / 255;
      } else {
        // 示意波形：中間高兩側低，疊兩組不同頻率的正弦讓它有機地起伏
        const centre = 1 - Math.abs(i - (BARS - 1) / 2) / ((BARS - 1) / 2);
        v = (0.14 + 0.5 * centre) *
            (0.55 + 0.45 * Math.sin(phase + i * 0.42) * Math.sin(phase * 0.63 + i * 0.17));
      }
      v = Math.max(0.03, Math.min(1, v * (wantPlaying ? 1 : 0.18)));

      const bh = Math.max(2, v * h);
      const x = i * (bw + gap);
      const y = (h - bh) / 2;   // 上下置中，像真的波形
      cctx.globalAlpha = 0.35 + 0.65 * v;
      cctx.beginPath();
      if (cctx.roundRect) cctx.roundRect(x, y, bw, bh, Math.min(bw / 2, 1.5));
      else cctx.rect(x, y, bw, bh);
      cctx.fill();
    }
    cctx.globalAlpha = 1;
  }

  function startViz() {
    if (!cctx || rafId !== null) return;
    sizeCanvas();
    rafId = requestAnimationFrame(draw);
  }
  function stopViz() {
    if (rafId === null) return;
    cancelAnimationFrame(rafId);
    rafId = null;
  }

  // 只在內頁開著時跑動畫，關掉就停，不浪費電
  if (trackPage && cctx) {
    new MutationObserver(function () {
      if (trackPage.classList.contains('open')) startViz(); else stopViz();
    }).observe(trackPage, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', function () { if (rafId !== null) sizeCanvas(); });
  }

  /* ---------- 自動開播 ----------
     瀏覽器不允許「有聲自動播放」，要先有使用者手勢。這裡掛在各種互動上，
     成功發聲後把監聽拆掉；一旦又被拒絕就重新掛回去。 */
  function tryStart() {
    if (wantPlaying || volume <= 0.001) return;
    const now = Date.now();
    if (now - lastTry < RETRY_MS) return;  // 捲動事件很密集，節流
    lastTry = now;
    start(FADE_IN_MS);
  }

  // 注意：依規範 wheel / scroll 不算「使用者手勢」，桌機用滾輪捲動多半還是會被擋下
  // （除非瀏覽器已把本站列入信任）。手機上用手指捲動會觸發 touchend，那是有效手勢。
  const DOC_EVENTS = ['pointerdown', 'keydown', 'touchend', 'wheel'];
  let kickoffArmed = false;

  function onInteract(e) {
    if (ctl.contains(e.target)) return;  // 右上控制項交給它自己的 handler
    tryStart();
  }
  function armKickoff() {
    if (kickoffArmed) return;
    kickoffArmed = true;
    DOC_EVENTS.forEach(function (t) {
      document.addEventListener(t, onInteract, { capture: true, passive: true });
    });
    window.addEventListener('scroll', tryStart, { passive: true });
  }
  function disarmKickoff() {
    if (!kickoffArmed) return;
    kickoffArmed = false;
    DOC_EVENTS.forEach(function (t) {
      document.removeEventListener(t, onInteract, { capture: true });
    });
    window.removeEventListener('scroll', tryStart);
  }

  audio.addEventListener('playing', function () {
    disarmKickoff();
    silentFrames = 0;
    // 之前若因連續全 0 被降級，重新播放時再給一次機會（analyser 本身建立失敗的就不還原）
    if (analyserState === 'failed' && analyser) analyserState = 'ok';
  });

  // AudioContext 只能在「真實手勢」裡建立（wheel / scroll 不算），否則會把 <audio>
  // 綁進 suspended 的 graph 而完全沒聲音。自動播放成功的訪客不會走到 start()，
  // 所以獨立補這一條，讓那些人的頻譜也拿得到資料。
  const GESTURE_EVENTS = ['pointerdown', 'keydown', 'touchend'];
  function primeAudioGraph() {
    initAnalyser();
    resumeAudio();
    if (analyserState !== 'idle') {
      GESTURE_EVENTS.forEach(function (t) {
        document.removeEventListener(t, primeAudioGraph, { capture: true });
      });
    }
  }
  GESTURE_EVENTS.forEach(function (t) {
    document.addEventListener(t, primeAudioGraph, { capture: true, passive: true });
  });

  setTitle(HOME_TITLE);
  paintCtl();
  armKickoff();

  // 常來這站的訪客瀏覽器可能已放行，先試一次；但這裡「不」建立 AudioContext，
  // 純粹用 <audio> 元素播，避免在沒有手勢的情況下把元素綁進 suspended 的 graph
  if (volume > 0.001) {
    audio.play().then(function () {
      wantPlaying = true;
      paintCtl();
      fadeTo(volume, FADE_IN_MS);
    }).catch(function () { /* 被擋下是正常的，等第一個手勢 */ });
  }
})();
