本版以 [操作與更新](docs/revision.md) 為準。

> 四境預覽的操作、路線與測試請見 [四境說明](docs/worlds.md)。以下是原泳池版本紀錄。

# Dreamcore ｜ 無人泳池

桌面第一人稱展覽第一境。從淺水出發，穿過任一圓拱，走上粉色階梯穿門，會在入口左側的乾地醒來。紅球會自然漂浮。按 D 向右平移約 0.85 公尺，對準紅球按 W 可推動它。按 R 可讓玩家和球回到初始位置。出口是開放門框，無須按 E。

## Phase 1.2

開啟本機 `evidence/phase-1.2.html` 可放大比較概念圖、Phase 1.1 與 Phase 1.2。詳見 [烘焙與驗收紀錄](docs/phase-1.2.md)。本機證據不包含在 dist 中。安裝專案後直接建置即可使用現有光照，不需要 C++ 編譯器。低畫質保留烘焙間接光並關閉體積光。

## 本機執行

使用 Node.js 22.23.4、npm 10.9.9 與支援 WebGL 2 的桌面瀏覽器。首次取得專案時執行 `npm ci`。開發時執行 `npm run dev`。驗收正式產物時依序執行

```sh
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4180 --strictPort
```

開啟 http://127.0.0.1:4180/ 。已有預覽服務時直接開啟。請使用 HTTP 伺服器，避免直接雙擊 dist/index.html。

## 操作

點「進入夢境」啟用聲音與滑鼠環視。鎖定失敗可按住滑鼠拖曳，右上角可暫停。

| 按鍵 | 功能 |
| --- | --- |
| WASD、Shift | 移動、加速 |
| Esc | 暫停、音量、畫質、減少動態效果與返回起點 |
| R、M | 從原入口重置、靜音切換 |

## 維護

- src/main.js 管理輸入、轉場與單一渲染迴圈。src/player.js 管理公尺尺度、碰撞與觸發。
- src/architecture.js 建立建築，src/pool.js 管理日光、天空與泳池。src/irradiance.glsl 讀取烘焙光照，src/atmosphere.js 與 src/scatter.glsl 計算散射。src/ceramic.js 生成材質及水位痕。src/water.js 與 water.frag 負責平面反射、折射、波紋與視角混合。src/audio.js 播放授權錄音並處理空間聲音與卷積混響。
- src/ball.js 管理浮力、阻力與碰撞。src/effects.js 管理橡膠球、漣漪與水滴。src/light.glsl 處理釉面、環境反光及焦散。
- 目前版本依後續核准改採自然漂浮，取消 SPEC.md 的反重力事件。原始規格與舊版驗收紀錄保留供比對。
- docs/art.md 保存提示詞。docs/phase-1.1.md 記錄上一版驗收，docs/validation.md 為初版。音效署名見 public/assets/audio/credits.txt。材質授權見 public/assets/ceramic/credits.txt。evidence/compare.html 保留 1.0 與 1.1 對照。evidence/ 僅供本機，包含概念原圖與遊戲截圖。
- Windows 安裝 Edge 後可在建置後執行 `node tests/view.mjs` 與 `node tests/view.mjs --perf`。各自啟動暫時的本機 4179 子路徑伺服器，重新產生同名測試證據。

## GitHub Pages

[開啟無人泳池](https://nxblankxn.github.io/Taica_Final_Homework/)。Pages 的發布來源使用 GitHub Actions。推送至 `main` 後，`.github/workflows/deploy.yml` 依序安裝鎖定版本、執行測試、建置並檢查入口和烘焙檔，只發布 `dist/`。也可在 Actions 手動重跑。Vite 使用相對路徑，保留專案子目錄。
