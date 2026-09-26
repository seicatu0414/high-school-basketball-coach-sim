# Game Systems

## 1. Year loop

```text
Middle-school scouting
  -> recruiting
  -> new class enters
  -> training / measurements
  -> scrimmages
  -> official matches / tournaments
  -> injuries / events / tactical adjustments
  -> graduation
  -> alumni update
  -> next season
```

30年以上繰り返せることを前提にする。

## 2. Information pipeline

```text
TRUE STATE (hidden)
   ↓ observation
EVIDENCE
   - measurements
   - match performance
   - scout observation
   ↓ interpretation
ESTIMATE
   - B〜A
   - ★★★〜★★★★★
   - qualitative comments
   ↓
PLAYER DECISION
```

`TRUE STATE -> UI` に直結しない。

## 3. Growth pipeline

```text
Potential / growth curve / maturation
        +
training / experience / role
        +
condition / injury / randomness
        ↓
true growth
        ↓
measurements + match behavior
        ↓
player notices growth
```

成長イベントが成長を発生させるのではなく、成長を観測する場合がある。

## 4. Match decision pipeline

```text
Game state
  + player ability
  + decision attributes
  + tactic
  + familiarity
  + instruction
  + fatigue / injury
      ↓
Action selection
      ↓
Execution / outcome
```

判断能力と実行能力を分ける。

例:
- Shot Selectionが高い -> 良いシュートを選びやすい
- 3P abilityが高い -> 選んだ3Pを成功させやすい

## 5. Tactical effectiveness

戦術効果は固定相性表だけで決めない。

入力例:

- lineup size
- speed
- shooting profile
- handling / passing
- decision quality
- defensive mobility
- tactic familiarity
- opponent profile

戦術変更には短期的な習熟コストがありうる。

## 6. Timeout

Timeout = match中に強く介入できる希少資源。

用途:

- tactic change
- matchup change
- tempo change
- individual instruction
- injury/minutes decision

通常プレー中に何でも即変更できるゲームにしない。

## 7. Experience

経験は「設定した戦術」ではなく実際の参加から得る。

候補:

- minutes
- possession involvement
- decision opportunities
- defensive assignment execution
- role difficulty
- match importance

単純反復によるexploitを避ける。

## 8. Injury state machine

```text
load / fatigue / history / condition / growth
             ↓
          risk state
             ↓
        injury onset
             ↓
 treatment / rehab
             ↓
 restricted practice
             ↓
 match-eligible
             ↓
 restricted return
             ↓
 full recovery
```

Playing hurtは別のリスク計算を発生させる。

## 9. Event pipeline

```text
State
  -> candidate opportunities / risks
  -> weighted judgment
  -> event
  -> persistent history
```

イベント生成時の優先順位:

1. 今の状態に意味があるか
2. 最近同種イベントが出過ぎていないか
3. 選手履歴として残す価値があるか
4. プレイヤーへ通知する価値があるか

## 10. Event chain examples

```text
growth -> awkwardness -> position change -> adaptation
injury -> ace out -> bench starts -> bench develops -> role competition
mild injury -> tournament -> play through -> delayed recovery
major injury -> teammate rises -> changed role
OB visit -> motivation -> development
```

## 11. Scrimmage loop

Scrimmageは以下の検証環境。

- tactics
- bench players
- position conversion
- return from injury
- tactic familiarity
- unknown player observation

コスト:

- fatigue
- injury risk
- training time

## 12. AI schools

AI校も簡略化しつつ同じ概念を持つ。

- recruiting
- development
- roster turnover
- preferred style
- tournaments
- reputation

プレイヤー校だけが成長する静的世界にしない。

## 13. Alumni

高校卒業後は高コストな試合シムを行わない。

```text
college -> pro / non-pro -> active -> retired -> coach?
```

低頻度のcareer-state transitionとmilestoneで十分。

目的は高校時代への再接続。
