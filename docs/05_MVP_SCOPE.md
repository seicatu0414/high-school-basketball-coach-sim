# MVP Scope — synchronized with Requirements v0.56

`02_REQUIREMENTS.md` と矛盾する場合はRequirementsを優先する。

## MVP — must have

### World

- 架空学校
- プレイヤー地域の32校を基準とするdetailed simulation
- 全国大会用のlightweight external-region schools
- AI校
- 3学年
- 新入生生成
- annual hidden middle-school prospect cohort
- roster size / safety floor
- 一般入部によるroster safety fill
- 卒業
- 年度進行
- district / prefectural / nationalの最低限の大会構造

### Player

- 基本プロフィール
- middle-school / high-school stageを区別可能
- hidden technical / physical abilities
- decision attributes
- decomposed Basketball IQ
- Mental structure（v0.56では主にclutch）
- hidden injury resistance
- hidden Potential / growth curve
- hidden height growth ceiling
- body frame / natural weight range
- weight growth tendency / muscle gain tendency
- physical growth
- weight-based effective Speed / Acceleration / Contact modifiers
- measurement history
- player history archive
- G〜A+の年齢非依存absolute grade presentation

### Scouting / recruiting

- 不確実なスカウト評価
- range / star / comments
- scouting qualityによる精度差
- scouting networkによる視察先 / 情報量差
- 月2回 / 年24回の定期scouting opportunity
- text-based scouting destination choices
- qualitative destination expectation
- 通常視察結果3〜6枚程度のcandidate cards
- 新規候補 / 既知候補 / 評価更新候補の混在
- candidate discovery / re-observation
- unified candidate list
- Scouting Dashboard
- deadline-sorted Special Lead tasks
- candidate shortlist / 重点候補 / 要再観察
- candidate filter / sort
- up to 3-candidate comparison
- persistent candidate portrait / visual identity
- candidate card UI
- scouting result context header
- right-side scrollable candidate detail panel
- detailed skill estimated ranges
- Basketball IQ summary
- Mental summary
- Injury resistance summary
- scouting history
- auto-generated read-only observation memo
- 低頻度の追加scouting lead
- Special Leadの有効期限（試合情報約1週間 / 人物紹介約2週間）
- 期限切れでもprospect identityを保持
- OB紹介を通常視察先から分離
- planned normal incoming count
- recruiting cap
- 一般入部を含むincoming class recruitment

### Development

- training categories
- playing-time experience
- position / role
- role / position adaptability
- tactic familiarity
- growth observation
- growth spurt / awkwardness
- periodic measurements

### Match

- coach mode
- full-court 2D visualization
- JBA / FIBA系RuleSetを基準とするcourt geometry
- 15 × 12 = 180-zone authoritative position model
- 10-player coordinated zone movement
- readable Pick & Roll sequence
- pawn reaction layer
  - Screen Hit
  - Blow-by / Wrong Step
  - Late Recognition / Late Help
  - Help Commit
  - Over-commit
  - Late Recover
- rebound -> outlet -> fast break -> sprint-back / transition defense
- starters / rotation
- timeout
- basic individual/team instructions
- basic offense tactics
- man-to-man
- 2-3 zone
- 3-2 zone
- decision abilityとexecution abilityの分離
- Basketball IQによるAction / target zone / timing判断
- Mental / fatigue / injuryを含む自律行動
### Health

- injury risk
- injury resistance
- severity tiers
- body part
- staged recovery
- restricted return
- playing-hurt decision
- temporary performance effects
- rare permanent effects
- roster-wide availability safety target

### Events

- school / team events
- growth observation events
- injury events
- basic event chains
- notification throttling
- 軽量なOB scouting tip / candidate introduction / practice visit
- Student Managerによる状態変化 / task reminder
- Student Managerの在学中1〜2件程度の軽い固有イベント
- eventが直接能力値を不自然に増減させない

### Other

- scrimmages
- tournaments
- yearly progression
- Student Manager（高1〜高3 / 原則3年で卒業 / 新年度に補充）
- Student Manager在籍は概ね1〜3名
- Student Managerは強力なstaff能力を持たない
- StudentManagerHistory
- history / archive
- 30+ year save assumption
- configurable RuleSet

## Post-MVP

- 1-3-1
- Box-and-One
- advanced matchup / player instructions
- persistent alumni scout / coach roles
- richer alumni system
- coaches / staff
- camps / travel
- richer relationships
- deeper school history
- deeper medical / rehab system
- middle-school grade 1〜2 long-term tracking

## Explicitly not MVP

- 3D match engine
- online multiplayer
- real schools / real players
- detailed college game simulation
- detailed pro game simulation
- scripted story campaign
- voice acting
- full Japan 47-prefecture detailed simulation

## Scope test

新機能案が出たとき、以下を満たさなければMVPから外す。

1. 「架空選手への愛着」に直接効くか
2. 3年間の監督判断を豊かにするか
3. 不完全情報・育成・試合・履歴のいずれかを成立させるために必要か
4. 既存の簡略版では成立しないか

## v0.56で明確化した合格条件

- 3年間の運営に加え、初年度の中学生候補が入学・育成・卒業する約4年間を通せる。
- 主適性・副適性を身長と能力・判断の組合せで扱い、真の潜在能力は2.4付近を最多とする。
- 駒の選手表現でも、ボールはパス・シュート・こぼれ・確保を連続して表示する。
- 攻撃方向、2P・3P・FT各投、成功・失敗、疲労を理解できる。リバウンド獲得者の瞬間移動は不合格。
- 保存不能を成功扱いしない。体験用データを案内通り利用できる。
- 試作品のテスト成功を、競技の正しさや製品の合格と同一視しない。
