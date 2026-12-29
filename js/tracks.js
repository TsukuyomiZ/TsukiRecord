// ===== 曲目資料：標題、標籤色、Track List 內容（自行編輯這裡即可） =====
// 每一列格式：[編號, 名稱, 小字副標, 播放時的詳細說明（可省略）, 狀態（可省略：'done' 已完成 / 'wip' 開發中）]
// 網頁（main.js）與電台 AI（api/chat.mjs）共用這一份，改這裡兩邊會一起更新。只放可以公開的內容。
globalThis.SITE_TRACKS = {
  '01': {
    title: '關於我', label: '#6f6c4b',
    music: 'music/aboutme.mp3', musicTitle: 'Midnight Shuffle',
    items: [
      // 詳細說明用 \n 斷行，每一行會被排成一個帶「·」的條列項
      ['#1', '李仁傑 · Jacky Li', '後端工程師',
        '· 台南應用科技大學 資訊管理系畢業（四技 · 2016/9 — 2020/6）。\n' +
        '· 目前以 Node.js、Express、MongoDB 開發後端服務，並負責 AWS 部署與維運；過去做過 ASP.NET 網頁後端、Vue 與 Flutter，也用 ArcGIS、Leaflet 開發過圖台系統。\n' +
        '· 希望職稱：後端工程師\n' +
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
      ['#10', '阿珠菜攤 · 訂單管理', 'Next.js × MongoDB × Gemini × LINE API × Vercel',
        '為家人打造的手機優先菜攤訂單系統，管理客戶、訂單、價目表與統計；可用 AI 解析文字訂單、LINE 自動收單，部署於 Vercel。\n' +
        '線上版 · a-zhu-veggie-stall.vercel.app', 'done'],
      ['#11', '瑪奇英雄傳 Discord Bot', 'Node.js × Discord.js v14 × MongoDB Atlas × OCR',
        '瑪奇英雄傳的 Discord 機器人：角色屬性註冊（支援截圖 OCR 自動辨識）、角色間數值比較、關卡需求比對、粉末價格計算與每週更新提醒訂閱。\n' +
        'GitHub · github.com/TsukuyomiZ/maginobi-bot', 'done'],
      ['#12', '民俗除靈師：尋靈', 'Flutter × Google Maps × Geolocator × Camera',
        '結合地理定位的視覺小說手機遊戲：在真實地圖上遭遇鬼魂，透過相機畫面在黃紙上劃符戰鬥，搭配劇情對話系統。\n' +
        'GitHub · github.com/TsukuyomiZ/ghostcapture', 'wip'],
      ['#13', '（持續發行中）', '其他專案陸續補上'],
    ],
  },
  '04': {
    title: '技能專長', label: '#c4553a',
    items: [
      ['#1', 'Node.js × Express', '後端服務與 API 開發'],
      ['#2', 'ASP.NET Framework × .NET Core', '網頁後端 × IIS 部署'],
      ['#3', 'Java', '後端服務開發'],
      ['#4', 'Python', '資料處理 × ArcPy × 自動化'],
      ['#5', 'MongoDB × MS SQL × MySQL', '資料庫設計與查詢'],
      ['#6', 'AWS', '雲端部署、設定與維護'],
      ['#7', 'WebSocket × LDAP × Bluetooth × RFID', '即時通訊與系統整合'],
      ['#8', 'JavaScript × TypeScript × jQuery × AJAX', '網頁互動與非同步資料傳輸'],
      ['#9', 'HTML × CSS × Bootstrap', '版面設計與 RWD 響應'],
      ['#10', 'Flutter × Android Studio', 'APP 開發'],
      ['#11', 'ArcGIS × Leaflet', 'GIS 圖台開發'],
      ['#12', 'Git × AI 輔助開發', '版本控制與開發流程'],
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
      ['#2', '所在地', '南投縣草屯鎮'],
      ['#3', '遠端工作', '有意願 · 希望地點 南投 / 台中'],
      ['#4', 'GitHub', 'https://github.com/TsukuyomiZ?tab=repositories'],
    ],
  },
};
