# 第一階段驗收 ｜ 2026-12-18

## 環境與結果

Windows、Node.js 22.23.4、npm 10.9.9、Vite 7.3.8、Three.js 0.180.0。無頭 Edge 159.0.4402.55，WebGL 2 使用 Intel UHD Graphics 0xA78B、ANGLE D3D11。

- npm test 通過 5 項。涵蓋兩個出生點、斜走與視角、低幀率加速撞牆及柱子、樓梯往返、單次觸發與略過紅球。
- npm run build 成功，入口 JS 約 516 kB，gzip 約 134 kB，超過 Vite 500 kB 警告值。npm run preview 本機 4180 回傳 HTTP 200。
- 本機 /Dreamcore/ 路徑開啟、重新整理與正常探索無 HTTP 錯誤或未處理例外。1280 × 720 中畫質截圖見 evidence/home.jpg、edge.jpg、back.jpg、steps.jpg。以 WebGL cameraPosition 核對入口 (0,1.6,13.6)、登階高度約 3.04 m 與穿門回返 (-1.4,1.92,14.8)。測試含真實游標鎖定、模擬鎖定遭拒、模擬失焦、Esc、重置、靜音切換、低畫質、減少動態及模擬缺少 WebGL 2。
- 1920 × 1080 中畫質，持續每 4.5 秒切換前後走動方向。60.005 秒計得 3601 次 requestAnimationFrame，平均 60.01 FPS，超過 45 目標。見 evidence/perf.json。這是無頭瀏覽器動畫回呼速率，未測顯示器實際呈現或其他裝置。

## AI 與素材

2026-12-18，Codex（GPT-6）。輸入為 AGENTS.md、SPEC.md 及第一階段需求。原始渲染見 evidence/first.jpg。第一版牆面偏灰且踏階辨識度低。調整日光與環境光比例、加入階梯收邊和拱緣深淺，並降低乾地及牆面的焦散，採用 evidence/home.jpg 所示版本。ImageGen 概念圖與輸入另見 art.md。

建築、紅球、天空、磁磚、介面圖示及合成音訊均由本專案程式生成，未使用外部模型、HDRI、貼圖或錄音。Three.js 及 addons（Three.js authors、MIT）使用套件內 LICENSE。Vite（MIT）及 playwright-core（Apache-2.0）僅用於建置或測試。無執行期 AI 服務。

## 限制

近看可見程序磚陣列和鋸齒，水面折射使用低解析度擾動，陰影以靜態建築為主。焦散與環境遮蔽採近似計算。尚未進行真人初訪三分鐘測試、喇叭聽感驗收、長時間記憶體檢測或實際 Pages 測試。其餘三境、觸控、課程簡報、影片與模型操作介面截圖未包含。

## 故障注入補測

模擬 AudioContext 建立失敗後，仍能從 z=13.6 移動至 z 約 13。攔截泳池模組請求後顯示載入失敗，解除攔截並按重新載入可回到「進入夢境」。這段預期的載入錯誤與正常流程分開檢查。
