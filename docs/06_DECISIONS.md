# Decisions — synchronized with Requirements v0.55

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

---

## P-001: Playable Prototype用の暫定実装（2026-10-09）

ユーザー指定の試作方針に基づき、全体のプレイループを優先してローカルブラウザ実装・地域8校への縮小・段階式試合・簡易大会・JSON保存を採用する。これらはD-001〜D-045や製品版MVP要求を変更するものではなく、試作品に限定する暫定代替である。

実装済み・簡略化・未実装・暫定数式・技術課題は `../PROTOTYPE_NOTES.md` を参照。技術選定や縮小ルールを製品版の確定判断として扱わない。

## P-002: Prototypeの真のPotential分布（2026-10-09）

ユーザーのプレイ評価に基づき、真のPotentialは星換算2.4を最頻値とするロジスティック分布（尺度0.35、0.5〜5に制限）へ変更。内部尺度は従来どおり星1相当=20で保持する。約90%が星1.37〜3.43、星4以上は約1%となる分布で、初期自校・AI校・新規中学生に同じ生成ルールを適用する。現在能力とは別に抽選し、推定評価には引き続き誤差と幅を残す。真値はUIへ公開しない。

適用は新規生成選手から。既存セーブ内の選手のPotentialや履歴は書き換えない。初期ロスターから体験する場合は新しいゲームを開始する。現在能力がPotential相当を超える選手は能力を減らさず、今後の成長余地を小さくする既存ルールを維持する。

## P-003: Prototypeのポジション分布（2026-10-09、P-004で置換）

プレイ評価で初期部員と候補がPG/SGに偏っていたため、身長の固定境界（Cは185cm以上等）を廃止し、身長帯ごとの重み付き役割抽選に変更。身長分布自体は維持し、地区・中学のチームでは170cm台のPF/Cも生まれる。各帯の役割は重なりを持ち、長身ほどインサイドの比重を増やす。現在能力の役割補正は抽選されたポジションに従う。

全校・中学生に共通適用し、自校だけの補充保証は設けない。少人数ロスターや1回の視察には偏りが残る。既存選手のポジションは維持し、新規生成選手から適用する。設定値はCONFIG.positionBandsに集約する。

## P-004: 現在能力と体格によるポジション判定（2026-10-09）

ユーザー承認済みの基準に従い、身長帯抽選を廃止。先に能力・判断力・体格を生成し、5役の適性を計算して上位2役をメイン/サブに指定する。ポジションから能力を後付け加算する旧処理も廃止し、循環判定を避ける。

PGはハンドリング・パス・スピード・加速とパス/シュート/ドライブ判断、SGは3P・ミドル・速度・フィニッシュとシュート/オフボール/スペーシング、SFはフィニッシュ・3P・対人守備・速度とドライブ/オフボール/クローズアウト、PFはリバウンド・インサイド守備・筋力・フィニッシュとヘルプ/ローテーション/スクリーン守備、Cはリバウンド・インサイド守備・ポスト・筋力とヘルプ/ローテーション/スクリーン守備を評価する。

暫定式は役割別の技能加重平均75%＋判断加重平均25%に身長・体重適性を加算。身長の基準値はPG165/SG173/SF179/PF184/C191cmで、中心との差に連続的な減点を付け、PF/Cほど体格を重視する。179cm/185cm等を出場不可の境界にはしない。リバウンドやインサイド守備が弱いこと自体をPGの加点条件にせず、他役との適性比較として扱う。

Potential・将来身長・人物外見・ロスターの人数配分は判定に使わない。適性スコアは内部計算のみで、UIに真の能力値を公開しない。設定はPOSITION_PROFILES/POSITION_BALANCEに集約。既存選手の役割は維持し、今回の適用は新規生成時。成長に伴う自動変更は行わず、監督の手動指定を維持する。

## P-005: 観戦の情報と読める速度（2026-10-09）

ユーザーの評価に基づき、攻撃方向・攻守・局面・2P/3P成否・シュートファウル/FT各投・疲労/個人ファウル数を明示する。標準表示を遅くし、重要結果で表示時間を延長。表示時間はシミュレーションの時計・乱数・得点計算を変更しない。FTの各投の成否は既存の乱数結果を記録して提示する。体力目安は100−疲労と明記し、隠しスタミナ能力と区別する。
