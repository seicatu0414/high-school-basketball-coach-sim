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

- Requirements: **v0.56**
- Game engine / UI framework: **未決定**
- 製品の最終目標: **Steamで発売**
- Real schools / real players: **使用しない**
- MVP match visualization: **2Dを第一候補**

実装技術が決まるまでは、AIは要求仕様から勝手にフレームワークやサーバー構成を確定しないこと。

## v0.56の更新管理

既存のファイル・章・決定番号を維持し、v0.55からの変更を差分で管理する。技術は再選定するため、本仕様では具体的な技術スタックを記載しない。実装コードの転載・引用・疑似コードの追加は行わない。

試合の既存仕様を補足する資料として、[競技規則](docs/10_BASKETBALL_RULES.md)と[競技の因果関係・傾向](docs/11_BASKETBALL_TENDENCIES.md)を追加した。これらは別の正本ではなく、要求仕様・試合仕様から参照する詳細資料。現状との差異は[決定記録のv0.56照合表](docs/06_DECISIONS.md)で管理する。
