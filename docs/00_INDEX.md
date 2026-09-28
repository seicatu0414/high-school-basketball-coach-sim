# Documentation Index

## Purpose

このディレクトリは、ゲームの要求・設計意図・MVP境界をAIと人間の双方が同じ解釈で共有するための正本です。

## Read map

| File | Role | When to read |
|---|---|---|
| `01_PRODUCT.md` | ゲームの目的、体験、想定ユーザー | 企画・UI・優先順位判断 |
| `02_REQUIREMENTS.md` | **要求仕様の正本** | 常に読む |
| `03_DOMAIN_MODEL.md` | 主要エンティティとデータ境界 | DB / model / save設計 |
| `04_GAME_SYSTEMS.md` | 各システムの処理フロー | ゲームロジック実装 |
| `05_MVP_SCOPE.md` | MVP / Post-MVP / 非対象 | スコープ判断 |
| `06_DECISIONS.md` | 決定理由・設計意図 | 仕様変更前に読む |
| `07_NON_FUNCTIONAL.md` | 長期セーブ・性能・拡張性 | アーキテクチャ設計 |
| `08_OPEN_QUESTIONS.md` | 未決定事項 | 勝手な仕様補完を防ぐ |
| `09_GLOSSARY.md` | 用語集 | 解釈の統一 |
| `presentation/requirements-42-slides.md` | 42枚スライドの原稿構成 | プレゼン更新 |

## Authority

仕様競合時は以下の順で優先する。

`02_REQUIREMENTS` > `06_DECISIONS` > `05_MVP_SCOPE` > `04_GAME_SYSTEMS` > その他

## Version

- Requirements version: `v0.5`
- Documentation language: Japanese
- Project stage: pre-implementation / requirements design
