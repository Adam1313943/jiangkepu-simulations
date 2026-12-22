# 講科普｜影片裡的模擬程式

YouTube 頻道「[講科普](https://www.youtube.com/@講科普)」每一集的模擬程式。全部是純網頁，不需要安裝，也不需要伺服器。

**線上直接看：<https://sim.momosoft.one/>**

四種語言：[繁體中文](https://sim.momosoft.one/)｜[简体中文](https://sim.momosoft.one/zh-cn/)｜[English](https://sim.momosoft.one/en/)｜[日本語](https://sim.momosoft.one/ja/)

*Browser-based science simulations from a Traditional Chinese YouTube channel, also available in [English](https://sim.momosoft.one/en/). Plain HTML and JavaScript, no build step.*

## 收錄內容

| 集數 | 影片 | 模擬 |
|---|---|---|
| 第 1 集 | [太陽變成黑洞！地球會被吸進去嗎？](https://www.youtube.com/watch?v=iV4SUnONxTw) | [`ep01`](ep01)：可調黑洞質量、速度與視角 |
| 第 2 集 | [三體可能存在嗎？](https://www.youtube.com/watch?v=uPNJHlIjXYw) | [`ep02`](ep02)：可調起點差距、隨機產生三體；[`friends.html`](ep02/friends.html) 可以換成三個朋友的名字或照片（照片不會上傳） |
| 第 3 集 | [癌症疫苗出現了嗎？](https://www.youtube.com/watch?v=Ur9frPvQuyw) | [`ep03`](ep03)：T 細胞辨識與免疫逃脫 |
| 第 4 集 | [瘦瘦針會造成失明嗎？](https://www.youtube.com/watch?v=M4Ab5EXH1nk) | [`ep04`](ep04)：藥物濃度與體重平台 |
| 第 5 集 | [超級細菌是怎麼出現的？](https://www.youtube.com/watch?v=ejBzMxeLtB4) | [`ep05`](ep05)：巨型培養盤 |
| 第 6 集 | [基因剪刀是什麼？它是怎麼找到目標的呢？](https://www.youtube.com/watch?v=SOrbVjjtnH0) | [`ep06`](ep06)：搜尋、配對、剪斷與修補 |
| 第 7 集 | [複製一隻羊，就能複製一個你嗎？](https://www.youtube.com/watch?v=4BvR2gywgLI) | [`ep07`](ep07)：細胞定型與核移植 |
| 第 8 集 | [金字塔真正的謎](https://www.youtube.com/watch?v=UzhdyTiXw9s) | [`ep08`](ep08)：拆解巧合、用星星找正北 |
| 第 9 集 | [外星人呢？他們都到哪去了？](https://www.youtube.com/watch?v=uEnHHQUFS7A) | [`ep09`](ep09)：德雷克方程式與銀河殖民 |
| 第 11 集 | [我們活在模擬裡？](https://www.youtube.com/watch?v=-N_G8VZXgVM) | [`ep11`](ep11)：生命遊戲、雙縫、宇宙射線 |
| 第 12 集 | [冥王星的天空，正在掉下來？](https://www.youtube.com/watch?v=9HvnzfuPrQ4) | [`ep12`](ep12)：掩星、氮冰的心跳、氣壓變化 |
| 第 13 集 | [太陽系的盡頭，真的有一道牆？](https://www.youtube.com/watch?v=qRrcBXw8SRk) | [`ep13`](ep13)：太陽風泡泡、五萬度的火牆、宇宙射線與台灣縮尺 |
| 第 14 集 | [2028 年，真的可以移民火星嗎？](https://www.youtube.com/watch?v=_FgmYhPaWck) | [`ep14`](ep14)：發射窗口、會沸騰的溫水、輻射劑量、改造火星與生物圈二號消失的氧氣 |

第 1、2 集可以自由操作；第 3 集之後是把影片裡的場景一段一段播放，可以暫停、重播和跳段。第 10 集尚未發布。

## 在自己的電腦上執行

瀏覽器不允許直接打開檔案來載入模組，所以要開一個本機伺服器：

```bash
git clone https://github.com/Adam1313943/jiangkepu-simulations.git
cd jiangkepu-simulations
python3 -m http.server 8000
```

然後打開 <http://localhost:8000/>。第 1 集會從網路載入 three.js，需要連線。

## 程式怎麼看

- `epXX/index.html`：場景、繪圖與時間軸
- `epXX/model.mjs`、`ep02/physics.mjs`：計算模型，可以單獨用 Node.js 載入
- `shared/`：共用的播放介面與樣式
- `shared/i18n.js`、`shared/i18n/`：其他語言的譯文。模擬程式只有一份，畫面上的文字在顯示時才換成譯文
- `zh-cn/`、`en/`、`ja/`：各語言的網頁，共用 `epXX/` 裡的程式

翻譯有錯或不自然，也歡迎開 Issue 告訴我。

## 這些模擬有多準

它們是**用來幫助理解的簡化模型，不是研究工具**。有些部分真的照公式計算（例如第 1、2 集的牛頓重力），有些是依照論文數字繪製的示意動畫。大小、顏色和速度常常經過放大或調整。資料來源列在每支影片的說明欄。

第 3、4 集和醫療有關，內容不是醫療建議。

發現算錯或說法有問題，歡迎開 [Issue](https://github.com/Adam1313943/jiangkepu-simulations/issues) 告訴我。

## 使用統計

正式網站有匿名使用統計（[`shared/stats.js`](shared/stats.js)），記錄瀏覽、頁面語言、停留時間與遊玩次數，不用 Cookie，不記錄輸入的名字和照片。只在 sim.momosoft.one 運作，自己架設的版本不會送出資料。

## 授權

- 程式碼：[GPL-3.0](LICENSE)。可以自由使用和修改；散布修改版時，也要用同樣的授權公開原始碼。
- 第 12～14 集的星球影像與第 1 集使用的外部套件：見 [ASSETS.md](ASSETS.md)。
- 影片、旁白、頻道名稱與標誌不在授權範圍內。
