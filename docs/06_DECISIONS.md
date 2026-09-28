# Decisions

このファイルは「何を決めたか」よりも「なぜそうしたか」を保存する。

## D-001: Exact Potential is hidden

**Decision**: 正確なPotentialを表示しない。  
**Reason**: Potential 95のように未来が確定すると、スカウト・育成・期待・失望の余地が消えるため。  
**Player-facing**: `★★★〜★★★★★`、文章評価など。

## D-002: Measurable facts can be numeric

**Decision**: すべての数字を隠すわけではない。  
**Reason**: 身長や20m走まで曖昧にすると、不完全情報ではなく単なる不親切になるため。  
**Rule**: 測定結果は見せる。真の能力・未来は隠す。

## D-003: Basketball IQ is decomposed

**Decision**: IQを単一能力にしない。  
**Reason**: 良いパサー、良いヘルプ守備、戦術理解の速さは別能力であり、1数値だと選手個性が消える。

## D-004: Decision attributes affect action selection

**Decision**: 判断系能力は主に「何をするか」に影響する。  
**Reason**: 判断力を成功率ボーナスへ変換するとtechnical skillとの違いが消える。

## D-005: Coach mode only

**Decision**: 試合で選手を直接操作しない。  
**Reason**: プレイヤースキルで弱い選手を救えてしまうとスカウト・育成・戦術の価値が崩れる。

## D-006: No simple tactic rock-paper-scissors

**Decision**: 戦術AがBに必ず強い、という固定相性へ寄せない。  
**Reason**: バスケットボールでは人材、サイズ、速度、理解、ラインナップとの相性が大きい。

## D-007: Tactic familiarity matters

**Decision**: 戦術には習熟度を持たせる。  
**Reason**: 試合中に最適解へ自由に切り替えるだけのゲームを防ぐ。

## D-008: Events create history, not random buffs

**Decision**: イベントをランダム能力上昇装置にしない。  
**Reason**: 目的は選手を覚える理由を作ることだから。

## D-009: Growth events observe growth

**Decision**: 「成長スパートイベント」が身長を直接増やすのではなく、内部の身体成長を観測する。  
**Reason**: イベントとシミュレーション状態の因果を逆転させないため。

## D-010: Injury is a staged state machine

**Decision**: 怪我は `N日出場不可` のみで扱わない。  
**Reason**: 「出られるが万全ではない」「無理をするか」という監督判断を作るため。

## D-011: Temporary injury effects usually do not rewrite base ability

**Decision**: 通常の怪我は一時的なeffective modifierとして扱う。  
**Reason**: 軽傷のたびにhidden base abilityが永久劣化すると状態と才能が混ざるため。

## D-012: Alumni simulation stays shallow

**Decision**: 卒業後の詳細試合シミュレーションをしない。  
**Reason**: 主役は高校3年間。卒業後は記憶を再点火する役割に絞る。

## D-013: History is first-class data

**Decision**: 選手履歴・測定・怪我・役割変更・大会結果を保存する。  
**Reason**: North Starである「昔の架空選手を語る」を成立させるため。

## D-014: 2D before 3D

**Decision**: MVPの試合表現は2Dを第一候補にする。  
**Reason**: グラフィックよりシミュレーション品質・情報設計・長期プレイを優先するため。

## D-015: Rules are configurable

**Decision**: JBA/FIBA系を基準にしつつRuleSetを抽象化する。  
**Reason**: ルール差分をゲームロジックへ直書きすると拡張しづらいため。


## D-016: Weak teams are shallow, not non-functional

**Decision**: 弱小校でも原則12名程度以上のロスターを持ち、通常状態では健康〜ほぼ健康な選手8名以上を重要な安全基準とする。  
**Reason**: 人数不足と怪我の組み合わせで再建開始前に試合運営が破綻し、初期離脱を招くことを避けるため。弱さは主に能力・経験・選手層の薄さで表現する。

## D-017: Only part of the incoming class is player-recruited

**Decision**: scouting / recruitingによる獲得上限は、`floor(通常最大新入生数 / 2)` と `floor(実際の新入生総数 / 2)` の小さい方とする。  
**Reason**: 不作年でも新入生全員を最適化して選ぶ状態を避け、一般入部の無名選手が後に主力へ成長する余地を構造的に残すため。

## D-018: Scouting has a guaranteed cadence but uncertain value

**Decision**: 定期スカウト機会を月2回・年間24回原則保証し、OB等による追加機会0〜6回程度を加えて通常年24〜30回前後を初期目標とする。  
**Reason**: scoutingを主要ループとして十分触らせつつ、毎週の作業にはしないため。1回の機会は新規候補発見にも既存候補の再観察にも使え、獲得人数とは分離する。

## D-019: Long-term strength improves gradually with mean reversion

**Decision**: 長期プレイでは学校の平均的な運営効率・情報量は緩やかに向上してよいが、reputationは中堅相当へ平均回帰する性質を持たせる。  
**Reason**: 強豪化の達成感を残しつつ、永久的な正のフィードバックで毎年自動的に強くなる状態を防ぎ、黄金期・低迷・再建の波を自然発生させるため。

## D-020: Alumni create opportunities, not certainty

**Decision**: OB networkは候補発見、scouting情報、練習訪問、指導者候補などの機会を増やす方向へ作用させる。  
**Reason**: 長期プレイの蓄積を実感させながら、Potentialの不透明性や世代の当たり外れを維持するため。OB人数に比例した無限の恒久強化は行わない。


## D-021: Roster safety fill is non-recruited

**Decision**: 卒業と通常新入生確定後にロスターが学校状態ごとの安全下限を下回る場合、一般入部・自主入部による安全補充を行う。必要なら通常最大新入生数を一時的に超えてよいが、scouting獲得枠は増やさない。  
**Reason**: 不作年が重なって人数不足そのものがゲーム継続を阻害することを防ぎつつ、弱小校の弱さを選手層の薄さとして残すため。

## D-022: Alumni MVP role is event-level, staff role is post-MVP

**Decision**: MVPではOBのscouting tip・候補紹介・練習訪問等を軽量イベントとして扱い、恒常的なOB scout / coachの雇用・配置・育成はPost-MVPとする。  
**Reason**: 長期プレイの世代接続をMVPでも体験できるようにしつつ、staff managementの肥大化を避けるため。
