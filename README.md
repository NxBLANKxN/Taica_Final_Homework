# Dreamcore ｜ 夢境漫遊

第一人稱四境探索。從草坡上的白屋出發，經過黃昏長廊與雲端階梯，在泳池遇見同一顆紅球。可以在選單直接進入任一場景。詳細路線、光照烘焙和測試資料見 [Phase 2.1](docs/phase-2.1.md)。傳送門只顯示漫射光，不顯示下一境。

## 執行四境版

安裝 Node.js 22 後執行 `npm ci`、`npm run dev`。正式預覽用 `npm run build`，再用 `npm run preview -- --host 127.0.0.1 --port 4198 --strictPort` 開啟 http://127.0.0.1:4198/ 。

- WASD 移動，滑鼠環視，Shift 加速，空白鍵跳躍。白屋外門會自動開啟，也可面向門按 E。
- Esc 暫停及調整畫質、音量、動態效果。M 靜音，R 重置。需要桌面 WebGL 2。
- `npm test` 執行邏輯測試。安裝 Edge 並完成建置後，`node tests/view.mjs` 以獨立子路徑預覽走兩輪。效能測試需先開啟 4198 預覽，再執行 `node tests/tour.mjs sample`，輸出至 `evidence/phase21/sample/`。每個場景測量 60 秒。
- `node offline.mjs` 產生單檔頁面。改動靜態建築後先執行 `npm run bake` 重建探針，一般預覽可直接使用既有 `src/roomData.js`。素材來源請見 `public/assets/scans/credits.txt`、`public/assets/ceramic/credits.txt` 與 `public/assets/audio/credits.txt`。

## 歷史紀錄 ｜ 無人泳池單境版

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
- 單境版的歷史驗收腳本保留於 `tests/pool-legacy.mjs`，只適用於當時的建置。

## GitHub Pages

[開啟已發布的版本](https://nxblankxn.github.io/Taica_Final_Homework/)。Pages 的發布來源使用 GitHub Actions。推送至 `main` 後，`.github/workflows/deploy.yml` 依序安裝鎖定版本、執行測試、建置並檢查入口和烘焙檔，只發布 `dist/`。也可在 Actions 手動重跑。Vite 使用相對路徑，保留專案子目錄。
