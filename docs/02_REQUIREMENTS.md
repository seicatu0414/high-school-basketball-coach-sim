# Requirements v0.56

> **Authority:** 本ファイルを要求仕様の正本とする。設計・実装・UI案が本書と矛盾する場合は本書を優先する。  
> **North Star:** 「生成された架空選手について、プレイヤー自身が数年後に物語を語りたくなること」。

---

## 1. ゲーム概要

高校バスケットボール部の監督として、中学生のスカウト、新入生の勧誘、育成、チーム編成、戦術、試合、大会、卒業、世代交代を長期的に繰り返す監督シミュレーションとする。

主役は**高校3年間**であり、大学・プロは卒業後の余韻と学校史を作るための軽量要素に留める。

最終目標はSteamでの製品発売とする。技術は再選定し、本仕様に具体的な技術スタックを記載しない。マウス操作と横長画面を活かした情報管理UIを基本とする。

---

## 2. コア設計原則

### 2.1 Fog of Warは必須

プレイヤーは選手の真の能力値と未来を完全には知れない。

- 真のtechnical / physical abilityは非表示。
- 正確なPotentialは非表示。
- スカウト評価はレンジ、星、文章コメントで表現する。
- 能力評価のletter gradeは**最低G〜最高A+**を基本レンジとする。
- 正式な順序は以下とする。

`G < G+ < F- < F < F+ < E- < E < E+ < D- < D < D+ < C- < C < C+ < B- < B < B+ < A- < A < A+`

- `G-`は使用しない。
- このletter gradeは**中学生・高校1年・高校2年・高校3年で共通の絶対尺度**とする。
- 年齢ごとに同じ`C`の意味が変わる相対評価にはしない。
- 細かなgrade刻みは、真値を精密に公開するためではなく、観察を重ねた際に推定レンジを滑らかに狭めるために使用する。
- スカウト評価は誤ることがある。
- 優秀なスカウトはレンジを狭めるが、真実を保証しない。
- Bust、Steal、Late Bloomerが自然に存在する。

### 2.2 観測可能な事実は数値表示してよい

現実に測定・観測できる情報まで曖昧にしない。

数値表示してよい例:

- 現在身長 / 体重
- 20m sprint
- 垂直跳び
- agility / endurance
- FT / 3P / dribble test
- 試合スタッツ
- 出場時間
- 怪我履歴

スカウト段階の「高校卒業時推定身長」「高校3年間の推定身長伸び幅」は測定事実ではなく**推定情報**として扱う。

原則:

> 測定結果はある程度信用できるが、選手の真の能力や未来までは分からない。

### 2.3 3年間という期限

高校に所属できる期間は原則3年間とする。

この制約によって以下を生む。

- 黄金世代 / 谷間世代
- 再建
- 1年生の抜擢
- 最後の大会
- 怪我からの復帰判断
- 「あと半年あれば伸びた」という未完の選手
- 卒業による強制的な世代交代

---

## 3. 選手モデル

### 3.1 基本プロフィール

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

通常の高校入学向けスカウト対象は原則として**中学3年生**とする。

スカウト候補の所属表示は中学校・地域クラブ等とし、入学前候補を高校在籍者として表示しない。

中学1〜2年生を長期追跡する仕組みはv0.56のMVP要求には含めない。

### 3.1.1 中学生候補の身長生成

中学生スカウト候補の現在身長は、初期バランスとして**140〜200cm**の範囲で生成する。

初期分布:

- **140〜159cm: 約4%**
- **160〜180cm: 約85%**
- **181〜190cm: 約9%**
- **191〜200cm: 約2%**

合計100%を初期値とする。

分布原則:

- 160〜180cm内でも一様分布にはせず、中央付近ほど出現しやすくする。
- 低身長側・高身長側とも端へ近づくほど急激に出現率を下げる。
- 本作の対象は一般中学生ではなく中学バスケットボール選手であるため、高身長側の裾をやや厚くする。
- 190cm台後半〜200cm級は明確な希少例とする。

現在身長と将来身長は分離する。

例:

- 現在170cmだが「高校卒業時181〜189cm程度」と推定される選手
- 現在184cmだが「今後の大幅な伸びは期待しにくい」と推定される選手

本作でUIに表示する「推定最終身長」は、原則として**高校卒業時点の推定身長**を意味する。

### 3.1.2 Hidden height growth ceiling

各選手は現在身長とは別に、内部パラメータとして**height growth ceiling**を持つ。

これは原則として、**高校卒業時点までに自然な身体成長によって到達し得る個体別の身長上限**を表す。

例:

```text
currentHeight = 171cm
heightGrowthCeiling = 184cm
growthCurve = late
```

Player-facingには真値を直接表示せず、

```text
高校卒業時推定身長: 178〜185cm
```

のようなスカウト推定レンジとして表示する。

原則:

- height growth ceilingはHidden State。
- 高校卒業時推定身長はObserved / Estimated State。
- スカウト精度が高いほど推定レンジは狭くなりやすいが、真値は保証しない。
- 現在身長が高い選手でも残り成長が小さい早熟型が存在する。
- 現在身長が低い選手でも残り成長が大きい晩成型が存在する。
- 実際の身長推移はheight growth ceilingだけでなくgrowth curve / maturation state / ageによって決まる。

`remaining height growth`は独立した固定真値ではなく、原則として現在身長・height growth ceiling・成長曲線等から導出する。

### 3.1.3 Hidden weight / body-frame model

体重は身長と異なり、単一の`weight ceiling`では管理しない。

各選手は少なくとも以下をHidden Stateとして持つ。

- **body frame**: 骨格・体格の大きさ
- **natural weight range**: 自然に収まりやすい体重帯
- **weight growth tendency**: 身体成熟に伴う体重増加傾向
- **muscle gain tendency**: フィジカルトレーニングによる筋量増加のしやすさ

例:

```text
Player A
height = 180cm
bodyFrame = small
naturalWeightRange = 68〜75kg

Player B
height = 180cm
bodyFrame = large
naturalWeightRange = 78〜88kg
```

体重の実値はphysical maturation / height growth / body frame / natural weight range / weight growth tendency / muscle gain tendency / physical training / inactivity・injury / randomness等から変化する。

現在体重は測定可能な事実なのでPlayer-facingに数値表示してよい。一方、body frameやnatural weight range、muscle gain tendency等のHidden Stateの真値は直接表示しない。

scouting / coaching commentとして、

- 「細身だがまだ身体が大きくなる余地がある」
- 「骨格がしっかりしている」
- 「筋量がつきやすそうだ」

等の定性的な推定を表示してよい。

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

### 3.2.1 絶対能力尺度

能力gradeは年齢補正しない絶対尺度とする。

例:

- 中3: 3P `E+`
- 高1: 3P `D`
- 高2: 3P `C`
- 高3: 3P `B-`

となった場合、同一尺度上で明確に成長したことを意味する。

### 3.2.2 学年別の初期能力分布

以下は初期バランス仮説であり、プレイテストで調整する。

**中学3年生のスカウト候補**
- 多くの能力: `G〜D`
- 中学時点で明確な強み: `D+〜C`
- 高水準な強み: `C〜C+`
- 大当たり候補でも`C+`前後へ到達している能力は**概ね2項目程度**を目安とする。
- `C+`をハードキャップにはしないが、3項目以上のC+やB帯能力を持つ中学生は極めて稀にする。

**高校1年生**
- 一般的な主力候補: `F〜C`
- 明確な強みを持つ選手: `C〜B-`
- 上位層では一部B帯へ到達してよい。

**高校2年生**
- 育成が順調な主力: `E〜B-`
- 強豪校の有力主力ではB帯能力が複数あってよい。

**高校3年生**
- 一般的な完成域: `D〜B`
- 高校レベルで優秀な選手: 複数の`B〜A-`
- 世代トップ級・極端な専門技能ではA帯へ到達可能。

上記は全能力の平均値を固定するものではなく、選手ごとの得意不得意を保つ。

### 3.3 Basketball IQは内部で分解する

Basketball IQを**内部の単一万能ステータス**にしない。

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
- tactical adaptability
- situational awareness
- instruction compliance

判断系能力は主にCPU選手の**行動選択**に影響する。単純な成功率バフへ変換しない。

Player-facingの文章例:

- 「無理なシュートを選択することが少ない」
- 「ヘルプへの反応が早い」
- 「新しい守備戦術への適応が遅い」

#### 3.3.1 Scout UI summary

内部では上記の複数パラメータへ分解したまま保持するが、スカウト詳細UIでは可読性のため、

`バスケットIQ: E〜D+`

のような**スカウトによる集約推定値**を1項目表示してよい。

この表示値はシミュレーションで使用する万能能力値ではない。

### 3.4 Mental model

メンタル系能力は将来拡張可能な独立構造として扱う。

概念例:

```text
Mental
└── clutch
```

現時点で具体的に定義する内部パラメータは主に`clutch`とする。

将来的に必要性が確認された場合は、Mental配下へ別の精神面パラメータを追加できる構造にする。

#### 3.4.1 Scout UI summary

スカウト詳細UIでは内部項目を直接列挙せず、

`メンタル: E〜C-`

のような**集約推定値**として表示する。

MentalもBasketball IQと同様、表示用の集約評価であり、内部の単一万能能力として扱わない。

### 3.5 Other hidden attributes

- Potential
- growth speed
- growth curve
- height growth ceiling
- body frame
- natural weight range
- weight growth tendency
- muscle gain tendency
- work ethic
- injury resistance
- recovery tendency
- role / position adaptability
- decision attributes
- Mental attributes

`remaining height growth`は独立した生成値ではなく、height growth ceiling・current height・growth curve等から導出する。

### 3.5.1 怪我耐性

怪我耐性は内部パラメータとして保持する。

真値は直接表示せず、スカウト段階ではletter grade rangeによる**推定評価**としてのみ表示する。

初期生成分布:

- 約**85%**: `C〜A-`
- 約**2%**: `A〜A+`
- 約**13%**: `G〜C-`

各帯の内部分布は均等にしない。

**通常帯 `C〜A-`**
- `C / C+`付近を最も多くする。
- `B / B+ / A-`へ近づくほど徐々に少なくする。

**低耐性帯 `G〜C-`**
- `C-`付近を最も多くする。
- `D -> E -> F -> G`と低くなるほど段階的に出現率を下げる。
- `G`級は存在するが非常に稀とする。

**高耐性帯 `A〜A+`**
- `A`を中心とし、`A+`はさらに稀にする。

この分布は「スカウトで見つかりにくくする」という意味ではなく、**選手生成時の真の怪我耐性そのものの出現分布**を指す。

怪我耐性のスカウト可視性はtechnical skillより低くしてよい。

初回観察では:

- `不明`
- `D〜B`
- `C-〜B+`

のような広い評価を許容する。

怪我耐性が低いから必ず怪我する、高いから怪我しない、という決定論にはしない。

怪我発生は、

`injury resistance × fatigue × cumulative fatigue × minutes × growth state × injury history × context × randomness`

等の複合要因から決定する。

---

## 4. スカウト / 勧誘

### 4.1 スカウトは主要システム

選手獲得は「答えを知って選ぶ」のではなく、**不完全な情報から賭ける**体験にする。

スカウトで重要なのは単に強い選手を探すことではなく、

- 未知の選手と出会う
- 気になった選手を繰り返し観察する
- 評価が変化する
- 勧誘するか迷う
- 見送った選手が他校で活躍する
- 無名候補が後に成長する

といった履歴を作ることである。

### 4.2 Player-visible scouting information

候補者について以下を提供する。

- letter grade ranges
- star potential estimate
- scout comments
- tournament performance
- physical measurements
- estimated height growth / estimated final height
- play style
- estimated growth
- school interest / recruitment state
- discovery source
- observation / recruitment history

内部能力が高くても、真値は表示せず、例えば `F〜D` や `D〜C-` のような推定レンジとして表示する。

### 4.3 Scout qualityとScouting networkを分離する

`scouting quality` と `scouting network` は別概念として扱う。

**Scouting quality**
- 能力推定レンジの精度
- コメント精度
- 再観察時の評価更新速度
- Potential推定の精度向上

**Scouting network**
- 選択可能な視察先
- 地域・大会へのアクセス
- 1回の広域視察で得られる候補情報量
- 地域指導者等から追加情報を得る機会
- 有望候補の見落としにくさ

Qualityが高くてもNetworkが狭ければ、遠方や上位大会へ自由にアクセスできるわけではない。
Networkが広くてもQualityが低ければ、多くの候補を知れても評価精度は低い。

どちらも100%の正解を保証しない。特にPotentialは外れやすい。

### 4.4 Recruiting cap

各年度の通常勧誘サイクル開始前に、その学校の翌年度について**通常新入生予定数（planned normal incoming count）**を先に確定する。

通常新入生予定数は:

- 学校状態
- 現在ロスター
- 卒業予定人数
- 学年構成
- 評判
- 年度ごとの揺らぎ

等から決める。

プレイヤーがスカウト・勧誘によって直接選択して獲得できる人数には、二重の上限を設ける。

1. **その学校・年度の通常最大新入生数の半数**
2. **その年度の通常新入生予定数の半数**

端数は原則として切り捨てる。

概念式:

通常最大新入生数の半分を切り捨てた人数と、通常新入生予定数の半分を切り捨てた人数のうち、小さい方を上限とする。

例:

- 弱小校の通常最大6名 / 通常新入生予定6名 -> scouting獲得は最大3名
- 弱小校の通常最大6名 / 通常新入生予定3名 -> scouting獲得は最大1名
- 強豪校の通常最大9名 / 通常新入生予定8名 -> scouting獲得は最大4名

通常新入生予定数の残りは、一般入部・自主入部・プレイヤーが把握していなかった選手等の非プレイヤー選択枠で構成する。

ロスター安全確保のために通常新入生予定数を超えて発生する安全補充は、scouting獲得上限を増加させない。

### 4.5 Regular scouting opportunities

中学生を観察する定期スカウト行動枠を**月2回、年間24回を原則保証**する。

これは「24人の新規候補を保証する」という意味ではない。

1回のスカウト行動では状況に応じて:

- 視察先を選び候補者を確認する
- 既に発見済みの特定選手を再観察する
- 身体情報・プレースタイル・判断傾向などの追加情報を得る
- 既存評価レンジの精度を高める

などを行える。

### 4.6 Regular scouting destination selection

定期スカウトでは、全国地図から自由に地域を指定させる方式を基本としない。

ゲーム側が、その時点の:

- 部活の評判
- scouting network
- 地域
- 大会日程
- 過去の接点
- 学校の成長状態

等をもとに、**今回選択可能な視察先をテキストベースのカード / 選択肢として提示**する。

例:

- 県内の練習試合
- 地区大会
- 県大会
- 近隣地域の招待試合
- 上位大会の視察

プレイヤーは提示された中から1つを選択する。

#### 4.6.1 視察先ごとの期待値は文章で示す

各視察先には、そこで出会いやすい選手の傾向を**文章で曖昧に説明**する。

例:

**県内の練習試合**  
「突出した選手は多くないが、まだ広く知られていない選手を見つけられる可能性がある。」

**県大会上位**  
「現在能力の高い選手が集まりやすい一方、他校からも注目されている。」

数値確率や「Aランク出現率30%」のような期待値は表示しない。

### 4.7 Scouting result size and new discoveries

広域・大会型の通常視察では、1回の結果画面に**概ね3〜6名程度の候補者カード**を提示するバランスから開始する。

この3〜6名は、必ずしも全員が新規発見ではない。

結果には状況に応じて:

- 初めて発見した選手
- 以前に発見済みで今回も確認できた選手
- 今回の観察で評価が更新された選手

が混在してよい。

新規発見人数そのものは固定保証しない。

特定選手の再観察を選んだ場合は、その1名を中心に結果を返し、新規候補が0名でもよい。

### 4.8 Additional scouting opportunities are spontaneous events

定期24回とは別に、低確率の情報イベントによって追加のスカウト機会を得る場合がある。

例:

- OBから地元中学生の噂を聞く
- OBが後輩や知人の選手を紹介する
- 地域指導者から情報が入る
- 大会・練習試合などで偶然有望選手を発見する

これらは**通常スカウトの視察先選択肢には含めない**。

OB紹介等は「視察先の一種」ではなく、通常行動とは別に発生する**突発イベント**とする。

初期目安として追加機会は**年間0〜6回程度**とし、通常年の総スカウト機会が概ね**24〜30回前後**に収まるバランスから調整を開始する。

#### 4.8.1 Special Lead expiration

OB、地域指導者、大会・練習試合情報等から得るSpecial Leadには、原則として**有効期限**を持たせる。

目的は、

`情報を得る -> 期限を確認する -> 優先順位を決める -> 期限内に処理する`

という軽いタスク管理をscouting gameplayへ組み込むこと。

初期値:

- 日程が具体的な試合・大会情報: **約1週間**
  - 例: 「今週末、○○中が練習試合をするらしい」
- OB・地域指導者等からの人物紹介 / 噂: **約2週間**
  - 例: 「OBから面白いPGがいると聞いた」

Player-facingでは`残り6日`、`10/18まで`等の形で期限を明示する。

期限切れで失うのは**そのSpecial Leadによって狙って観察できる機会**であり、対象選手そのものはhidden cohort / worldから削除しない。後日、通常scouting、大会、別の情報源、他校進学後等から再発見される可能性を残す。

期限切れを理由に対象選手のTrue StateやPotentialを変化させない。

Special Leadは月2回のregular scoutingとは別枠とする。

### 4.9 Unified candidate pool

通常スカウト、OB紹介、地域情報、偶然の発見など、**出会い方に関係なく一度認知した中学3年生は同じ候補者一覧へ登録**する。

入口は異なっても、発見後の管理モデルは統一する。

### 4.10 Annual hidden middle-school cohort

次年度に高校へ入学する中学3年生候補は、原則として**スカウト開始前に年度単位のhidden cohortとして生成済み**とする。

プレイヤーが発見した時点で新しく選手を生成する方式を基本としない。

同一cohortから:

- プレイヤーがスカウトで発見する選手
- プレイヤーが最後まで発見しない選手
- AI校が勧誘する選手
- 一般入部・自主入部となる選手
- ロスター安全補充に使用される候補

を割り当てる。

これにより、

- 見送った選手が他校へ進学して活躍する
- プレイヤーが知らなかった無名選手が一般入部する
- AI校も同じ候補世界から選手を獲得する

という世界の連続性を保つ。

プレイヤー所属の詳細地域では、hidden cohortの人数を32校の通常新入生予定数の合計と安全補充余地を満たせるだけ生成する。

全国大会用の外部地域は同じ概念を**lightweight cohort**として簡略化してよい。外部地域の全中学生を詳細地域と同じ粒度で常時生成する必要はない。ただし、一度プレイヤーが発見・対戦・履歴保存の対象になった選手や学校は、その後もidentityを維持する。

### 4.11 Observation count and acquisition count are separate

年間のスカウト行動回数と、最終的に獲得できる人数は別の制約として扱う。

多数の候補を観察しても、最終獲得人数は4.4の上限に従う。

---

## 5. スカウトUI要求

### 5.1 画面分離

以下を明確に分ける。

1. **Scouting Dashboard**
2. **今回の視察先選択画面**
3. **今回のスカウト結果画面**
4. **年間の候補者一覧画面**
5. **候補者比較画面**
6. **候補者詳細パネル**

各画面の主目的を混在させない。

- Dashboard: 現在のscouting状況と期限付きタスクを把握する
- 視察先選択: 今回どこへ観察へ行くか決める
- 結果: 今回の観察で何が分かったか確認する
- 年間候補者一覧: 発見済み候補を継続管理する
- 比較: 少数候補の違いを横並びで確認する
- 詳細: 1選手を深く確認する

### 5.2 Candidate list presentation

候補者一覧はPC / Steamの横長画面を前提に、**カード型UI**を基本とする。

1画面で同時に確認するカード数は、1080p基準で概ね**8〜12名程度**を初期目安とする。

候補者総数そのものを8〜12名に制限する意味ではない。

### 5.3 Candidate card

優先表示:

- 選手ポートレート
- 名前
- 想定ポジション
- 現在身長
- 高校卒業時推定身長 / 推定身長成長
- Potential評価
- 長所コメント
- 懸念コメント
- 発見経路または簡易ステータス
- 詳細へ遷移できることの明示

Potentialは星表現を使用し、**0.5刻み**を表現可能にする。

観察精度が低い場合はPotential自体にも幅を持たせてよい。

### 5.4 Strength / concern comments

各候補者にはスカウトによる短い要約として、

- **長所: 1文**
- **懸念 / 弱点: 1文**

を表示する。

### 5.5 Candidate detail panel

候補者カードをクリックすると、一覧画面の右側へ詳細パネルを表示する。

右パネル内部は情報量が多いため、**縦スクロール可能**とする。

### 5.6 Detailed skill evaluation

詳細プロフィールでは、内部真値ではなくスカウト推定レンジとして以下を表示する。

**Technical / offense**
- ミドルシュート
- 3ポイント
- フリースロー
- ハンドリング
- パス
- フィニッシュ
- ポストプレー

**Defense**
- リバウンド
- ペリメーターディフェンス
- インサイドディフェンス

**Physical**
- スピード
- 加速
- ジャンプ
- フィジカル
- スタミナ

**Summary**
- バスケットIQ
- メンタル
- 怪我耐性

能力評価のletter gradeは**G〜A+**を使用する。

観察による推定レンジの変化例:

```text
初回視察:     3P F〜D
再視察:       3P E+〜D+
重点観察後:   3P D〜D+
```

`3P 78`、`Speed 64`、`怪我耐性 82`のような内部能力値を表示しない。

### 5.7 Middle-school current ability must leave large growth headroom

スカウト対象は中学3年生であるため、**現在能力は高校生・完成選手より明確に低いレンジから開始**する。

- 通常の中学生候補では、現在能力の多くを`G〜D`帯へ置く。
- `C`以上は中学時点では目立つ強み。
- `C+`はかなり高い評価。
- 大当たりでも`C+`前後まで到達している能力は概ね2項目程度。
- `C+`はハードキャップではないが、B帯を持つ中学生は極めて稀。
- A帯は高校入学後の大きな成長・完成域のために残す。

### 5.7.1 現在能力とPotentialは部分的に独立させる

成立させるべき選手像:

**早熟型**
- 中学時点ですでに`C / C+`の強みを持つ
- Potentialは中程度で、高校3年間の伸びは限定的な場合がある

**晩成型**
- 中学時点では`F〜D`中心
- Potentialは高く、高校2〜3年で大きく伸びる可能性がある

**完成度もPotentialも高い例外**
- 極めて稀

**現在能力もPotentialも低い選手**
- 一般入部・候補者層として自然に存在する

「現在能力が高い = Potentialも高い」をほぼ確定関係にしない。

### 5.8 Detail tabs

候補者詳細には最低限以下のタブを持たせる。

- プロフィール
- スカウト履歴
- メモ

#### 5.8.1 Profile

プロフィールでは:

- 基本情報
- Potential
- 身長 / 高校卒業時推定身長
- 長所 / 懸念
- 詳細スキル評価
- Basketball IQ summary
- Mental summary
- Injury resistance summary

を確認できる。

#### 5.8.2 Scout history

スカウト履歴は、その選手との接点を時系列で記録する。

例:

```text
6/12 県内練習試合で発見
6/26 再視察
7/10 評価更新: 3P F〜D -> E+〜D+
8/03 初回勧誘
8/18 再勧誘
```

OB紹介の場合:

```text
7/05 OB佐藤から紹介
7/20 初回視察
```

記録候補:

- 日付
- 発見経路
- 視察先
- 観察回数
- 評価更新
- 勧誘回数
- 勧誘結果 / 反応
- 重要なコメント変化

#### 5.8.3 Memo

メモは**プレイヤーが自由入力するメモ帳ではない**。

スカウトへ行くたびに、観察結果に応じてゲーム側が自動生成・追記する**読み取り専用の観察ログ**とする。

メモUIには原則として以下を置かない。

- 「メモを追加」
- 手動編集
- 削除
- 編集 / 削除を目的とした三点リーダーメニュー

### 5.9 Candidate source continuity

OB紹介などの突発イベントで出会った選手も、通常候補と同じUIで扱う。

### 5.10 School reputation / scouting network / quality display

**Reputation**
- 選手からの認知
- 勧誘競争
- 学校への関心

**Scouting network**
- 選択可能な視察先
- 候補発見量
- 地域・大会へのアクセス
- 外部から情報が入る機会

**Scouting quality**
- 能力評価レンジの精度
- コメント精度
- 再観察時の情報更新速度
- Potential推定の精度

### 5.11 Scouting Dashboard

Scouting画面のランディングページとして**Scouting Dashboard**を持つ。

最低限、以下をPlayer-facingに確認できる。

- 部活の評判
- Scouting Network
- Scouting Quality
- 通常新入生予定数
- scouting / recruitingによる獲得上限
- 現在のscouting獲得人数
- 発見済み候補者数
- 重点候補数
- regular scouting opportunityへの導線
- 有効期限付きSpecial Lead一覧
- 各Special Leadの残り日数 / 期限

期限付きSpecial Leadは原則として期限が近い順に確認できるようにする。

`通常新入生予定数`は確定した単一値を表示し、`5〜8名`のようなレンジ表示へ置き換えない。

`Scouting Network`はアクセス範囲 / 情報網、`Scouting Quality`は評価精度として表示意味を混同しない。

### 5.12 Candidate Pool / Shortlist

発見済み候補者一覧（Candidate Pool）と、プレイヤーが注目する重点候補（Shortlist）を別概念として扱う。

発見した選手はUnified Candidate Poolへ**自動登録**するため、「候補者一覧に追加」「候補リストに追加」のような手動登録操作は置かない。

Candidate Pool内の選手にはPlayer-facingな管理状態として、

- **重点候補**
- **要再観察**

を設定できる。

これらは整理・意思決定支援であり、True State / Potential / 獲得成功率 / AI校競争等への隠れボーナスを発生させない。

### 5.13 Candidate comparison

年間候補者一覧から**最大3名まで**選択し、横並びで比較できる。

比較可能情報の例:

- ポートレート / 名前 / 想定ポジション
- 現在身長 / 高校卒業時推定身長
- Potential推定
- detailed skill estimated ranges
- Basketball IQ / Mental / Injury resistance summary
- 長所 / 懸念
- 発見経路
- 観察回数 / 最終視察日
- scouting / recruitment state

比較画面でもTrue Stateを公開しない。`総合能力72`等、要求で定義していないSynthetic Overall Scoreを比較用に新設しない。

### 5.14 Candidate list filter / sort

年間候補者一覧は20〜30名以上を扱うためfilter / sortをMVP要件とする。

Filter候補:

- 想定ポジション
- 発見経路
- 重点候補 / 要再観察
- 現在身長帯
- 高校卒業時推定身長帯
- Potential推定帯

Sort候補:

- Potential推定
- 現在身長
- 高校卒業時推定身長
- 最終視察日
- 観察回数

Hidden PotentialやTrue Abilityを基準に正確な裏ソートをしない。

### 5.15 Candidate portrait

各選手はscouting候補時代から高校在籍中、卒業後の履歴まで同一人物として識別できる**継続的なvisual identity / portrait**を持つ。

プロフィール画像は**Pixel Artを正式な初期アート方針**とする。選手一覧・scouting・詳細・卒業生archiveなど、選手を長時間眺める管理画面ではportraitを積極的に使用する。

Portraitは完成画像を大量に個別管理するだけでなく、初期実装では以下のような**差分パーツ合成方式**を採用可能とする。

- FaceBase
- Hair
- FaceFeatures
- Uniform
- Accessory

各パーツは同一canvas / 座標規約上で重ね合わせ可能な透明画像として管理する。

初期asset制作の基準として:

- portrait source sizeは**128×128px程度**を第一候補とする
- 顔・目・口・首・肩等の基準座標を共通化する
- palette / outline / shading directionを統一する
- portrait構成IDまたはseedを保存し、同一人物の見た目を長期に再現できるようにする

同一Playerは中学scouting時、高校在籍時、卒業後のarchiveまで原則として同じvisual identityを維持する。

Portrait assetの具体的なcanvas / anchor / layer互換規約は`docs/07_ART_DIRECTION.md`を参照する。視覚リファレンス画像は補助資料であり、画像内文字よりMarkdown仕様を優先する。

黒人系を含むskin tone / facial featureのvariationを用意し、**最低1種類は東アフリカ / ソマリア周辺を想起させるvisual variation**を含める。

ただし、skin tone・民族的外見・portrait variation自体をHidden Ability / Potential / 身体能力へ直接結びつけない。

見た目からHidden Potential、怪我耐性、Mental等の真値を確定推測できる設計にはしない。

### 5.16 Scouting UI visual direction

PC / Steam横長画面を前提に、初期UI方向性を以下とする。

- 左側に主要ナビゲーション
- 上部またはセクションヘッダーは濃色
- 情報表示領域は明るいパネルを基本
- Candidate detailは右側パネル
- 状態は色だけに依存せずテキストラベルも併用
- 一覧・比較・詳細で用語を統一

特定の色コードや最終ビジュアルまではRequirementsで固定しない。

### 5.17 Scouting result context header

今回のスカウト結果画面上部には、その評価がどの観察から得られたか分かるcontext headerを表示する。

取得可能な範囲で:

- 視察日
- 視察先
- 地域
- 大会名 / 試合種別
- 今回確認した試合数
- 新規発見人数
- 再観察人数
- 評価更新人数

を表示する。

表示値は実際のsimulation / observation単位と一致させ、Hidden Potentialや候補出現確率等の内部期待値は出さない。

---

## 6. 育成

### 6.1 Training categories

- shooting
- 3P
- ball handling
- passing
- physical
- defense
- rebounding
- stamina
- tactics

### 6.2 Growth factors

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

### 6.3 Match experience

「戦術を選択しただけ」で経験値が入る設計にしない。

実際に出場し、プレーへ関与し、判断し、役割を遂行した量に応じて経験を得る。

### 6.4 Position conversion

ポジション変更を有意味にする。

- 身長成長
- スキル構成
- チーム事情
- 判断能力
- role / position adaptability

によって新しい役割へ移行できる。

### 6.5 Physical growth

身体成長はhidden curve / body modelを持つ。

**Height**
- current height
- height growth ceiling
- growth curve
- maturation state
- age

**Weight / body development**
- current weight
- body frame
- natural weight range
- weight growth tendency
- muscle gain tendency
- physical training

成長スパートはイベントが身長を増やすのではない。内部で起きた身体成長を測定やイベントが**観測する**。

初期バランス案:

- growth spurt: 1〜3 players / team / year程度
- 1年生ほど発生しやすい
- Late Bloomerも存在する

急成長は一時的に以下を起こしうる。

- awkwardness
- shooting consistency低下
- agility低下
- fatigue増加

### 6.6 Weight effect on movement / contact

体重はbase abilityそのものを書き換えず、試合時の**effective performance modifier**としてSpeed / Acceleration / Contact Strengthへ影響させる。

初期バランスレンジ:

- **Speed:** `0.95〜1.03`
- **Acceleration:** `0.94〜1.03`
- **Contact Strength:** `0.90〜1.10`

係数は主にcurrent weightがその選手のnatural weight rangeからどの程度外れているかを基準に滑らかに決める。

- 軽量化によるSpeed / Accelerationボーナスは小さく抑える。
- natural weight rangeを大きく超える体重はSpeed / Accelerationへ不利に作用する。
- 体重増加は原則Contact Strengthへ有利に作用する。
- `physical strength`は筋力・姿勢維持・接触への基礎能力として維持する。
- 実際の接触性能はbase physical strengthとcurrent weight由来modifierを組み合わせて算出する。
- 体重はshooting / passing / decision ability等へ直接補正を掛けない。

例:

```text
effectiveSpeed        = baseSpeed * weightSpeedModifier
effectiveAcceleration = baseAcceleration * weightAccelerationModifier
effectiveContact      = basePhysicalStrength * weightContactModifier
```

上記係数は初期バランス値であり、プレイテストで調整する。

### 6.7 Measurement history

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

### 6.8 Condition / 調子システム

各選手は、能力値や疲労とは別に**現在の調子（Condition）**を持つ。

Player-facingでは以下の5段階で表示する。

1. ダメダメ
2. 調子悪い
3. 普通
4. 好調
5. 絶好調

Conditionはbase abilityそのものを書き換えず、**Technical Skillの試合時effective performance**と**training efficiency**へ係数として作用する。

初期バランス値:

| Condition | Technical Skill | Training Efficiency |
|---|---:|---:|
| ダメダメ | 0.96 | 0.94 |
| 調子悪い | 0.98 | 0.97 |
| 普通 | 1.00 | 1.00 |
| 好調 | 1.02 | 1.03 |
| 絶好調 | 1.04 | 1.06 |

Technical Skill係数の対象は、原則として3.2で定義するtechnical abilitiesとする。

例:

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

一方、以下のphysical abilitiesにはCondition係数を直接適用しない。

- speed
- acceleration
- jumping
- physical strength
- stamina

また、Basketball IQ / decision attributes / Mental / Potentialの真値にもCondition係数を直接掛けない。

概念式:

```text
effectiveTechnicalPerformance
  = baseTechnicalAbility
  × conditionModifier
  × otherEffectiveModifiers
```

ConditionによってPlayer-facingのletter gradeそのものを日々書き換えない。UIでは能力評価とは別に、`調子: 好調`等として表示する。

#### 6.8.1 Condition transition

Conditionは毎回完全ランダムに再抽選せず、ある程度の**持続性**を持たせる。

原則として隣接段階への変化を中心とする。

```text
ダメダメ
  ↕
調子悪い
  ↕
普通
  ↕
好調
  ↕
絶好調
```

複数段階を一度に飛び越える変化は、通常より低確率とする。

変動要因の候補:

- randomness
- fatigue
- recent performance
- injury / recovery
- training load

ただし、**fatigueとConditionは別状態**として管理する。

例えば「疲労しているがシュートタッチは好調」のような状態を許容する。

Conditionは短期的なperformance fluctuationを表すものであり、長期的な成長、Potential、身体能力そのものの代替にはしない。

---

## 7. 試合シミュレーション

### 7.1 Coach mode

プレイヤーは選手を直接操作しない。

選手は以下から自律行動する。

- technical ability
- physical ability
- decision attributes
- tactical understanding
- Mental attributes
- fatigue
- Condition
- role / instructions
- current match situation

### 7.2 MVP visualization

試合表現は**2Dのみ**とし、3D試合表現は採用しない。

初版では選手キャラクターspriteを必須とせず、court上の**駒 / marker**で表現する。

各markerは最低限:

- チーム識別
- 背番号
- 名字
- ボール保持状態

を判別できるようにする。

初版の基本構成:

- JBA / FIBA系RuleSetを基準とする正確なfull-court 2D court
- player markers / pieces
- jersey number + surname
- ball marker
- scoreboard
- game clock / shot clock
- text log
- movement / pass / shot feedback
- screen / late reaction / help / recover等を読み取るためのpawn reaction

試合画面の目的は写実的な映像表現ではなく、**誰がどこにいて、何が起き、監督の指示がどう反映されたかを理解できること**とする。

プロフィール用Pixel Portraitを試合中のspriteへ変換・流用することは要求しない。

将来的に2D Pixel Spriteへ発展させる余地は残すが、3Dへの移行は前提としない。

### 7.2.1 Match spatial model

初版の詳細試合シミュレーションでは、**full courtを15 × 12 = 180 zonesへ分割するzone-based position model**を初期基準とする。

zoneは主にplayer position / target position / spacing / Help・rotation / screen coverage / transition lane / rebounding・safety positioningの判断単位として使用する。

Basketball IQ / decision attributesは主に**Action選択・target zone選択・反応開始タイミング**へ影響させ、万能な成功率bonusとして扱わない。

Speed / Accelerationは正しいtargetへ移動できる速さ、Technical Skillは到達後のplay executionへ主に影響する。

表示上はzone間を滑らかに補間してよいが、continuous 2D coordinatesのみをauthoritativeな判断状態として使用しない。

### 7.2.2 Coordinated movement / pawn reactions

Action発生時はball handlerだけでなく、原則としてoffense / defenseの10人が役割・assignmentに応じてtarget zoneを更新する。

試合中の重要な判断・ミスはmarkerの短いreactionとして可視化する。

初期core:

- Screen Hit
- Blow-by / Wrong Step
- Late Recognition / Late Help
- Help Commit
- Over-commit
- Late Recover

reactionはsimulation resultを説明するpresentationであり、reaction animation自体がTrue Stateを変更しない。

PnRでは少なくとも、screen approach -> screen set -> hit / avoid -> use screen -> roll / pop -> Help / tag -> finish / kick-out -> Recover / rotateの因果をPlayer-facingに追えること。

shot後もrebound -> outlet -> fast break -> sprint-back / transition defenseまで試合flowを継続可能にする。

詳細は `docs/08_MATCH_ENGINE.md` を参照する。
### 7.3 Offensive tactics

例:

- balanced
- inside focus
- 3P focus
- Pick & Roll
- transition
- half court
- ace-focused
- tempo control

### 7.4 Defensive tactics

MVP最低限:

- man-to-man
- 2-3 zone
- 3-2 zone

Post-MVP:

- 1-3-1
- Box-and-One

### 7.5 No simple rock-paper-scissors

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

### 7.6 Tactic familiarity

戦術は練習・実戦で習熟する。

低習熟の戦術へ突然切り替えると:

- rotation mistake
- spacing mistake
- assignment miss

などが増える。

---

## 8. Timeout / substitution / RuleSet

### 8.1 Timeout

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

### 8.2 Substitution

交代はタイムアウト専用にしない。RuleSet上合法な交代機会で行える。

### 8.3 RuleSet

JBA / FIBA系を初期基準としつつ、ルールは設定可能な設計にする。

---

## 9. 学校 / 世界 / 大会

### 9.1 Fictional schools

学校属性例:

- reputation
- current strength
- development quality
- facilities
- scouting quality
- scouting network
- region
- preferred style

### 9.2 AI schools

AI校も:

- recruit
- develop
- graduate
- compete

する。世界を固定背景にしない。

### 9.3 Tournament structure

最低限:

- district / local
- prefectural

### 9.4 Rare special-background prospect

超低確率イベントとして、通常候補とは異なる背景を持つ**大型素材型prospect**が出現することがある。

初期想定例:

- 海外ルーツを持つ生徒
- 留学生
- 転居等によって地域へ現れた無名選手
- 地域指導者・OB等から紹介される特殊な候補

このイベントでは、黒人系portrait variation、特に東アフリカ / ソマリア周辺を想起させるvisual variationを使用してよい。

イベント候補の初期archetypeとして、以下のような傾向を持つ**raw athletic prospect**を許容する。

- 高身長または高いheight growth ceiling
- 高いspeed / acceleration / jumping / physical strengthの一部または複数
- technical skillsは未熟
- scouting comment上は「身体能力は突出しているが技術は粗い」等の評価が成立する

重要:

- この能力傾向は**イベントarchetype**に属する。
- 人種・skin tone・民族的外見そのものを能力生成ロジックの入力にしない。
- 同じportrait系統だから同じ能力傾向になる、という一般ルールを作らない。
- 出現は超低確率とし、通常の選手生成分布を置き換えない。
- True State / Potentialは通常候補と同様にFog of Warの対象とする。

---

## 10. Student manager

### 10.1 Role

Student Managerは、原則としてゲーム効率を大きく左右するstaff能力ではなく、**リマインド / 情報整理 / 状態変化の翻訳役**とする。

主な通知対象例:

- 身体測定の結果
- 体重・筋量変化に伴うSpeed / Acceleration / Contactへの影響
- 怪我・復帰状態
- 期限付きSpecial Lead等のタスク

内部modifierの数値をそのまま表示するのではなく、

- 「接触には強くなっていますが、動き出しに少し重さがあります」
- 「体重が落ち、動きは軽くなっていますが、接触では押し込まれやすくなっています」

等の定性的な文章へ翻訳する。

軽微な変化を毎回通知してspamにしない。体重係数の評価帯が変化した場合や、前回通知時から意味のある変化が生じた場合を中心に通知する。

### 10.2 Student lifecycle

マネージャーはシステム上の永続人格ではなく、**高校に在籍する生徒**として扱う。

- 高1 / 高2 / 高3の学年を持つ。
- 原則3年間で卒業する。
- 高3マネージャーは年度末に卒業する。
- 新年度には必要に応じて新しい高1マネージャーが入部する。
- MVPでは常時概ね1〜3名程度を想定し、マネージャー不在によって必須通知が完全に停止する状態は避ける。
- 卒業後は最低限の在籍年度・役割履歴を学校史へ残してよい。

### 10.3 Gameplay boundary

Student Managerに複雑な能力値、育成、採用競争を持たせない。

マネージャーの個体差によってscouting精度、選手成長率、怪我診断精度等へ大きな恒久補正を与えない。

在学中に**1〜2件程度の軽い固有イベント**が発生してよいが、主役は選手とチーム運営のままとする。

## 11. v0.56で確定・具体化した要件

以下は既存各章を補う差分。既存要件を破棄した別仕様ではない。

### 11.1 潜在能力と開始時の強さ（3章・5.7.1節の補足）

真のPotentialは星換算2.4付近を最も多くする。「地区の挑戦者」として開始する学校に高い予想Potentialばかりを並べない。真の分布と推定の偏りを両方検証し、表示だけを一律に下げて済ませない。分布の幅と上位者の希少度は調整対象であり、現実の高校生の統計ではない。現在能力と成長余地の部分的な独立は維持する。潜在能力を理由に習得済みの能力を自動で下げない。

### 11.2 身長以外も用いるポジション適性（3.1節・6.4節の補足）

PF179cm以上・C185cm以上という従来の目安はサイズ評価として妥当な材料だが、排他的な身長制限にしない。技術、判断、身体、体格の組合せから主適性と副適性を判断する。

| 役割 | 重視する材料 |
|---|---|
| PG | パス判断、状況認識、運搬、ドリブル、スピード・加速 |
| SG | 外角、シュート選択、ボールなしの移動、外側の守備 |
| SF | ウイングでの得点と守備、移動、サイズ・接触の均衡 |
| PF | リバウンド、接触、スクリーン、内側の守備と得点 |
| C | リング周辺の守備、リバウンド、サイズ、接触、フィニッシュ |

リバウンドやインサイド守備の弱さは相対的にガード向きと説明する材料になっても、弱さ自体をPGへの加点にしない。低身長の内側役も長身のガードも許容するが、サイズの利点・不利は試合に残す。5ポジションを同数にする強制割当は行わない。理由の表示には観測済み情報を使い、適性の内部得点を公開しない。手動指定と役割変更履歴を維持する。

### 11.3 観戦を成立させる表示（7章の補足）

選手は駒でよいが、ボールの連続したアニメーションは必須。保持・ドリブル、パス、シュートの飛行、リングへの到達、成功・失敗、こぼれ球、確保がつながること。「最低でもスーパーファミコン程度」の要求は、レトロ風の静止画ではなく、出来事を読める動きとして検証する。

攻撃方向を常時、文字と矢印で示す。前後半で反転し、延長は後半と同じ方向。2P・3P、成功・失敗、シューティングファウル、追加1投、複数FTの何投目かを区別する。点数・結果文・成績はボールが到達する前に先出ししない。出場者ごとの疲労とファウル数を示し、限界に近い選手を色だけに頼らず警告する。

標準速度は出来事を追える遅さにする。速度選択・一時停止・早送りを用意し、重要場面には読む間を設ける。速さで結果が変わらない。内部のスタミナ能力と、現在の疲労・体力表示は別とする。

### 11.4 競技の因果関係（7〜8章の補足）

[競技規則](10_BASKETBALL_RULES.md)と[競技の傾向](11_BASKETBALL_TENDENCIES.md)を参照する。3Pは円弧とコーナーの直線、踏切時の足の位置で判定し、戦術名から決めない。通常のFTは時計を止めて1投ずつ進め、最終投以外の失敗と、最終投失敗後のライブの争いを区別する。

リバウンドは飛球、予測、位置取り、到達、接触、確保の順序を持つ。落下場所へ勝者を瞬間移動させない。シュート地点と回収地点を同じ意味のチャートにしない。全ターンオーバーをスティールにしない。得点後、守備リバウンド、生きたスティール、デッドボールの喪失で攻撃の始まりを分ける。

### 11.5 保存・配布・連続プレイ

保存先がない、利用を拒否される、容量不足等の場合は保存失敗として扱う。保存処理を省略して成功表示を出さない。タイトルへ戻る操作では進行を黙って破棄せず、バックアップを案内する。終了時の警告だけに保存保護を依存しない。

日付の短縮操作を用意し、試合・重要な世代交代等で適切に停止する。少なくとも3年間の連続運営に加え、初年度に見つけた中学3年生が翌春入学し、3年間在籍して卒業する約4年間を検証する。配布説明に記載した体験用データは実際に含めるか、必要な生成手順を明記する。
