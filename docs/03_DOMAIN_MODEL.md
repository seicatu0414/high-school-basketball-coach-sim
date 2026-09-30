# Domain Model — synchronized with Requirements v0.54

この文書は実装技術に依存しない概念モデル。DBテーブル設計そのものではない。  
`02_REQUIREMENTS_v0.54_complete.md` と矛盾する場合はRequirementsを優先する。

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

通常のscouting対象は`middleSchool / grade=3`。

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
- remainingPhysicalGrowth
- workEthic
- mental
  - clutch
- injuryResistance
- recoveryTendency
- rolePositionAdaptability

Basketball IQやMentalをシミュレーション用の単一万能数値として持たない。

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

`min(floor(normalIncomingClassMax / 2), floor(plannedNormalIncomingCount / 2))`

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
- consumed

sourceType例:

- regular
- alumni
- localCoach
- tournamentDiscovery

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
- recruitingStatus
- recruitmentAttempts[]
- entryRoute?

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

現在身長は観測事実。

高校卒業時推定身長はMeasurementそのものではなく、ScoutReport等の推定情報として扱う。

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

## 15. Suggested implementation boundary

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