# 無人泳池 1.2 ｜ 2026-12-18

本階段只處理泳池，保留自然漂浮與碰撞。Codex（GPT-6）使用原始概念圖、1.1 實機與使用者核准的美術計畫。沒有新增 AI 圖片、執行期 AI 或其他場景。既有資料夾無 Git 儲存庫，已先保留 evidence/v11 下的 src、tests、dist、after。未上傳或部署。

## 視覺與實作

- 原始輸出與修正見 evidence/v12/draft.jpg、24mm.jpg、home.jpg。24mm 等效測試裁掉入口上方天窗，最後從原版垂直 59° 改成 54° 並略抬鏡頭。水面倒影、樓梯和紅球仍同時入鏡。入口與回望三方比較放在 evidence/phase-1.2.html，另可放大細看池邊及逆光等六組雙版實機。視角與水波時相不完全一致。
- src/architecture.js 是渲染與離線匯出的共用來源。增加弧形收邊、金屬窗框、排水線與牆腳，調整砌磚 UV。src/pool.js 加入玻璃，調整暖色主光及天空。玻璃只參與即時顯示。近看接合處可能有細亮縫。
- 本機未找到 Blender。改用 tools/bake.cpp 建 BVH，從 44 × 14 × 64 個探針各發射 384 條射線，最多計算三次表面交會。以天空、日照可見性及漫反射顏色估計六個方向的入射光。將資料存為 946,176 位元組的 RGBA8 體積貼圖，src/irradiance.glsl 在建築表面依方向與位置取樣。間距 0.5 m，狹窄處可能漏光。水面與紅球不參與離線反彈計算，池底以青綠材質近似。
- 材質採 Rob Tuytel 的 [Floor Tiles 08](https://polyhaven.com/a/floor_tiles_08)（CC0），原始 2K JPG 以本機檔案提供。src/ceramic.js 與 light.glsl 重新映射明度、粗糙度、法線和環境遮蔽，區分牆、走道、天花板。原圖 5 × 5 磚重複於 0.5 m。原圖與實機排列可能見重複。詳細來源見 public/assets/ceramic/credits.txt。未加入執行期套件。
- src/atmosphere.js 以 HDR 場景深度和方向光陰影貼圖執行 src/scatter.glsl 逐步取樣。中畫質每軸 1/3 解析度、9 步，高畫質每軸 1/2、20 步。首次斜視有規律斑點，改用單通道雙向高斯濾波。低畫質或缺少 EXT_color_buffer_float 時跳過體積光。玻璃、霧和水波採即時近似，鏡面倒影沒有再走一遍體積光。中畫質平面反射與折射各 576 × 360。後製含有限亮部擴散和簡易邊緣柔化。

## 重建光照

現成資料已在 public，正常使用只需 npm。若建築或日光方向變動，需保持 C++ sun 與 Three.js 及 scatter.glsl 同向，使用 Node 22、MSYS2 MinGW g++ 15.2 和 OpenMP 在專案根目錄執行

```powershell
New-Item -ItemType Directory -Force evidence/v12
node tools/export.mjs
g++ -std=c++17 -O3 -fopenmp tools/bake.cpp -o evidence/v12/bake.exe
./evidence/v12/bake.exe
npm run build
```

## 測試

Windows、Edge 159.0.4402.55 無頭模式、Intel UHD Graphics 0xA78B、ANGLE D3D11。截圖 1280 × 720。效能採 1920 × 1080 中畫質，同一台電腦每 4.5 秒交替前後走動。1.1 使用上階段保存的結果，1.2 使用最終濾波版。單次 requestAnimationFrame 回呼速率不代表螢幕呈現幀率或最低 FPS。

|版本|回呼次數|經過秒數|平均 FPS|
|---|---:|---:|---:|
|1.1|3238|60.003|53.96|
|1.2|2850|60.028|47.48|

原始數據在 evidence/v11/after/perf.json 與 evidence/v12/perf.json。1.2 高於 45 目標約 2.48 FPS，依原始結果下降約 12%。npm test 通過 9/9。npm run build 成功，dist 共 5,397,575 位元組，主 JS 527.68 kB，gzip 137.72 kB，仍有 Vite 容量警告。現有 npm run preview 於 127.0.0.1:4180 提供最終入口與完整光照檔。

測試命令為 node tests/view.mjs、node tests/view.mjs --perf、node tests/angles.mjs、node tests/compare.mjs。後兩者需本機舊版 dist 或截圖。模擬截斷光照檔與中斷模組請求會刻意產生錯誤紀錄，用於檢查提示與重試。
