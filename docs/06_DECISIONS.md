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
