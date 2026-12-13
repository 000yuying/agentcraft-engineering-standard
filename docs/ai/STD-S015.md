---
task: STD-S015
branch: feat/STD-S015-lifekeep-registry
status: review
updated: 2026-12-13
completed:
  - 工程規範任務前綴補登 CM、LK、SL
  - 本機埠號表補上 CookMotion 8160／8161、LifeKeep 8170；新專案改由 8180 起分配
remaining:
  - LifeKeep 本機預覽由 8000 遷移至 8170（LK-S003）
  - 各引用專案同步 0.8.2
verification:
  passed:
    - npm run check
  not_run: []
blockers: []
next_action: 本人審查後合併，LifeKeep 於 LK-S003 同步 0.8.2
---

# STD-S015：登記 LifeKeep 等任務前綴與本機埠

LifeKeep 納入 AgentCraft（LK-S001）時發現：任務前綴清單只列到 MiniMarket，CookMotion（CM）、LifeKeep（LK）與 Security Lab（SL）實際在用卻沒登記；埠號表也沒有 CookMotion 已在用的 8160／8161。

- `docs/engineering.md`：前綴清單補上 `CM`、`LK`、`SL`。
- `docs/deployment/local-port-environment.md`：埠號表補上 CookMotion 與 LifeKeep；下一個新專案從 8180 起分配；說明範例檔的 8160 只是示例。
- 版本 0.8.2，只改文件，不改檢查腳本。
