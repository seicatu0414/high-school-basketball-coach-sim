# Decisions — synchronized with Requirements v0.56

このファイルは「何を決めたか」よりも「なぜそうしたか」を保存する。  
`02_REQUIREMENTS.md` と矛盾する場合はRequirementsを優先する。

## D-001: Exact Potential is hidden

**Decision**: 正確なPotentialを表示しない。  
**Reason**: Potential 95のように未来が確定すると、スカウト・育成・期待・失望の余地が消えるため。  
**Player-facing**: 星レンジ、文章評価など。

## D-002: Measurable facts can be numeric

**Decision**: すべての数字を隠すわけではない。  
**Reason**: 身長や20m走まで曖昧にすると、不完全情報ではなく単なる不親切になるため。  
**Rule**: 測定結果は見せる。真の能力・未来は隠す。

## D-003: Basketball IQ is decomposed

**Decision**: IQを単一能力にしない。  
**Reason**: 良いパサー、良いヘルプ守備、戦術理解の速さは別能力であり、1数値だと選手個性が消える。  
**Player-facing**: 詳細スカウトUIでは観察結果を`バスケットIQ`という1つの推定summaryに集約してよい。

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

**Decision**: 選手履歴・測定・怪我・役割変更・大会結果・scouting履歴を保存する。  
**Reason**: North Starである「昔の架空選手を語る」を成立させるため。

## D-014: 2D before 3D

**Decision**: MVPの試合表現は2Dを第一候補にする。  
**Reason**: グラフィックよりシミュレーション品質・情報設計・長期プレイを優先するため。

## D-015: Rules are configurable

**Decision**: JBA/FIBA系を基準にしつつRuleSetを抽象化する。  
**Reason**: ルール差分をゲームロジックへ直書きすると拡張しづらいため。

## D-016: Weak teams are shallow, not non-functional

**Decision**: 弱小校でも原則12名程度以上のロスターを持ち、通常状態では健康〜ほぼ健康な選手8名以上を重要な安全基準とする。  
**Reason**: 人数不足と怪我の組み合わせで再建開始前に試合運営が破綻することを避けるため。弱さは主に能力・経験・選手層の薄さで表現する。

## D-017: Only part of the incoming class is player-recruited

**Decision**: scouting / recruitingによる獲得上限は、`floor(通常最大新入生数 / 2)` と `floor(通常新入生予定数 / 2)` の小さい方とする。  
**Reason**: 勧誘前に上限を確定可能にしつつ、新入生全員をプレイヤーが最適化して選ぶ状態を避け、一般入部の無名選手が後に主力へ成長する余地を構造的に残すため。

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

## D-023: Ability grades are absolute across ages

**Decision**: `G〜A+`は中3〜高3で共通の絶対能力尺度とする。  
**Reason**: 年齢相対評価にすると、選手の3年間の成長が同じgrade内へ埋没してしまうため。  
**Rule**: `G-`は使用しない。

## D-024: Middle-school players must have large growth headroom

**Decision**: 中3候補の現在能力はG〜D帯を中心とし、C以上は明確な強み、C+前後は大当たり時の高水準とする。  
**Reason**: 「完成した中学生を集めるゲーム」ではなく、高校3年間で成長を実感するゲームにするため。

## D-025: Current ability and Potential are only partially correlated

**Decision**: 現在能力の高さをPotentialのほぼ確定proxyにしない。  
**Reason**: 早熟型・晩成型・Steal・Bustを成立させ、scouting判断に不確実性を残すため。

## D-026: Scouting quality and scouting network are separate

**Decision**: Qualityは評価精度、Networkはアクセスと情報量を担当する。  
**Reason**: 「広く見つけられること」と「正しく評価できること」は別能力だから。

## D-027: Prospect cohort exists before discovery

**Decision**: Detailed regionの中3候補はscouting開始前にannual hidden cohortとして生成する。  
**Reason**: 発見した瞬間に都合よく選手を生成するのではなく、見送った選手・未発見選手・AI校進学者・一般入部を同じ世界の選手として扱うため。

## D-028: Scouting result cards are not all new discoveries

**Decision**: 広域視察の3〜6枚の結果には、新規候補・既知候補・評価更新候補を混在させる。  
**Reason**: 年24回の視察だけで新規候補が機械的に大量増加するのを防ぎ、再観察を自然にループへ組み込むため。

## D-029: Mental is structured internally and summarized externally

**Decision**: Mentalは内部構造として持ち、v0.54時点では主に`clutch`を持つ。UIでは`メンタル`という集約推定値を表示する。  
**Reason**: UIを過密化せず、将来Mental配下の内部属性を追加できる拡張性を残すため。

## D-030: Injury resistance is hidden but scout-estimable

**Decision**: 怪我耐性は内部真値を持つが、Player-facingでは`不明`または推定レンジとしてのみ表示する。  
**Reason**: 1回の観察で正確に分かる性質ではなく、怪我も耐性だけで決まるものではないため。

## D-031: Detailed home region and lightweight external regions

**Decision**: プレイヤー地域の32校はdetailed simulation、全国大会に必要な外部地域はlightweight simulationとする。  
**Reason**: 全国大会の世界感を維持しながら、全国全校を30年以上詳細シミュレーションするコストを避けるため。

## D-032: Scout memo is an automatic observation log

**Decision**: Candidate detailの`メモ`はユーザー入力ではなく、視察ごとに自動生成されるread-only observation logとする。  
**Reason**: 「いつ・どこで・何を見て評価が変わったか」という選手との履歴を残し、North Starへ接続するため。

## D-033: Discovered prospects enter the Candidate Pool automatically

**Decision**: 一度発見した候補はUnified Candidate Poolへ自動登録し、「候補リストに追加」という手動登録フローを置かない。  
**Reason**: 発見済み候補の存在管理と、プレイヤーが注目する候補の整理を混同しないため。  
**Player-facing**: `重点候補` / `要再観察`を整理用stateとして持つ。これらはTrue Stateや獲得率へ補正を与えない。

## D-034: Scouting comparison must preserve Fog of War

**Decision**: 候補比較は最大3名とし、filter / sort / comparisonはPlayer-facingに得られた情報だけを使う。  
**Reason**: 意思決定を支援しつつ、UIが裏でHidden PotentialやTrue Abilityを正解として漏らすことを防ぐため。  
**Rule**: 比較専用のSynthetic Overall Scoreを新設しない。

## D-035: Special Leads are expiring tasks

**Decision**: Special Leadには原則として有効期限を持たせる。日程具体型の試合情報は約1週間、人物紹介・噂は約2週間を初期値とする。  
**Reason**: scoutingへ「情報を得る -> 優先順位を決める -> 期限内に処理する」というタスク管理の快感を加えるため。  
**Rule**: 期限切れで消えるのは観察機会だけ。対象prospectはworld / hidden cohortに残る。

## D-036: Physical growth uses an individual body model

**Decision**: 身長はHiddenの`heightGrowthCeiling`とgrowth curve / maturationで管理し、体重は単一のweight ceilingではなく`bodyFrame / naturalWeightRange / weightGrowthTendency / muscleGainTendency`で管理する。  
**Reason**: 「背が伸びる」「細身のまま」「身体が厚くなる」等の異なる身体成長を自然に成立させるため。  
**Rule**: `remainingHeightGrowth`は独立固定真値ではなく導出値。

## D-037: Weight modifies effective movement and contact, not base ability

**Decision**: current weightはbase Speed / Acceleration / physical strengthを書き換えず、試合時のeffective modifierとして作用させる。初期レンジはSpeed `0.95〜1.03`、Acceleration `0.94〜1.03`、Contact `0.90〜1.10`。  
**Reason**: 増量に「接触には強くなるが動きが重くなる」というtrade-offを作りつつ、筋力そのものと体重を混同しないため。  
**Rule**: 主にnaturalWeightRangeからの乖離で係数を決め、軽量化によるSpeed bonusは小さく抑える。shooting / passing / decision abilityへ体重を直接補正しない。

## D-038: Candidate portraits are stable visual identity

**Decision**: 選手はscouting候補時代から高校在籍、卒業後の履歴まで継続識別可能なportrait / visual identityを持つ。  
**Reason**: 架空選手を名前だけでなく視覚的にも記憶し、North Starである「数年後にその選手の物語を語れる」体験を補強するため。  
**Rule**: portraitからHidden Potential等の真値を確定推測できる設計にしない。

## D-039: Student Manager is a reminder role with a student lifecycle

**Decision**: Student Managerは強力なstaff systemではなく、身体変化・怪我・期限付きtask等を知らせる軽量なreminder / narratorとする。同時に高校生entityとして高1〜高3を持ち、原則3年間で卒業し、新年度に次世代が入る。  
**Reason**: UI案内役を世界から切り離された永続人格にせず、高校という世代交代の時間感覚へ組み込むため。  
**Rule**: MVPでは概ね1〜3名、能力値による大きなsimulation bonusは持たせない。在学中1〜2件程度の軽い固有イベントは許容する。

## D-040: Match positioning uses a 180-zone full court

**Decision**: 初版の詳細試合simulationはfull courtを15 × 12 = 180 zonesへ分割するzone-based authoritative position modelを採用する。  
**Reason**: 30 / 60 / 120 zonesではPnR、Help、rotation、spacing、transitionの位置差が粗すぎた。一方、continuous 2Dのみを判断状態とする方式より、Basketball IQの「どの位置を選ぶか」を明示的に扱いやすい。  
**Rule**: renderingはzone間を滑らかに補間してよいが、補間座標をdecisionの正本にしない。

## D-041: Basketball IQ primarily affects action, zone and timing

**Decision**: Basketball IQ / decision attributesは主にAction選択、target zone選択、recognition / reaction timingへ作用させる。  
**Reason**: IQを万能成功率bonusにするとTechnical Skillとの役割差が消えるため。zone decisionへ反映することで「正しい場所へ行く」「一歩遅れる」「寄りすぎる」等を試合上の行動として表現できる。  
**Rule**: Speed / Accelerationは到達能力、Technical Skillはexecutionを主に担当する。

## D-042: Ten-player coordinated movement is required

**Decision**: 主要Actionでball handlerだけを移動させず、offense / defenseの10人がrole / assignmentに応じてtarget zoneを更新する。  
**Reason**: spacing、screen、Help、rotation、transition defenseは周囲の連動がなければバスケットボールとして読めないため。

## D-043: Important match causes are shown through pawn reactions

**Decision**: Screen Hit、Wrong Step、Late Help、Help Commit、Over-commit、Late Recover等の重要な原因を、markerの短いreaction animationとして可視化する。  
**Reason**: text logや小さな `!` だけでは「なぜ守備が崩れたか」「screenが掛かったか」が伝わりにくいため。  
**Rule**: Reactionはsimulation resultのpresentationであり、reaction animation自体がTrue Stateや結果を変更しない。すべてのreactionを派手なbadge表示にはしない。

## D-044: PnR must be visually readable as a sequence

**Decision**: Pick & Rollはscreen approach -> screen set -> hit / avoid -> use screen -> roll / pop -> Help / tag -> finish / kick-out -> Recover / rotateの因果をPlayer-facingに追えることを要求する。  
**Reason**: 内部でPnR判定が成立していても、markerが近くを通っただけに見える表示では監督ゲームとして試合を読む楽しさにつながらないため。

## D-045: Match flow continues through transition

**Decision**: half-court possessionのshotで表示を打ち切らず、rebound -> outlet -> fast break -> sprint-back -> transition defenseまで連続したmatch flowを表現可能にする。  
**Reason**: バスケットボールの攻守切替と、transition recognition / defensive IQを試合上の判断として成立させるため。

## D-046: Steam発売を目標に技術を再選定する

**決定**：Steamでの製品発売を最終目標とする。具体的な技術スタックは現時点の仕様に書かない。既存コードの転載・引用・疑似コードの追加をせず、挙動と合否を日本語で記録する。
**理由**：試作品の技術を製品へ固定せず、別の開発エージェントでも意図を読み取れるようにするため。

## D-047: 真の潜在能力の中心を2.4付近にする

**決定**：星換算2.4付近を最頻とする。開始時の学校の説明と戦力・推定の見え方を照合する。現在能力との部分的独立と不完全情報を維持する。
**理由**：地区の挑戦者なのに高潜在能力ばかりに見える問題を、表示のごまかしで解消しないため。

## D-048: ポジションは体格・技術・判断から評価する

**決定**：身長の目安を維持しつつ複数の材料で主副適性を判断する。弱さそのものへの加点や人数均等化を行わない。
**理由**：170cm台を機械的にPG・SGへ集中させず、競技上の役割と個性を表すため。詳細は要求仕様11.2節。

## D-049: ボールの連続表示は観戦の必須要件

**決定**：方向・疲労・結果を明示し、標準速度を追いやすくする。パス、飛球、接触、成功・失敗、回収をつなぎ、結果表示の先出しを防ぐ。
**理由**：選手が駒でも、何が起きたか分からなければ監督として判断できないため。

## D-050: 競技規則と傾向と調整値を分ける

**決定**：公式規則と統計定義は出典・適用範囲を記録する。NBA研究の比率を高校へ直輸入しない。リバウンドは予測・到達・位置取り、スティールは経路・接触・保持まで扱う。
**理由**：現行の簡易抽選や未実装を競技上の正しい仕様と誤認しないため。

## D-051: 保存不能は失敗、配布説明は実物と一致

**決定**：保存先が利用できない場合に成功扱いしない。バックアップを案内し、未保存の進行を黙って破棄しない。配布する体験用データは実在と読込を確認する。
**理由**：手動保存、タイトル移動、終了、配布手順の誤認による進行喪失を防ぐため。

## v0.56：現在の試作品との照合

確認日：2026年10月11日。v0.55仕様を基点に、試作品の公開済み変更と作業中の差分を確認した。以下はコードの転載ではなく挙動の記録。**現状の値や不具合は製品仕様ではない。** 本仕様ブランチは文書だけを変更し、試作品の修正・配布は行わない。

### 1. 状態の区別

公開済み試作品では、保存先不在の失敗扱い、延長の方向、体験用データ生成、潜在能力分布、能力を用いる役割判定、観戦の方向・結果・疲労表示が追加されている。

作業中の未公開差分には、ボールの飛行・影・回転・軌跡、リング接触・ネット・回収時の跳躍、結果表示の遅延、FTの各投処理と時計停止、最終FT失敗の回収、確保者からの攻守移行、3P円弧・コーナー判定、延長のチームファウル継続が含まれる。**作業中の挙動が手元の配布済み体験版にも入ったとは扱わない。**

### 2. ゲーム全体

| 項目 | 確認した試作品の挙動 | 製品との差・注意 |
|---|---|---|
| 開始 | 2026年4月1日、地区の挑戦者、3学年各5名 | 学校評判に応じた初期能力分布の作り分けが不足 |
| 世界 | 地区8校と外部6校、計14校 | 32校の詳細地域へ未到達 |
| 候補 | 毎年108名の中学3年生 | 不足時に追加生成する救済があり、事前母集団だけで賄う要件との差がある |
| 日付 | 1日・7日・30日・次年度、公式戦や卒業・入学で停止、委任可 | 委任範囲と停止理由の説明を継続検証 |
| 日常 | 全校の成長、疲労、回復、調子 | 試験・遠征・授業の予定はなし |
| 年度 | 3月25日卒業、4月1日進級・入学 | 固定日程の架空モデル。大会後の引退の詳細なし |
| 新入生 | 卒業予定人数に小さな変動を加え4〜6名、通常最大6、部員下限12 | 健康な8名を常時保証するものではない |
| 勧誘枠 | 通常最大数の半分と予定数の半分を切捨て、小さい方 | 一般入部・安全補充と区別 |
| 夏大会 | 地区8校、6月1・8・15日。県4校、7月5・12日。全国招待4校、8月5・12日 | 実在の高校大会方式ではない |
| 秋大会 | 地区8校、11月1・8・15日 | 上位大会、新人戦、敗者復活なし |
| 練習試合 | 最低7日間隔、公式戦を優先 | 遠征・費用・会場の運営なし |
| 学校評判 | 自校勝利で1.3増、敗戦で0.5減、大会優勝で5増、年ごとに35へ3%接近 | AI校との報酬の対称性が不足。現実統計ではない |
| 学校の発展 | 2年度目から情報網が広がり、観察精度が年0.15ずつ上限3まで増す | 実績・投資による発展の詳細なし |
| 履歴 | 自校の試合・成長・怪我・卒業記録、年度大会成績 | AI試合の詳細成績、既知の相手卒業生の長期保持が不足 |
| 卒業後 | 進路文と高校時代の記録 | 進路は簡易抽選。能力・本人希望との因果、卒業後の更新なし |
| マネージャー | 通常1名、学年・卒業・補充・通知 | 1〜3名の運営、固有イベント未実装 |

### 3. 生成・評価・スカウト

| 項目 | 確認した試作品の挙動 | 製品との差・注意 |
|---|---|---|
| 身長 | 中3の4帯の比率は要求仕様に対応。初期高校生には学年分の身長増加 | 実測の高校分布で較正していない |
| 潜在能力 | 星換算最頻2.4、広がり0.35、0.5〜5の範囲 | 新規生成に適用。既存選手を再生成しない。上位割合は調整仮説 |
| 技能 | 15能力に学年差と一つの得意分野 | 能力同士の現実的な相関・人物類型は弱い |
| 役割 | 技能、役割別判断、身長、体重から主副を選ぶ | Potential不使用。成長後の自動再判定・転向習熟なし |
| 個性 | 成長速度0.55〜1.65、早熟・標準・晩成、分野適性0.6〜1.4、取り組み0.6〜1.2 | 全属性が試合・育成で十分に使われているわけではない |
| 身体 | 身長上限、自然体重帯、骨格・体重・筋量傾向 | 明確な急伸期・不器用期間、入学前の成長なし |
| 推定 | 観察回数と精度で能力の幅を縮め、誤差を残す | 証拠からの詳細な推論ではない |
| Potential表示 | 整数星と幅で推定 | 半星、観察精度に応じた幅の改善が不足 |
| 短評 | 強み・懸念・観察文を生成 | 真の最大能力を強みとして選ぶ処理があり、未知情報の漏れを改善すべき |
| 測定 | 身長体重、走力・跳躍、20本の3P・FTの試験値 | 身長体重は誤差なし。他の測定は簡易な推定生成 |
| 視察 | 月初2回へ更新、持越しなし。地域4名、地区5名、県6名 | 候補母集団の部分集合から提示。県候補の選別に内部能力を使う近似 |
| 追加情報 | 月ごとの抽選で年最大6件、期限7日または14日 | 情報の種類と期限の対応が未実装 |
| 視察の文脈 | 通常2試合、個人観察等1試合と表示 | 実際の候補試合を再現して得た証拠ではなく、事実と誤解させる表示を改善すべき |
| 整理・比較 | 自動候補一覧、注目・再観察印、最大3名比較、公開情報での整列 | 注目印は能力や勧誘率に影響しない |
| 勧誘 | 7日間隔、最大3回、最低2回後に承諾可能、関心と評判等が影響 | 内諾は入学保証。推薦等の詳細なし |
| AIの入学割当 | 自校の内諾を確保してから、AI校へ順次割当 | 日々の対等な募集競争ではなく、内部能力による優先もある |
| 顔 | 安定した人物差、能力とは独立 | 正式な128画素素材群と外見の多様性の美術検証は未完了 |

### 4. 育成・健康

重点練習は対象分野の成長を強め、出場経験は実際の時間・関与へ反映される。基本成長量、成長時期、取り組み、適性、疲労、健康、調子を組み合わせる。重点の倍率3.6、総合1.2、重点外0.42は試作品の調整値。戦術練習以外で判断力はほぼ伸びず、役割適応や戦術属性の利用は不十分。

疲労は0〜100。休養で一日10低下、高負荷で1.5増、軽負荷で4低下、通常で1.5低下する簡易モデル。調子は日ごとの8%の機会で隣接段階へ変化し、疲労の影響を受ける。身体と調子の補正範囲は既存仕様に対応するが、いずれも実測からの較正ではない。

怪我は足首・膝・手首、軽傷85%で7〜14日、中等度15%で21〜42日を初期期間とし、個人の回復傾向で進行する。治療・リハビリ・制限付き復帰・通常復帰を分ける。制限付き出場は許可制で、実効能力は簡易に83%となる。部位別制限、重傷、恒久影響、負傷中の再発、診断精度、試合感覚の詳細は不足。

### 5. 試合・観戦

| 項目 | 確認した試作品の挙動 | 製品との差・注意 |
|---|---|---|
| 空間・時間 | 15×12区画、通常3秒単位で進行 | 足位置、連続接触、混雑回避、正確なブザー処置が不足 |
| 自律行動 | 10人が目標へ移動、攻撃の段階と守備配置を更新 | 全員が常に詳細判断するわけではない |
| PnR | 接近、セット、使用、ロール・ポップ、ヘルプ、展開 | スクリーン成立の距離判定が粗く、合法接触・高度な対応は未実装 |
| 守備 | マンツーマン、2-3、3-2、判断遅れ等 | 静的な配置・近傍判定が多く、連続した受渡しが不足 |
| シュート | 技術、距離、妨害、疲労、体格、重要局面等を簡易反映 | 成功率の上下限12〜82%等は仮定。高校統計で未較正 |
| 3P | 未公開差分で円弧6.75mとコーナーを判定 | 区画代表点の近似で、実際の足・踏切は未実装 |
| 喪失 | 近い守備者への簡易判定 | 全喪失をスティールとする問題。パス経路、違反の内訳なし |
| FT | 未公開差分で1投ずつ、時計停止、最終失敗後に回収 | 正式な整列、侵入違反、特殊罰則の継続が未実装 |
| リバウンド | 未公開差分で着地点から2.5m内の候補。いなければ近づく | 確保者を着地区画へ移す。予測・到達時刻・ボックスアウトの解決なし |
| こぼれ球 | リング付近の限定した区画へ抽選 | シュート位置や反発に応じた分布ではない。全員が同じ未来地点へ向かう |
| 攻守交代 | 未公開差分で回収者・奪取者を保持 | 得点後の正式スローインは簡略。全員の自然な戻りは不足 |
| 時計 | 4×10分、延長5分、通常24秒、攻撃リバウンド14秒 | リング非接触を区別せず14秒。8秒・3秒・各5秒等は不足 |
| ファウル | シュート時の簡易ファウル、個人5回 | 非シュート罰則、チームボーナス、特殊ファウル等は不足 |
| 延長 | 後半方向を継続。未公開差分で第4Qのチームファウルを継続 | その他の競技手続は未完成 |
| 交代・タイムアウト | 攻撃の区切り等で交代、タイムアウト通算5回 | 公式の合法な機会、前後半配分、延長枠に未対応 |
| 人数不足 | 出場可能5名未満を20対0基準の棄権扱い | 試合中4人でも継続できる規則と異なる。製品へ継承不可 |
| 観戦速度 | 4段階、標準の通常場面は表示上約1.5秒、重要場面は長く取る | 競技の3秒進行とは別。読めるかの試遊確認が必要 |
| ボール | 未公開差分で飛行、回転、影、軌跡、接触、ドリブル | 反発の物理、途中カット、完全な到達整合は未完成 |
| 一時停止 | 次の行動を止め、開始済み演出は完了させる | 完全停止・一コマ送り等の操作は未確定 |
| 記録 | 自校試合の個人成績、直近ログ | 全イベントの長期保存・リプレー、AI全試合詳細は未実装 |

### 6. 保存・配布・検証の限界

保存先不在を失敗にする修正、バックアップ案内、タイトル移動時の保護を確認した。保存形式の検証や破損検知はあるが、複数スロット・幅広い旧版移行は未完成。長期保存では容量と履歴閲覧の性能に課題がある。

体験用データは配布作成時に生成する処理へ変更されている。説明と配布物の一致は毎回確認すべきであり、処理が存在することだけを配布成功の証明にしない。

既存の自動検証には固定初期条件、世代交代、育成選択、保存、情報境界、試合結果の整合等がある。今回の仕様同期はコード変更ではなく、既存のテスト成功を製品の競技再現・全画面品質の合格とは扱わない。特にリバウンドの位置、パスの奪取、正規の時計と交代、約4年間で選手を覚えられる体験は改善・試遊が必要。

### 7. 変更の追跡先

| 利用者の要望・指摘 | 要求 | 詳細・検証 |
|---|---|---|
| 潜在能力2.4付近 | 要求11.1、D-047 | 本照合表の生成・評価 |
| 身長以外の役割判断 | 要求11.2、D-048 | 身長と技術・判断の主副適性 |
| 攻撃方向・遅い速度・疲労・結果 | 要求11.3、D-049 | 試合15.2〜15.3 |
| ボールとリバウンドの臨場感 | 要求11.3〜11.4 | 競技の傾向3・8・10節 |
| スポーツの理解 | D-050 | 競技規則、競技の傾向、出典と調査限界 |
| 保存・延長・配布のレビュー | 要求11.4〜11.5、D-051 | 非機能要件、試合の検証例 |
| Steam目標、技術再選定、コード引用禁止 | D-046 | 製品、要求1章、作業規約 |
| 既存の正本で差分管理 | 目次、作業規約 | 既存章・決定番号を維持。補足資料2点のみ追加 |
