# Game Systems

## 1. Year loop

scoutingを年度冒頭だけの単発フェーズにはしない。

```text
new class enters / new school year
  -> roster setup
  -> training / measurements
  -> scrimmages
  -> official matches / tournaments
  -> injuries / events / tactical adjustments
  -> graduation / roster transition
  -> alumni update
  -> next season
```

上記の年間進行と**並行して**、次年度新入生に対するscouting / recruitingを進める。

```text
twice-monthly regular scouting
  + special leads from alumni / local contacts / tournaments
      ↓
discover / re-observe candidates
      ↓
narrow estimates
      ↓
recruiting decisions
      ↓
incoming class finalized
      ↓
general / spontaneous entrants
      ↓
roster safety fill if needed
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


## 14. Scouting loop

定期scoutingは月2回・年間24回を原則保証する。

各scouting opportunityでは:

- 新規候補探索
- 大会 / 地域視察
- 特定候補の再観察
- 評価レンジの改善

などを行う。

OB等によるspecial leadは定期枠とは別に0〜6回程度を初期目安とする。

scouting opportunity数と獲得人数は分離する。

獲得上限はRequirements 4.4に従い、通常最大新入生数の半数と実入学者数の半数のうち小さい方を超えない。

## 15. Roster safety loop

年度更新時:

```text
graduates leave
   ↓
normal incoming class finalized
   ↓
project next roster size
   ↓
below roster safety floor?
   ├─ no  -> finalize roster
   └─ yes -> add non-player-selected general / spontaneous entrants
              ↓
            finalize roster
```

safety fillは通常最大新入生数を超える場合があるが、scouting獲得枠は増やさない。

目的は弱小校を「人数不足でゲーム不能」にするのではなく、「人数はいるが層が薄い」状態として成立させること。

## 16. Alumni boundary

MVPではOBとの再接続を軽量イベントとして扱う。

例:

- scouting tip
- candidate introduction
- practice visit
- public milestone

恒常的なOB scout / coachの雇用・配置・育成などのstaff managementはPost-MVPとする。
