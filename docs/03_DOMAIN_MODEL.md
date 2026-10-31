# Domain Model — synchronized with Requirements v0.56

この文書は実装技術に依存しない概念モデル。DBテーブル設計そのものではない。  
`02_REQUIREMENTS.md` と矛盾する場合はRequirementsを優先する。

## 1. Visibility boundary

ドメインデータは必ず以下を区別する。

1. **True / Hidden State** — シミュレーション内部のみ
2. **Observed State** — 測定・試合・スカウトで得られた証拠
3. **Presented State** — UIへ出すレンジ・コメント・数値

`trueAbility` をそのままUI DTOへ流す設計は禁止。

Player-facingの能力gradeは以下の絶対尺度を使用する。

`G < G+ < F- < F < F+ < E- < E < E+ < D- < D < D+ < C- < C < C+ < B- < B < B+ < A- < A < A+`

`G-`は使用しない。

## 2. Player

### Identity

- playerId
- name
- age
- educationStage: `middleSchool | highSchool | alumni`
- grade
- dominantHand
- homeRegion
- previousTeam
- highSchoolEntryRoute
- primaryPosition
- secondaryPositions
- portraitId / visualIdentityId

通常のscouting対象は`middleSchool / grade=3`。

### Authoritative current physical state

シミュレーションが参照・更新する現在の身体状態を、観測履歴とは別に保持する。

- currentHeight
- currentWeight
- maturationState

これらは**authoritative simulation state**であり、身体成長、remainingHeightGrowthの導出、試合時のweight modifier等の入力に使用する。

`measurements[]`はこの現在状態を測定した**Observed / Historical snapshot**であり、測定誤差を含みうる。

したがって、

- growth calculation
- height growth calculation
- Speed / Acceleration / Contact modifier calculation

へ、最後に測定された身長・体重をTrue Stateとしてfeed backしない。

### Hidden state

- technicalAbilities
- physicalAbilities
- decisionAbilities
- tacticalUnderstanding
  - learningSpeed
  - tacticalAdaptability
  - situationalAwareness
  - instructionCompliance
- potential
- growthCurve
- heightGrowthCeiling
- bodyFrame
- naturalWeightRange
- weightGrowthTendency
- muscleGainTendency
- workEthic
- mental
  - clutch
- injuryResistance
- recoveryTendency
- rolePositionAdaptability

Basketball IQやMentalをシミュレーション用の単一万能数値として持たない。

`remainingHeightGrowth`は独立した固定真値として持たず、authoritativeな`currentHeight`と`heightGrowthCeiling`を基礎にgrowthCurve / maturationState / age等から導出する。

試合時のSpeed / Acceleration / Contactはbase abilityを書き換えず、authoritativeな`currentWeight`とnaturalWeightRange等から導出するeffective modifierを適用する。

### Observed / historical

- measurements[]
- scoutReports[]
- matchAppearances[]
- injuries[]
- events[]
- roleHistory[]
- positionHistory[]
- teamMembershipHistory[]
- graduationDestination
- alumniMilestones[]

### Player-facing summaries

UIでは内部構造を直接公開せず、観察結果から:

- detailed skill estimated ranges
- Basketball IQ summary
- Mental summary
- Injury resistance summary
- Potential star / range

を生成する。

Basketball IQ / Mental summaryは表示用集約であり、True Stateの万能能力値ではない。

## 3. School

- schoolId
- name
- region
- simulationTier: `detailed | lightweight`
- reputation
- facilities
- developmentQuality
- scoutingQuality
- scoutingNetwork
- preferredStyle
- currentRoster
- rosterTargetRange
- rosterSafetyFloor
- alumniNetwork
- developmentReputation
- schoolHistory

### Responsibility split

**scoutingQuality**
- estimated range accuracy
- comment accuracy
- re-observation update efficiency
- Potential estimate quality

**scoutingNetwork**
- accessible regions / tournaments
- scouting destination availability
- candidate information volume
- local-contact opportunities
- missed-prospect reduction

AI校も同じ基本概念を持つ。

## 4. TeamSeason / Season

- year
- schoolId
- roster
- captains
- trainingPlan
- tacticFamiliarity
- schedule
- normalIncomingClassRange
- normalIncomingClassMax
- plannedNormalIncomingCount
- recruitingCap
- projectedRosterAfterGraduation
- scoutingOpportunities[]
- tournamentResults
- seasonSummary

`recruitingCap`は概念的に:

通常最大新入生数の半分を切り捨てた人数と、募集前に確定した通常新入生予定数の半分を切り捨てた人数のうち、小さい方

で決める。

実際の入学人数を後から参照して上限を循環決定しない。

## 5. ProspectCohort

次年度に高校へ入る中学3年生候補の年度単位母集団。

- cohortId
- entryYear
- region
- simulationTier
- prospectPlayerIds[]
- allocationStates

Detailed regionではscouting開始前に十分な候補を生成する。

同一cohortから:

- player-school recruited player
- AI-school recruited player
- general entrant
- spontaneous entrant
- roster safety fill

を割り当てる。

外部地域は`lightweight`なcohortとして簡略化してよい。

一度Player-facing世界へ顕在化した選手のidentityは維持する。

## 6. ScoutReport

- reportId
- targetPlayerId
- scoutId / scoutingContext
- observedAt
- evidence
- estimatedRanges
- estimatedPotentialRange
- estimatedFinalHeightRange
- estimatedHeightGrowthRange
- estimatedBasketballIqRange
- estimatedMentalRange
- estimatedInjuryResistanceRange
- summaryStrength
- summaryConcern
- observationNote
- confidence

`ScoutReport`はTrue Abilityのコピーではない。

### `observationNote`

候補者詳細の「メモ」タブへ時系列で表示するread-only観察ログ。  
プレイヤー手入力のメモではない。

### `summaryStrength / summaryConcern`

候補者カード等で表示する最新の短い要約。

## 6.1 ScoutingOpportunity

- opportunityId
- teamSeasonId
- date
- sourceType
- sourceEntityId?
- opportunityType
- destinationId?
- targetRegion?
- targetPlayerIds[]
- presentedPlayerIds[]
- newlyDiscoveredPlayerIds[]
- reObservedPlayerIds[]
- updatedReportIds[]
- expiresAt?
- expiredAt?
- consumed

sourceType例:

- regular
- alumni
- localCoach
- tournamentDiscovery

Special Leadでは`expiresAt`を持たせる。初期ルールは、日程具体型の試合情報は約1週間、人物紹介・噂は約2週間。期限切れでもtarget player自体はworld / ProspectCohortから削除しない。

1 opportunity = 1 recruitではない。

通常の広域視察結果では概ね3〜6名の`presentedPlayerIds`を返してよいが、
全員が新規候補である必要はない。

## 6.2 RecruitmentState

- playerId
- schoolId
- season
- discoveryState
- discoverySource
- interestState
- observationCount
- lastObservedAt?
- candidateManagementState
  - shortlisted
  - needsReobservation
- recruitingStatus
- recruitmentAttempts[]
- entryRoute?

発見済み候補はCandidate Poolへ自動登録する。`candidateManagementState`はPlayer-facingな整理状態であり、True State / Potential / recruit oddsへ影響しない。

scoutingで直接獲得した人数と、一般入部等の人数を区別できる構造にする。

## 7. Measurement

- measurementId
- playerId
- date
- type
- value
- unit
- measurementQuality / noiseClass

例:

- height
- weight
- 20m sprint
- vertical jump
- agility
- endurance
- shooting test
- dribble test

Measurementに記録される身長・体重は、測定時点のauthoritative current physical stateを観測したsnapshot。

測定値にはmeasurementQuality / noiseClassに応じた誤差が入りうるため、MeasurementをcurrentHeight / currentWeightのauthoritative sourceにはしない。

高校卒業時推定身長はMeasurementそのものではなく、ScoutReport等の推定情報として扱う。

bodyFrame / naturalWeightRange / muscleGainTendency等はHidden State。

### Derived physical modifiers

永続base abilityとは別に、試合時に以下のderived modifierを算出する。

- weightSpeedModifier: 初期範囲 `0.95〜1.03`
- weightAccelerationModifier: 初期範囲 `0.94〜1.03`
- weightContactModifier: 初期範囲 `0.90〜1.10`

主入力は**authoritative currentWeight**とnaturalWeightRangeの乖離。modifier自体はPlayer-facingの真値として表示せず、必要に応じて定性的コメントへ変換する。

最後のMeasurementに保存された観測体重をmodifier計算へ直接使用しない。

## 8. Match / Appearance

### Match

- matchId
- date
- competition
- homeSchoolId
- awaySchoolId
- ruleSet
- result
- matchEvents / log
- randomSeed / replaySeed
- spatialStates / actionStates

### MatchSpatialState

初版のauthoritativeな試合位置モデルは15 × 12 = 180 zonesを基準とする。

- playerId
- currentZoneId
- targetZoneId
- movementIntent
- assignment
- currentActionId?

rendering補間用の一時座標は保持可能だが、Basketball IQ / tactical decisionの正本として扱わない。

### MatchReactionEvent

試合上の原因をPlayer-facingに理解可能にする短いreaction event。

- reactionType
- actorPlayerId
- sourcePlayerId?
- sourceActionId?
- direction?
- severity: `micro | major | critical`
- startedAt
- duration

初期reactionType候補:

- screenHit
- blowBy / wrongStep
- lateRecognition
- helpCommit
- overCommit
- lateRecover

Reactionはpresentationへ渡すeventであり、True Abilityやsimulation outcomeを後から書き換えない。
### PlayerAppearance

- playerId
- minutes
- role
- stats
- fatigueBefore / After
- injuryState
- tacticalAssignments
- meaningfulInvolvement

## 9. Tactic / Familiarity

### TacticDefinition

- tacticId
- category
- parameters
- prerequisites / constraints

### TeamTacticFamiliarity

- teamSeasonId
- tacticId
- familiarity
- lastUsedAt
- trainingExposure

## 10. Injury

- injuryId
- playerId
- bodyPart
- severity
- onsetDate
- causeContext
- recoveryPhase
- estimatedRecovery
- temporaryEffects
- permanentEffects? (rare)
- reinjuryRisk
- restrictions
- history

RecoveryPhaseはstate machineとして扱う。

怪我発生riskは少なくとも:

- fatigue
- cumulative fatigue
- training load
- minutes
- schedule congestion
- injuryResistance
- injuryHistory
- condition
- growthState
- matchContext
- randomness

を考慮する。

## 11. Event / EventChain

### Event

- eventId
- date
- eventType
- subjects[]
- triggerContext
- outcome
- visibility
- historyText

### EventChain

- chainId
- relatedEventIds[]
- state
- startedAt
- resolvedAt

イベントは能力値変更そのものではなく、状態変化・判断・履歴の接点として扱う。

## 12. AlumniCareer

- playerId
- careerState
- currentOrganization
- milestoneHistory[]
- coachingState?
- publicVisibility

詳細な試合単位シミュレーションは不要。

## 13. Archive

最低限:

- PlayerHistory
- SchoolHistory
- TournamentHistory
- SeasonHistory
- AlumniHistory
- ScoutingHistory
- StudentManagerHistory

30年以上のセーブを想定し、履歴はappend-only的に扱いやすい構造を優先する。

## 14. World simulation tiers

### Detailed region

- 32校を基準
- full roster
- detailed annual prospect cohort
- normal scouting / recruiting / development
- daily / schedule-level simulation

### Lightweight external regions

- school identityを保持
- national tournamentに必要な強さ・rosterを簡易更新
- 全候補者を常時詳細生成する必要はない
- Player-facing世界へ顕在化したentityはidentityを維持

## 15. StudentManager

StudentManagerはstaff能力ではなく、高校生として年度サイクルに参加する軽量entity。

- managerId
- name
- grade
- entryYear
- expectedGraduationYear
- active
- reminderHistory[]
- eventHistory[]
- graduationRecord?

原則:

- 高1 / 高2 / 高3を持ち、3年間で卒業。
- 新年度に必要に応じて高1マネージャーを追加。
- MVPでは学校内に概ね1〜3名程度。
- 個体能力でscouting精度、成長率、怪我診断精度等へ大きな恒久補正を与えない。
- 在学中1〜2件程度の軽い固有イベントを許容。
- 身体測定・体重変化・怪我状態・期限付きタスク等をPlayer-facingな文章へ翻訳する。

## 16. Suggested implementation boundary

技術選定前でも以下の分離は維持する。

```text
Simulation / True State
        ↓
Observation & Estimation
        ↓
Player-facing Model
        ↓
UI
```

この境界がFog of Warを守る。

## 17. v0.56の状態補足

ボールの保持者、最後に触れた人物、ライブ・デッド、飛行・こぼれ・確保、出発位置、リング接触を区別する。触れただけで保持を変更しない。FTは投数、何投目か、各投の結果、終了後の保持権を保持し、途中保存から同じ状態で再開できること。

試合には攻撃方向、交互のボール保持権、個人・チームファウル、前後半と延長ごとのタイムアウト残数を持たせる。表示用の飛球進行と、競技の経過時間を混同しない。反応や表示速度は競技結果を変更しない。

ポジションは主適性・副適性と監督の指定・履歴を分ける。推定理由に非公開能力を漏らさない。卒業生と既知の対戦相手の同一性は年度交代後も保つ。
