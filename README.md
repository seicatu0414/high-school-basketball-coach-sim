# High School Basketball Coach Sim

高校バスケットボール部の監督として、架空選手をスカウトし、育成し、3年間の限られた時間でチームを作るスポーツ・マネジメントシミュレーション。

このプロジェクトの核は、**「無名の架空選手に愛着が湧き、その成長とキャリアを後から語りたくなること」**です。

## AI / 開発者が最初に読む順番

1. [`AGENTS.md`](./AGENTS.md) — AI向けの作業規約と絶対条件
2. [`docs/00_INDEX.md`](./docs/00_INDEX.md) — ドキュメント全体の地図と優先順位
3. [`docs/02_REQUIREMENTS.md`](./docs/02_REQUIREMENTS.md) — 要求仕様の正本
4. [`docs/06_DECISIONS.md`](./docs/06_DECISIONS.md) — なぜその仕様なのか
5. 作業対象に応じて `DOMAIN_MODEL` / `GAME_SYSTEMS` / `MVP_SCOPE` を読む

## ドキュメント構成

```text
.
├── README.md
├── AGENTS.md
├── CLAUDE.md
└── docs/
    ├── 00_INDEX.md
    ├── 01_PRODUCT.md
    ├── 02_REQUIREMENTS.md
    ├── 03_DOMAIN_MODEL.md
    ├── 04_GAME_SYSTEMS.md
    ├── 05_MVP_SCOPE.md
    ├── 06_DECISIONS.md
    ├── 07_NON_FUNCTIONAL.md
    ├── 08_OPEN_QUESTIONS.md
    ├── 09_GLOSSARY.md
    └── presentation/
        └── requirements-42-slides.md
```

## Status

- Requirements: **v0.5**
- Game engine / UI framework: **未決定**
- Initial platform: **未決定**
- Real schools / real players: **使用しない**
- MVP match visualization: **2Dを第一候補**

実装技術が決まるまでは、AIは要求仕様から勝手にフレームワークやサーバー構成を確定しないこと。
