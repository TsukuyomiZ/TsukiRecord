把每張卡片的封面照片放這裡，檔名對應 index.html 裡 .art 的 background-image：

  track-01.jpg  關於我
  track-02.jpg  工作經歷
  track-03.jpg  專案作品
  track-04.jpg  技能專長
  track-05.jpg  興趣收藏
  track-06.jpg  聯絡方式

建議正方形、短邊 800px 以上（會以 cover 置中裁切）。
檔案還沒放上去時，卡片會自動退回原本的單色封面，不會壞版。
要換檔名或副檔名，直接改 index.html 裡該張卡片的
style="background-image: url('img/xxx.jpg')"（路徑以 index.html 為基準）。

註：路徑不要寫在 css/style.css 裡，也不要透過 CSS 變數傳遞——
瀏覽器會把相對路徑當成以 css/ 為基準，變成 css/img/xxx.jpg 而 404。
