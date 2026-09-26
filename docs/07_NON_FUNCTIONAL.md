# Non-functional Requirements

## Long saves
- 30年以上のセーブを現実的に扱えること。
- 年数経過で履歴量が増えても操作不能にならないこと。
- 卒業生を無期限にフルシミュレーションしないこと。

## Simulation performance
- AI校・全選手を必要以上の粒度で毎フレーム計算しない。
- 非表示試合は高速シミュレーション可能であること。
- 表示中の試合とバックグラウンド結果計算の詳細度を分離可能にする。

## Save compatibility
- ドメインモデルへversioning余地を持たせる。
- 長期セーブを重要資産として扱い、軽微なアップデートで簡単に破壊しない。
- 具体的保存技術は未決定。

## Archive
- 過去選手、学校史、大会結果、主要イベントへ後からアクセスできること。
- 履歴量の増加に応じて検索・絞り込みが可能な構造を想定する。

## Configurability

コードへ散在するmagic numberにしない対象:

- growth balance
- injury balance
- event frequency
- scouting uncertainty
- school generation
- tournament configuration
- RuleSet

## Extensibility

MVP後に追加しやすい境界を持つ。

- new tactics
- new events
- new injury types
- new regions / schools
- staff systems
- expanded alumni states

## UI information safety

Hidden stateをdebug UI以外で誤表示しにくい設計にする。

理想:

```text
simulation model
    ↓
observation / estimation layer
    ↓
player-facing view model
    ↓
UI
```
