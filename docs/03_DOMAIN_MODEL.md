# Domain Model

この文書は実装技術に依存しない概念モデル。DBテーブル設計そのものではない。

## 1. Visibility boundary

ドメインデータは必ず以下を区別する。

1. **True / Hidden State** — シミュレーション内部のみ
2. **Observed State** — 測定・試合・スカウトで得られた証拠
3. **Presented State** — UIへ出すレンジ・コメント・数値

`trueAbility` をそのままUI DTOへ流す設計は禁止。

## 2. Player

### Identity

- playerId
- name
- age / grade
- dominantHand
- homeRegion
- previousTeam
- highSchoolEntryRoute
- primaryPosition
- secondaryPositions

### Hidden state

- technicalAbilities
- physicalAbilities
- decisionAbilities
- tacticalUnderstanding
- potential
- growthCurve
- remainingPhysicalGrowth
- workEthic
- clutchTendency
- injuryResistance
- recoveryTendency
- adaptability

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

## 3. School

- schoolId
- name
- region
- reputation
- facilities
- developmentQuality
- scoutingQuality
- preferredStyle
- currentRoster
- rosterTargetRange
- rosterSafetyFloor
- scoutingNetwork
- alumniNetwork
- developmentReputation
- schoolHistory

AI校も同じ概念を持つ。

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
- recruitingCap
- projectedRosterAfterGraduation
- scoutingOpportunities[]
- tournamentResults
- seasonSummary

## 5. ScoutReport

- reportId
- targetPlayerId
- scoutId / scoutingContext
- observedAt
- evidence
- estimatedRanges
- estimatedPotentialRange
- qualitativeComments
- confidence

ScoutReportはTrue Abilityのコピーではない。

## 5.1 ScoutingOpportunity

- opportunityId
- teamSeasonId
- date
- sourceType
- sourceEntityId?
- opportunityType
- targetRegion?
- targetPlayerIds[]
- outcome / discoveredPlayerIds[]
- consumed

sourceType例:

- regular
- alumni
- localCoach
- tournamentDiscovery

1 opportunity = 1 recruitではない。新規探索にも既存選手の再観察にも使用できる。

## 5.2 RecruitmentState

- playerId
- schoolId
- season
- discoveryState
- interestState
- observationCount
- recruitingStatus
- entryRoute?

scoutingで直接獲得した人数と、一般入部等の人数を区別できる構造にする。

## 6. Measurement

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

## 7. Match / Appearance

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

## 8. Tactic / Familiarity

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

## 9. Injury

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

## 10. Event / EventChain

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

## 11. AlumniCareer

- playerId
- careerState
- currentOrganization
- milestoneHistory[]
- coachingState?
- publicVisibility

詳細な試合単位シミュレーションは不要。

## 12. Archive

最低限:

- PlayerHistory
- SchoolHistory
- TournamentHistory
- SeasonHistory
- AlumniHistory

30年以上のセーブを想定し、履歴はappend-only的に扱いやすい構造を優先する。

## 13. Suggested implementation boundary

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
