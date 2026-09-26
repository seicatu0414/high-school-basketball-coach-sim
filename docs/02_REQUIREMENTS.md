# Requirements v0.4

> **Authority:** このファイルが要求仕様の正本。設計・実装・UI案が本書と矛盾する場合は本書を優先する。  
> **North Star:** 「生成された架空選手について、プレイヤー自身が数年後に物語を語りたくなること」。

## 1. Game overview

高校バスケットボール部の監督として、中学生のスカウト、新入生の勧誘、育成、チーム編成、戦術、試合、大会、卒業、世代交代を長期的に繰り返す監督シミュレーション。

主役は**高校3年間**。大学・プロは卒業後の余韻と学校史を作るための軽量要素に留める。

## 2. Core design principles

### 2.1 Fog of War is mandatory

プレイヤーは選手の真の能力値と未来を完全には知れない。

- 真のtechnical / physical abilityは非表示。
- 正確なPotentialは非表示。
- スカウト評価はレンジ、星、文章コメントで表現する。
- スカウト評価は誤ることがある。
- 優秀なスカウトはレンジを狭めるが、真実を保証しない。
- Bust、Steal、Late Bloomerが自然に存在する。

### 2.2 Observable facts may be numeric

現実に測定・観測できる情報まで曖昧にしない。

数値表示してよい例:

- 身長 / 体重
- 20m sprint
- 垂直跳び
- agility / endurance
- FT / 3P / dribble test
- 試合スタッツ
- 出場時間
- 怪我履歴

原則:

> 測定結果はある程度信用できるが、選手の真の能力や未来までは分からない。

### 2.3 Three-year deadline

高校3年間という有限時間をコア制約にする。

この制約によって以下を生む。

- 黄金世代 / 谷間世代
- 再建
- 1年生の抜擢
- 最後の大会
- 怪我からの復帰判断
- 「あと半年あれば伸びた」という未完の選手
- 卒業による強制的な世代交代

## 3. Player model

### 3.1 Visible profile

最低限:

- 名前
- 年齢
- 学年
- 身長 / 体重
- 利き手
- 出身地域
- 前所属チーム
- Primary position
- Secondary position

### 3.2 Hidden technical / physical abilities

内部候補:

- midrange
- 3P
- FT
- ball handling
- passing
- finishing
- post play
- rebounding
- perimeter defense
- interior defense
- speed
- acceleration
- jumping
- physical strength
- stamina

これらの真値はユーザーへ直接表示しない。

### 3.3 Basketball IQ is decomposed

Basketball IQを単一の万能数値にしない。

**Offense decision**
- shot selection
- pass decision
- spacing
- off-ball movement
- drive decision
- mismatch recognition

**Defense decision**
- help decision
- rotation
- closeout judgment
- screen coverage
- passing lane recognition
- foul judgment

**Tactical understanding**
- learning speed
- adaptability
- situational awareness
- instruction compliance

判断系能力は主にCPU選手の**行動選択**に影響する。単純な成功率バフへ変換しない。

Player-facing例:

- 「無理なシュートを選択することが少ない」
- 「ヘルプへの反応が早い」
- 「新しい守備戦術への適応が遅い」

### 3.4 Other hidden attributes

- Potential
- growth speed
- growth curve
- remaining height growth
- work ethic
- clutch tendency
- injury resistance
- recovery tendency
- adaptability
- decision attributes

## 4. Scouting / recruiting

### 4.1 Scouting is a core system

選手獲得は「答えを知って選ぶ」のではなく、**不完全な情報から賭ける**体験にする。

### 4.2 Player-visible scouting information

- letter grade ranges
- star potential range
- scout comments
- tournament performance
- physical measurements
- play style
- estimated growth
- school interest / recruitment state

内部3P能力が高くても、UIでは `B〜A` のような推定表示とする。

### 4.3 Scout quality

良いスカウトは:

- レンジが狭い
- コメント精度が高い
- 見落としが少ない

ただし100%正解にはならない。特にPotentialは外れやすい。

## 5. Development

### 5.1 Training categories

- shooting
- 3P
- ball handling
- passing
- physical
- defense
- rebounding
- stamina
- tactics

### 5.2 Growth factors

成長は単一ゲージではなく複数要因から決まる。

- hidden Potential
- growth curve
- training
- match experience
- actual playing time
- position / role
- work ethic / personality
- injury
- physical maturation
- randomness

### 5.3 Match experience

「戦術を選択しただけ」で経験値が入る設計にしない。

実際に:

- 出場した
- ボールに関与した
- 守備判断を行った
- 役割を遂行した

などの実プレーを通じて経験を得る方向とする。

### 5.4 Position conversion

ポジション変更を有意味にする。

- 身長成長
- スキル構成
- チーム事情
- 判断能力
- 適応力

によって新しい役割へ移行できる。

### 5.5 Physical growth

身体成長はhidden curveを持つ。

- height growth
- weight / muscle development
- speed / balanceとの相互作用

成長スパートは「イベントが身長を増やす」のではない。内部で起きた身体成長を測定やイベントが**観測する**。

初期バランス案:

- growth spurt: 1〜3 players / team / year程度
- 1年生ほど発生しやすい
- Late Bloomerも存在する

急成長は一時的に以下を起こしうる。

- awkwardness
- shooting consistency低下
- agility低下
- fatigue増加

### 5.6 Measurement history

測定結果を履歴として残す。

対象例:

- height
- weight
- 20m sprint
- vertical jump
- agility
- endurance
- FT test
- 3P test
- dribble test

プレイヤーが数値の変化から成長を推測できるようにする。

## 6. Match simulation

### 6.1 Coach mode

プレイヤーは選手を直接操作しない。

選手は以下から自律行動する。

- technical ability
- physical ability
- decision attributes
- tactical understanding
- fatigue
- role / instructions
- current match situation

### 6.2 MVP visualization

第一候補:

- 2D court
- player icons / pieces
- scoreboard
- text log
- simple animation

3DはMVP外。

### 6.3 Offensive tactics

例:

- balanced
- inside focus
- 3P focus
- Pick & Roll
- transition
- half court
- ace-focused
- tempo control

### 6.4 Defensive tactics

MVP最低限:

- man-to-man
- 2-3 zone
- 3-2 zone

Post-MVP:

- 1-3-1
- Box-and-One

### 6.5 No simple rock-paper-scissors

戦術効果は固定相性だけで決めない。

影響要因:

- personnel
- size
- speed
- decision quality
- tactical understanding
- tactic familiarity
- opponent personnel
- opponent tactic

### 6.6 Tactic familiarity

戦術は練習・実戦で習熟する。

低習熟の戦術へ突然切り替えると:

- rotation mistake
- spacing mistake
- assignment miss

などが増える。

## 7. Timeout / substitution / RuleSet

### 7.1 Timeout

タイムアウトを希少な介入資源にする。

大きな戦術変更は主に:

- pre-game
- quarter break
- halftime
- timeout

で行う。

タイムアウト時の指示例:

- offensive tactic change
- defensive scheme change
- tempo change
- individual instruction
- matchup adjustment
- minutes / injury restriction

### 7.2 Substitution

交代はタイムアウト専用にしない。RuleSet上合法な交代機会で行える。

### 7.3 RuleSet

JBA / FIBA系を初期基準としつつ、ルールは設定可能な設計にする。

## 8. Schools / world / tournaments

### 8.1 Fictional schools

学校属性例:

- reputation
- current strength
- development quality
- facilities
- scouting quality
- region
- preferred style

### 8.2 AI schools

AI校も:

- recruit
- develop
- graduate
- compete

する。世界を固定背景にしない。

### 8.3 Tournament structure

最低限:

- district / local
- prefectural
- national

実在大会名は使用しない。

### 8.4 Initial scale hypothesis

MVP初期案:

- 32 schools
- 10〜15 players / school
- 約400 active players
- 100〜150 generated players / year
- fictional single-region worldから開始

これは調整可能な初期値であり絶対要件ではない。

## 9. Events

### 9.1 Purpose

イベントはランダムな能力値バフ装置ではない。

目的は:

- 選手固有の履歴を作る
- 監督判断を増やす
- チーム内の役割変化を記録する
- 数年後に思い出せる理由を作る

### 9.2 Event logic

サイコロUIは見せない。単純な固定確率抽選を避ける。

内部ロジック概念:

`Current State -> Risk / Opportunity -> Probabilistic Judgment -> Result -> Persistent History`

プレイヤーには状態と結果を見せ、内部rollは見せない。

### 9.3 Frequency

Meaningful eventsは平均1〜2件/月。

年間のvisible meaningful notificationは概ね15〜25件を初期目安とする。

minor internal eventsはpopup不要。

### 9.4 Event examples

School:
- entrance
- tests
- school festival
- sports festival
- vacation
- school trip
- graduation

Team:
- captain appointment
- mentoring
- starter competition
- bench dissatisfaction
- position conversion
- upperclass advice
- competition stimulus
- response after loss

Growth:
- growth spurt observation
- awkwardness
- late development

### 9.5 Event chains

単発イベントより連鎖を重視する。

例:

- growth -> awkwardness -> position change -> adaptation
- injury -> ace out -> bench player starts -> bench player grows -> role competition
- mild injury -> tournament -> play through -> delayed recovery
- major injury -> teammate rises -> changed role
- OB visit -> motivation -> development

## 10. Injury system

### 10.1 Risk

怪我リスク要因:

- fatigue
- cumulative fatigue
- training load
- minutes
- schedule congestion
- injury resistance
- injury history
- condition
- rapid growth
- conditioning
- match situation

リスクはゼロにならない。

### 10.2 Severity

| Severity | Typical duration | Meaning |
|---|---:|---|
| discomfort | 1〜3日 | 通常出場可能。局所的なperformance / fatigue / training影響 |
| minor | 3日〜1週 | 出場可能な場合あり。無理をすると回復遅延・再発 |
| moderate | 1〜4週 | 原則離脱。復帰後もsharpness等が戻りきらない |
| major | 数か月 | 育成機会を失い、復帰後の調整が必要 |
| season-altering | 半年程度 | 非常に稀。世代の物語を大きく変える |

### 10.3 Recovery phases

- 離脱
- リハビリ
- 制限付き練習
- 試合復帰可能
- 制限付き復帰
- 完全復帰

「治った / 治っていない」の2値にしない。

### 10.4 Temporary vs permanent impact

通常の怪我はbase abilityを書き換えず、effective performanceへ一時的に影響する。

UIで `Speed -10` のような内部modifierを直接見せない。

長期離脱では:

- sharpness
- conditioning
- tactic familiarity

が低下しうる。

永久影響は稀な重大怪我に限定する。

### 10.5 Body-part-specific effects

例:

- ankle / leg -> lateral movement, acceleration
- knee -> speed, jumping, stability
- finger / wrist -> handling, shooting
- shoulder / arm -> shooting, passing
- back -> movement, stamina

全能力一律低下を避ける。

### 10.6 Playing hurt

出場継続は確率的に:

- recovery delay
- worsening
- reinjury
- compensatory injury

を起こしうる。

一方で、重要大会での短時間起用など「物語になる判断」は可能にする。

### 10.7 Initial injury balance target

15-player teamの初期目安:

- discomfort: several / year
- minor: 2〜4 / year
- moderate: 0.5〜1.5 / year
- major: once / 2〜5 seasons
- season-altering: once / 5〜10 seasons

## 11. Scrimmages

練習試合の目的:

- test tactics
- test bench players
- test position conversion
- tactic familiarity
- experience
- observe unknown players
- injury-return test

頻度の初期案は大会期間外に1〜2回/月。

トレードオフ:

- experience / familiarity獲得
- fatigue / injury risk
- 通常練習時間の減少

Opponent候補:

- local
- stronger
- weaker
- rival
- travel invitation

## 12. Alumni / post-high-school

### 12.1 Philosophy

卒業後は**浅く、長く**追う。

状態例:

- college
- pro
- active
- retired
- coach

詳細な大学 / プロ試合シミュレーションは行わない。

### 12.2 Alumni events

- pro milestone
- practice visit
- technical coaching
- scouting tip
- return as coach

開始直後は0〜1件/year、長期セーブで1〜3件/year程度を目安にする。

スターほどpublic milestoneが出やすいが、非スターでもcoach等の道がある。

## 13. History / archive

選手の重要履歴を保存する。

例:

- scouting evaluation
- measurements
- growth spurt
- position change
- starter promotion
- injuries
- recovery
- tournament performance
- graduation destination
- alumni milestones

School Historyとして過去選手・大会結果・重要イベントへアクセスできること。

## 14. MVP

MVP must include:

- fictional schools
- generated players
- 3 grades
- incoming class / graduation
- scouting uncertainty
- training / development
- hidden physical growth
- periodic measurements + history
- starters / rotation
- simple match simulation
- timeout
- basic offense tactics
- man / 2-3 / 3-2
- tournaments
- scrimmages
- injury + staged recovery
- basic events
- yearly progression
- player history

## 15. Post-MVP

- 1-3-1
- Box-and-One
- advanced instructions
- expanded alumni
- coaches / staff
- camps / travel
- advanced relationships
- richer school history
- deeper medical / rehab

## 16. Explicitly not MVP

- 3D
- online multiplayer
- real schools / real players
- detailed college simulation
- detailed pro simulation
- scripted story mode
- voice acting
- all 47 prefectures

## 17. Non-functional requirements

- 30+ year saves
- fast AI simulation
- archive scalability
- configurable RuleSet
- extensibility for new tactics/events/injuries/regions
- save compatibility should be treated as important
- balance values should be externalized rather than scattered magic numbers

## 18. Anti-goals

Do not build:

- exact Potential display
- direct exposure of internal true stats
- one universal Basketball IQ stat
- high-level scout that guarantees truth
- unexplained random buffs
- event spam
- oversized post-high-school simulation
- one optimal training plan
- one optimal tactic
- fixed injury chance independent of state
- instant 100% recovery
- graphics-first development that weakens simulation

## 19. Canonical player-story example

佐藤 蓮 / PG:

1. 中学時点では評価は特別高くない。将来性は広いレンジ。
2. 高1で成長スパート。身長は伸びるが一時的に動きがぎこちなくなる。
3. 高2でPnR判断が伸び、主力へ。
4. 高3で足首を負傷。
5. 医学的には出場可能だが横移動は完全ではない。
6. 出場時間制限の間に控えの田中が成長し、役割競争が発生。
7. 完全復帰後、最後の全国大会でPnRから決勝点。
8. 数年後、OB欄に「プロで初MVP」。
9. その一文でプレイヤーが高校時代の佐藤を思い出す。

この一連の体験を自然に生めることが、本ゲームの設計判断の基準になる。
