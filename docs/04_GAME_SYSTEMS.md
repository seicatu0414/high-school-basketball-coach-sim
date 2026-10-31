# Game Systems — synchronized with Requirements v0.56

`02_REQUIREMENTS.md` と矛盾する場合はRequirementsを優先する。

## 1. Year loop

scoutingを年度冒頭だけの単発フェーズにはしない。

```text
school-year turnover
  -> outgoing grade-3 student managers graduate
  -> remaining student managers grade up
  -> new grade-1 student managers enter as needed
  -> new class enters / roster setup
  -> training / measurements
  -> scrimmages
  -> official matches / tournaments
  -> injuries / events / tactical adjustments
  -> graduation / roster transition
  -> alumni update
  -> next season
```

上記と並行して次年度新入生へのscouting / recruitingを行う。

次年度候補サイクル:

```text
generate detailed-region annual middle-school prospect cohort
  ↓
determine each school's planned normal incoming count
  ↓
calculate recruiting cap
  ↓
twice-monthly regular scouting
  + special leads from alumni / local contacts / tournaments
  ↓
discover / re-observe candidates
  ↓
narrow estimates
  ↓
recruiting decisions
  ↓
non-player-selected entrants allocated
  ↓
roster safety fill if needed
  ↓
incoming class finalized
```

30年以上繰り返せることを前提にする。

外部地域は同一概念をlightweight simulationで扱ってよい。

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
   - F〜D
   - E+〜D+
   - ★★☆〜★★★★☆
   - qualitative comments
   ↓
PLAYER DECISION
```

`TRUE STATE -> UI` に直結しない。

gradeは中学生〜高校3年で共通の絶対尺度。

## 3. Growth pipeline

```text
Potential / growth curve / maturation
        +
height growth ceiling / body frame
        +
weight growth / muscle gain / training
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

身長はauthoritativeな`currentHeight`を`heightGrowthCeiling`へ向けてgrowthCurve / maturationState / ageに従って更新する。`remainingHeightGrowth`は固定真値ではなく導出値。

体重はauthoritativeな`currentWeight`を、bodyFrame / naturalWeightRange / weightGrowthTendency / muscleGainTendency / physical training / injury等から更新する。

身体測定はcurrentHeight / currentWeightを観測したsnapshotであり、測定誤差を含みうる。最後の測定値を次回の成長計算や試合時modifierへTrue Stateとしてfeed backしない。

試合時の体重影響はbase abilityを書き換えず、初期値として:

- Speed: `0.95〜1.03`
- Acceleration: `0.94〜1.03`
- Contact Strength: `0.90〜1.10`

のeffective modifierを使う。主にcurrentWeightとnaturalWeightRangeの乖離を入力とし、軽量化によるSpeed / Accelerationボーナスは小さく、過剰増量によるペナルティはやや大きくする。

growth spurtの初期目安は1〜3 players / team / year程度。

急成長中は:

- awkwardness
- shooting consistency低下
- agility低下
- fatigue増加

等が一時的に起こりうる。

## 4. Match decision pipeline

```text
Game state
  + technical / physical ability
  + decision attributes
  + tactical understanding
  + mental attributes
  + tactic
  + familiarity
  + instruction
  + fatigue / injury
      ↓
Perception / recognition
      ↓
Candidate Action + candidate target zones
      ↓
Action / target zone / timing selection
      ↓
Reaction event if needed
      ↓
Movement
      ↓
Execution / outcome
```

判断能力と実行能力を分離する。

初版のauthoritative spatial modelは**15 × 12 = 180-zone full court**を基準とする。

例:

- shot selectionが高い -> 良いshotを選びやすい
- spacing / off-ball decisionが高い -> 適切なtarget zoneを選びやすい
- help / rotation decisionが高い -> 必要なzoneへの認識・反応開始が早い
- 3P abilityが高い -> 選んだ3Pを成功させやすい
- Speed / Accelerationが高い -> 正しいzoneへ到達しやすい
- clutch等のMental -> 特定のプレッシャー状況で行動・実行へ影響しうる

同じ「間に合わなかった」でも、判断は正しかったがAcceleration不足 / Late Recognition / Wrong Read / Screen Hit等の原因を分離する。

重要な原因はScreen Hit / Blow-by / Late Help / Help Commit / Over-commit / Late Recover等のreaction eventへ変換し、2D markerの短いreactionとして可視化する。

Basketball IQ / MentalのPlayer-facing summaryをシミュレーションの単一入力値として使わない。

詳細は `docs/08_MATCH_ENGINE.md` を参照する。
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

低習熟では:

- rotation mistake
- spacing mistake
- assignment miss

が増える。

## 6. Timeout

Timeout = match中に強く介入できる希少資源。

用途:

- tactic change
- defensive scheme change
- matchup change
- tempo change
- individual instruction
- injury / minutes decision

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
load
+ fatigue
+ cumulative fatigue
+ injury resistance
+ injury history
+ condition
+ growth state
+ context
+ randomness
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

通常の怪我はbase abilityを直接書き換えず、temporary effective performanceへ作用する。

長期離脱ではsharpness / conditioning / tactic familiarityが低下しうる。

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

イベントが直接「3P +10」等の成長を作る設計にはしない。

## 10. Event chain examples

```text
growth -> awkwardness -> position change -> adaptation
injury -> ace out -> bench starts -> bench develops -> role competition
mild injury -> tournament -> play through -> delayed recovery
major injury -> teammate rises -> changed role
OB visit -> motivation -> development
OB scouting tip -> candidate discovered -> repeated observation -> recruitment decision
```

## 11. Scrimmage loop

Scrimmageは以下の検証環境。

- tactics
- bench players
- position conversion
- return from injury
- tactic familiarity
- unknown aspects of own roster players

コスト:

- fatigue
- injury risk
- training time

Opponent候補:

- local
- stronger
- weaker
- rival
- travel invitation

## 12. AI schools / world tiers

AI校も簡略化しつつ同じ概念を持つ。

- recruiting
- development
- roster turnover
- preferred style
- tournaments
- reputation

### Detailed home region

- 32校を基準
- full roster simulation
- shared detailed prospect cohort
- detailed recruiting / development

### Lightweight external regions

- school identityを保持
- national tournamentに必要な強さ・rosterを簡易更新
- 全学校・全候補を日次詳細シミュレーションしない
- 一度顕在化したentityはidentityを維持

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

### Regular destination selection

その時点の:

- reputation
- scouting network
- region
- tournament schedule
- prior contacts

等からテキストベースの視察先を提示する。

数値の出現確率はPlayer-facingに表示しない。

### Quality / network split

**Scouting quality**
- evaluation range accuracy
- comment accuracy
- re-observation update quality
- Potential estimate quality

**Scouting network**
- accessible destinations
- region / tournament access
- candidate information volume
- external-contact opportunities

### Result size

広域・大会型の通常視察は概ね3〜6枚の候補者カードを返す。

内訳は:

- newly discovered
- already known / re-observed
- estimate updated

の混在でよい。

3〜6名全員を新規生成・発見する仕様にはしない。

特定候補の再観察では新規発見0名も許容する。

### Special leads

OB等によるspecial leadは定期枠とは別に0〜6回程度を初期目安とする。

OB紹介は通常destinationの選択肢ではなく突発イベント。

Special Leadには原則有効期限を持たせる。

- 日程が具体的な試合・大会情報: 約1週間
- 人物紹介 / 噂: 約2週間

期限切れで失うのは観察機会だけであり、対象prospectをworld / hidden cohortから削除しない。

Dashboardでは残り日数を表示し、期限が近い順に処理候補を確認できるようにする。

### Recruiting cap

scouting opportunity数と獲得人数は分離する。

獲得上限は:

```text
min(
  floor(normalIncomingClassMax / 2),
  floor(plannedNormalIncomingCount / 2)
)
```

とする。

## 15. Roster safety loop

年度更新時:

```text
graduates leave
   ↓
planned normal incoming count already known
   ↓
recruited + non-player-selected normal entrants allocated
   ↓
project next roster size
   ↓
below roster safety floor?
   ├─ no  -> finalize roster
   └─ yes -> add non-player-selected safety entrants
              ↓
            finalize roster
```

safety fillは通常最大新入生数を超える場合があるが、scouting獲得枠は増やさない。

原則としてdetailed-region prospect cohortの未割当選手から補充する。

目的は弱小校を「人数不足でゲーム不能」にするのではなく、「人数はいるが層が薄い」状態として成立させること。

## 16. Alumni boundary

MVPではOBとの再接続を軽量イベントとして扱う。

例:

- scouting tip
- candidate introduction
- practice visit
- public milestone

恒常的なOB scout / coachの雇用・配置・育成などのstaff managementはPost-MVPとする。

## 17. Scouting UI data flow

```text
Scouting Dashboard
   ├─ regular scouting
   ├─ deadline-sorted Special Leads
   └─ candidate status summary
        ↓
ScoutingOpportunity
        ↓
ScoutReport / observation
        ↓
result context header
        ↓
Unified Candidate Pool
   ├─ shortlist / 重点候補
   ├─ 要再観察
   ├─ filter / sort
   ├─ compare up to 3
   └─ candidate card
        ↓ click
right-side scrollable detail panel
   ├─ profile / ability
   ├─ scouting history
   └─ read-only observation memo
```

候補者一覧は発見経路に関係なく統一し、発見時に自動登録する。「候補リストに追加」という手動登録フローは置かない。

Shortlistや要再観察は整理用stateであり、True State / Potential / recruit oddsへ影響しない。

比較・filter / sortはPlayer-facing情報だけを使い、Hidden True Stateを漏らさない。

result context headerには視察日 / 視察先 / 地域 / 大会・試合種別 / 試合数 / 新規・再観察・評価更新人数を表示できる。

メモはプレイヤー入力ではなく観察による自動蓄積。

## 18. Student manager loop

Student Managerは高校生として年度サイクルに参加する。

```text
school-year turnover
  ↓
graduate outgoing grade 3 managers
  ↓
archive their manager history
  ↓
grade up remaining grade 1 / grade 2 managers
  ↓
add new grade 1 managers as needed
  ↓
new school year
  ↓
season reminders / light events
```

卒業判定は**進級前の学年**を基準に行う。高3を先に高4へ進級させてから卒業判定する処理は禁止する。

MVPでは概ね1〜3名を想定し、manager能力による大きなsimulation bonusは持たせない。

主な役割はPlayer-facing reminder / narrator。

- 身体測定結果
- 体重・筋量変化とSpeed / Acceleration / Contactへの影響
- injury / return state
- expiring scouting tasks

等を内部数値ではなく定性的文章へ変換する。

通知spamを避けるため、軽微な変化は毎回通知しない。weight modifierの評価帯が変わる、前回通知から意味のある変化がある等をトリガーにする。

各managerには在学中1〜2件程度の軽い固有イベントを許容するが、staff managementへ拡張しない。

## v0.56の進行上の補足

通常の攻撃進行と、時計を止めたFT・交代・タイムアウトを別に扱う。シュートを放った時点でピリオドを打ち切らず、ブザー前のリリースの結果を確定する。確保者が次の攻撃を始める場合に保持者を選び直さない。

保存の成功確認後にだけ成功表示を行う。保存先を利用できない場合も失敗として、持ち出し可能なバックアップを促す。年度交代・試合結果の確定は一度だけ反映する。

新しい生成方針を導入する際は、既存選手を無断で再生成せず、適用される選手と保存互換性を説明する。現在の試作品の具体的な進行制限・未達は決定記録の照合表を参照する。
