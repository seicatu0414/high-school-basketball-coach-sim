# Match Engine v0.56

この文書は、初版の試合シミュレーションにおける**空間モデル、Basketball IQとの接続、駒リアクション、2D表示**を実装向けに定義する。

## 1. Source of truth

- `docs/02_REQUIREMENTS.md` がゲーム要件の上位仕様。
- 本文書はmatch simulation / spatial model / reaction presentationの詳細仕様。
- `docs/04_GAME_SYSTEMS.md` はゲーム全体の処理フロー。
- `docs/07_ART_DIRECTION.md` は2D presentationの見た目側の規約。
- 矛盾した場合は `02_REQUIREMENTS.md` を優先する。

## 2. Initial spatial model: 180-zone full court

初版の詳細試合シミュレーションでは、**フルコートを15 × 12 = 180 zonesへ分割するzone-based position model**を採用する。

- court length方向: 15 divisions
- court width方向: 12 divisions
- total: 180 zones
- JBA / FIBA系RuleSetを初期基準とし、courtは28m × 15mを基準に描画する。
- 1 zoneは概ねlength方向1.87m、width方向1.25m相当となる。
- zoneはsimulation上の位置・判断単位であり、UIへ常時グリッド線を表示することは要求しない。
- debug / tuning表示ではzone boundary / zone idを表示できる。
- 通常表示ではcourt geometryを主役にし、zone overlayは非表示または極めて薄い補助表示とする。

30-zone / 60-zone / 120-zone案は試作上の中間案とし、v0.56の初期基準には採用しない。

また、選手位置そのものをcontinuous 2D coordinatesだけで管理する方式は、v0.56のauthoritative spatial modelには採用しない。

### 2.1 Rendering interpolation

authoritative positionはzone単位で保持する一方、表示上はzone centerからzone centerへ瞬間移動させない。

Visualizationは:

- previous zone anchor
- target zone anchor
- movement speed
- acceleration
- action timing

から画面上のmarkerを補間移動させてよい。

この補間座標を、Basketball IQや戦術判断のauthoritative stateとして使用しない。

## 3. Court presentation

初版試合画面は**フルコート**を基本とする。

最低限:

- official-style sidelines / baselines
- center line / center circle
- both baskets / backboards
- paint / restricted area
- free-throw markings
- 3-point lines including corner segments
- scoreboard
- game clock
- shot clock
- possession / ball marker
- player markers

court geometryはRuleSet側から生成可能な構造を優先し、描画コードへmagic numberとして散在させない。

## 4. Match decision pipeline

```text
Game State
  + role / assignment
  + tactic / familiarity
  + technical / physical abilities
  + decomposed decision attributes
  + tactical understanding
  + Mental
  + fatigue / injury / Condition
        ↓
Perception / recognition
        ↓
Candidate actions + candidate target zones
        ↓
Decision
  - action choice
  - target zone choice
  - timing
        ↓
Reaction event, if any
        ↓
Movement toward target zone
        ↓
Execution
        ↓
Outcome / MatchEvent / visualization
```

Basketball IQのPlayer-facing summary値そのものをこのpipelineへ入力しない。

## 5. Basketball IQ and zones

zone-based modelを採用する主要理由の1つは、Basketball IQ / decision attributesを**位置選択とタイミング**へ自然に反映できることにある。

Basketball IQ系の内部属性は主に:

- どのActionを選ぶか
- 次にどのzoneへ移動するか
- いつ動き始めるか
- Help / rotation / spacingをいつ認識するか
- screen coverageをどう判断するか
- assignmentを維持・受け渡しするか

へ影響する。

単純な `BasketballIQ × shootingSuccessBonus` のような万能成功率補正を基本設計にしない。

### 5.1 Ability responsibility separation

```text
Basketball IQ / decision attributes
  -> どこへ行くべきか / 何をするか / いつ反応するか

Speed / Acceleration
  -> 正しい場所へどれだけ速く移動できるか

Technical Skill
  -> 到着後のpass / shot / handle / finish等をどれだけ実行できるか

Mental
  -> 特定のプレッシャー状況で判断・実行を維持できるか
```

したがって:

- 高IQ・低Acceleration: 正しいHelpを早く判断するが間に合わない場合がある。
- 低IQ・高Acceleration: 判断が遅れる / Wrong Readするが、身体能力で追いつく場合がある。

同じ結果でも原因が異なる選手個性を作る。

### 5.2 Imperfect zone decisions

判断ミスはbinaryな正解 / 不正解だけにしない。

180-zoneの粒度を利用し、

- ideal zone
- acceptable adjacent zone
- slightly over-helped / under-helped zone
- late rotation target
- clearly wrong zone

等の段階的な位置ミスを表現可能にする。

## 6. Coordinated movement

1 Actionにつきball handlerだけを移動させる設計は禁止する。

offense / defenseの10人は、Actionとassignmentに応じてtarget zoneを更新する。

例: Right-side Pick & Roll

**Offense**
- ball handler: screenを利用してattack zoneへ
- screener: screen zoneへ移動し、一時停止後にroll / pop等
- strong-side spacer: passing laneを維持
- corner: spacing維持 / relocate
- weak-side players: tagを誘発しない位置調整 / cut / safety

**Defense**
- on-ball defender: screen回避 / chase / switch等
- screener defender: show / drop / switch等
- help defender: tag / stunt / commit
- weak-side defenders: sink / recover / rotate
- remaining defender: assignment / rebounding balance

Tactic / matchup / decision abilityによって同じPnRでもzone transitionを変える。

## 7. Pick & Roll readability requirement

PnRは内部Eventとして成立するだけでなく、Player-facingに**誰がscreenを掛け、誰が利用し、誰がrollし、守備がどう崩れたか**を読み取れること。

最低限、次の流れを表現可能にする。

```text
Screen approach
  -> Screen set
  -> Screen hit / avoid / chase
  -> Ball handler uses screen
  -> Screener roll / pop
  -> Help / tag
  -> Pass / finish / kick-out
  -> Recover / rotate
```

markerが近くを通過しただけに見えるPnRは不十分とする。

## 8. Pawn Reaction layer

試合simulationが生んだ判断ミス、screen接触、Help、Recover等を、単なるtext logだけでなく**markerの短いreaction animation**として可視化する。

Reactionはsimulation resultを説明するpresentation layerであり、reaction animation自体がTrue Stateを変更してはならない。

### 8.1 Initial core reaction patterns

v0.56では少なくとも以下を表現可能な構造にする。

#### Screen Hit
- contact方向へ短く押される
- markerを一瞬squash / recoilさせる
- 0.2〜0.5秒程度の短いmovement delayを視覚化
- その後chase / recoverへ遷移

#### Blow-by / Wrong Step
- 一度誤った方向へ半歩反応
- 反転
- 追走
- 正しく判断したが単に足が遅いケースとは見た目を分ける

#### Late Recognition / Late Help
- 短いfreeze / hesitation
- 必要に応じて短時間の `!` 等を補助表示
- その後Helpへ加速

#### Help Commit
- ball / drive方向へ明確に強く踏み込む
- 通常のposition adjustmentより大きなdirection changeとして見せる

#### Over-commit
- Helpへ寄りすぎる
- original assignment / corner等を空ける
- Recover開始までの遅れを視覚化

#### Late Recover
- 明確なturn / arc movement
- 担当へ戻る
- closeoutが遅れたことをmovementで理解できるようにする

### 8.2 Extensible reaction catalog

初期core以外も追加可能なdata-driven構造にする。

候補:

- Screen Avoid
- Screen Chase
- Stunt
- Closeout
- Overrun
- Lost Assignment
- Cut Lost
- Backdoor Beat
- Pass Fake Bite
- Shot Fake Bite
- Box-out Win
- Box-out Lost
- Rebound Reaction
- Hesitation Freeze

これらはすべてv0.56で個別実装必須という意味ではない。Reaction systemを追加可能な設計にすることが要件。

### 8.3 Reaction severity

Reactionは表示過多を避けるため、概念上以下のseverityを持てる。

- micro: 小さな向き・半歩・短いhesitation
- major: Screen Hit / Wrong Read / Blow-by等
- critical: 完全なassignment loss等

すべてのreactionへ `!` やtext badgeを出さない。

通常はmarker motionで理解できることを優先し、symbol / badgeは大きなミスまたはdebug / accessibility補助として使用する。

## 9. Reaction versus ability

reactionの見た目は原因を区別する。

```text
Late recognition caused by decision ability
  -> freeze / wrong first step / delayed start

Correct read but low Acceleration
  -> immediately moves in correct direction
  -> still arrives late

Screen Hit
  -> contact reaction / recoil
  -> chase starts after delay
```

ユーザーが「判断はいいが足が遅い」「身体能力は高いが読みが悪い」等を試合から推測できることを目標とする。

## 10. Transition after shot / rebound

half-court actionで試合表示を停止しない。

shot後は最低限:

```text
Shot
  -> rebound reaction / box-out
  -> offensive or defensive rebound
  -> outlet
  -> transition lanes
  -> sprint-back
  -> rim protection / stop ball
  -> matchup recovery
```

を継続可能にする。

Defensive rebound後、攻守は入れ替わり、旧offenseはtransition defenseへ即座に移行する。

## 11. Simulation and visualization separation

Simulationは:

- current zone
- target zone
- action
- assignment
- decision result
- movement capability
- outcome
- reaction event

を決定する。

Visualizationはそれを:

- marker interpolation
- temporary deformation / recoil
- direction change
- reaction symbol
- ball animation
- text log

へ変換する。

見た目の都合でsimulation結果を逆算・改変しない。

## 12. Suggested data shape

実装名は変更可能だが、概念的には以下を分離する。

```text
MatchSpatialState
  playerId
  currentZoneId
  targetZoneId
  movementIntent
  assignment
  actionId?

MatchReactionEvent
  reactionType
  actorPlayerId
  sourcePlayerId?
  sourceActionId?
  direction?
  severity
  startedAt
  duration

MatchAction
  actionType
  actorPlayerId
  involvedPlayerIds[]
  sourceZoneId
  targetZoneId?
  startedAt
  resolvedAt
```

ReactionはMatchEvent / logから再現可能な形を推奨する。

## 13. Tuning rules

以下はhard-coded constantへ埋め込まず、balance / match configから調整可能にする。

- movement cadence
- reaction duration
- screen delay
- recognition delay bands
- Help / Recover timing
- action selection weights
- zone preference weights
- tactical mistake frequency

同じseed / same initial stateでsimulationを再現可能な構造を優先する。

## 14. Not fixed yet

v0.56時点で以下の詳細係数は未確定。

- exact shot probability formula
- rebound formula / weighting
- turnover formula
- foul probability model
- every offensive action type
- every defensive coverage type
- exact reaction durations / thresholds
- exact possession tick / simulation timestep
- exact zone-to-zone movement speed coefficients

Claude / Codexはこれらを「確定仕様」として勝手に固定せず、configurable placeholder / clearly named TODOとして扱う。

まずは:

1. 180-zone positioning
2. coordinated 10-player movement
3. readable Pick & Roll
4. reaction layer
5. rebound -> outlet -> transition defense

が成立するvertical sliceを優先する。

## 15. v0.56：競技理解と観戦の受入条件

競技規則は[10_BASKETBALL_RULES.md](10_BASKETBALL_RULES.md)、シュート・リバウンド・スティール・戦術の因果は[11_BASKETBALL_TENDENCIES.md](11_BASKETBALL_TENDENCIES.md)で補足する。技術やコードの構造を指定する資料ではない。

### 15.1 状況の連続性

180区画は意思決定の基準であり、境界の誤判定を許容する理由ではない。3Pラインと足の位置、パス経路、リング接触、保持の成立を区別する。スクリーンは位置・角度・接触の時機・合法性を伴い、二人が近いだけで成功にしない。

シュートが外れた後は、予測、合法な位置取り、移動、跳躍、接触、確保を経る。能力抽選の勝者を落下点へ移さない。全選手が未来の正確な落下位置を知ることはない。攻撃リバウンドへの参加と守備への戻りには交換関係を持たせる。

### 15.2 表示の最低条件

保持・ドリブル、パスの飛行、シュートの飛行、リングへの到達、結果、こぼれ、確保を連続して見せる。標準速度で誰が何をしたか読めること。得点、結果文、成績は表示上の接触・結果と同期し、飛行中に未来の結果を漏らさない。FTは各投を独立に示し時計を止める。

### 15.3 必須の検証例

| 状況 | 期待する結果 |
|---|---|
| 3P線上から踏み切る／コーナー外から踏み切る | 前者2P、後者3P。左右を反転しても同じ |
| 第4クォーターから延長 | 攻撃方向とチームファウルを維持。延長のタイムアウトは別枠 |
| 2投のFTの第1投失敗 | リバウンド争いを始めず次の投球へ |
| 通常の最終FT失敗・リング接触 | ライブの回収争いへ。後続罰則付きのFTとは区別 |
| エアボールを攻撃側が回収 | 自動的に14秒へ戻さない |
| ブザー前に放った飛球 | 到達まで判定を待ち、合法な成功を記録 |
| パスに触れたが攻撃側が回収 | スティールを記録せず保持交代もしない |
| 時間違反 | デッドボールの喪失。架空のスティールを付けない |
| 遠方の高リバウンド能力者 | 到達できなければ獲得不可 |
| 守備リバウンド確保 | その人、その位置から次の攻撃へ。PGへ瞬間移動しない |
| 生きたボールの最中に交代を要求 | 予約し、合法な機会まで実行しない |
| 同じ試合を異なる速度で観戦 | 得点・成績・経験・怪我が一致 |
| 飛行・FT途中で保存再開 | 投数、時計、保持、記録の二重加算なし |

成功率や配分の数値を現実の高校統計と称するには、その水準に対応する一次資料が必要。現時点の仮係数だけで競技再現を合格としない。
