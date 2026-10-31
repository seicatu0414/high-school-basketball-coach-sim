# Art Direction v0.56

この文書は、初版のPortrait assetと試合表示に関する**実装向けの機械可読なアート仕様**を定義する。

Requirementsの意図を、Claude / Codex等の実装AIが画像内テキストを読めなくても再現できる形へ落とすことを目的とする。

## 1. Source of truth

- `docs/02_REQUIREMENTS.md` がゲーム要件の上位仕様。
- 本文書はPortrait / 2D presentationの実装規約。
- `docs/assets/portrait-art-direction-v1.webp` は**視覚リファレンス**。
- 画像内の文字・数値を仕様の正本として扱わない。
- 画像と本文が矛盾した場合は、Markdown本文を優先する。
- 画像生成由来の文字化け・誤字・描画上の偶発的表現を仕様として採用しない。

## 2. Portrait direction

プロフィール画像はPixel Artを初期アート方針とする。

Portraitは以下で使用する。

- scouting candidate
- candidate list / comparison / detail
- enrolled player profile
- roster / team management
- injury / notable event presentation
- graduation / alumni archive

同一Playerは中学scouting時から卒業後まで、原則として同じvisual identityを維持する。

## 3. Portrait Template v1

### Canvas

- Width: **128 px**
- Height: **128 px**
- Coordinate origin: **top-left**
- X increases to the right.
- Y increases downward.
- Transparent backgroundをassetの基本とする。

### Initial anchor coordinates

初期基準値:

- Head center X: **64**
- Eye baseline Y: **52**
- Mouth baseline Y: **69**
- Shoulder baseline Y: **94**

これらは差分パーツ間の互換性を作るための初期anchorである。

基準portraitを実制作した結果、数pxの調整が必要になった場合はTemplate versionを更新し、全assetを同一anchorへ揃える。個別assetごとにanchorをずらして帳尻を合わせない。

## 4. Logical parts

初版では以下の論理カテゴリを基本とする。

1. `FaceBase`
2. `Hair`
3. `FaceFeatures`
4. `Uniform`
5. `Accessory`

### Suggested render order

実描画では以下を推奨する。

1. optional `HairBack`
2. `Uniform` / torso
3. `FaceBase`
4. `FaceFeatures`
5. `HairFront`
6. `Accessory`

`Hair`はデータ上1カテゴリのままでもよいが、長髪等で前後関係が必要なassetはHairBack / HairFrontへ分割可能とする。

## 5. Asset compatibility rules

全差分パーツは以下を満たす。

- 同一128×128 canvasを使用する。
- anchor coordinatesを共有する。
- scaleを個別に変更しない。
- palette / outline / shading directionを統一する。
- assetの透明領域を維持する。
- FaceBase変更時にも目・口・髪が大きくずれない。
- Hair変更時にも頭部サイズを大きく変えない。
- Uniform変更時にも首・肩の接続位置を維持する。
- Accessoryは他partの位置を変更しない。

## 6. Portrait identity data

Playerごとに完成画像を保存することを必須としない。

少なくとも以下のような構成情報から同一portraitを再現できること。

```text
PortraitIdentity
  portraitSeed
  faceBaseId
  hairId
  faceFeaturesId
  uniformId
  accessoryId?
```

同一PlayerのPortraitIdentityは、scouting / enrollment / graduation / alumni archiveを通して安定させる。

## 7. Initial variation target

初期asset制作の目安:

- FaceBase: 10〜15種類程度
- Hair: 25〜35種類程度
- FaceFeatures: 15〜20種類程度
- Uniform: 数種類
- Accessory: 少数・optional

これは完成portraitを300枚固定で用意する要求ではない。差分合成によって多数のvisual identityを生成できる構成を優先する。

## 8. Skin tone / facial variation

複数のskin tone / facial feature variationを用意する。

最低1種類は、東アフリカ / ソマリア周辺を想起させるvisual variationを含める。

ただし:

- skin tone
- 民族的外見
- facial variation
- hair texture

を能力生成ロジックへ直接入力しない。

Rare special-background prospectの能力傾向はイベントarchetype側で定義し、portrait自体とは分離する。

## 9. Hidden-state rule

Portraitから以下のTrue Stateを確定推測できる設計にしない。

- Potential
- injury resistance
- Mental
- hidden growth parameters
- exact skill / physical ability

見た目はvisual identityを作るためのもので、Hidden Stateの符号化手段ではない。

## 10. Initial match presentation

初版の試合画面はPortraitとは別システムとして扱う。

- **2D only**
- **3Dは採用しない**
- player spriteは初版では不要
- JBA / FIBA系RuleSetを基準にしたfull-courtを使用する
- court上ではplayer marker / pieceを使用
- markerからチーム、背番号、名字を判別可能にする
- ball possessionを視覚的に判別可能にする
- scoreboard / game clock / shot clock / text logを表示可能にする
- simulation stateとvisualizationを分離する
- authoritative position modelは15 × 12 = 180 zones
- zone boundaryは通常UIで常時強調する必要はなく、debug / tuning時に表示可能とする
- Screen Hit / Late Help / Recover等はmarkerの短いreaction animationで理解可能にする
- reactionをtext badgeだけに依存しない

Portrait assetを試合用spriteへ流用することは要求しない。

match simulation / zone / reactionの詳細は `docs/08_MATCH_ENGINE.md` を参照する。
## 11. Visual reference

![Portrait Art Direction v1](./assets/portrait-art-direction-v1.webp)

この画像は以下の**見た目の理解補助**として使用する。

- 128×128 portrait template
- anchor位置の概念
- layer / part分割の概念
- portrait combination
- hair / skin / face / uniform variation
- special-background visual variation

画像内テキストそのものをparser inputや仕様値として使用しない。

## 12. v0.56のボール表現と結果表示

選手は駒のままでよい。ボールは保持者から離れ、受け手・リングへ連続して移動し、影・高さ・軌跡等で飛行を読めるようにする。成功ならリング通過、失敗なら反発・こぼれ・確保へつなぐ。単なる点滅と結果文は代替にならない。

リング到達前に得点や成功の文章を見せない。FTは各投を個別に表示し、試合時計は止める。攻撃方向と疲労警告は常時読めるようにする。効果音や観客などの追加演出より、因果を読めるボールと選手の連動を優先する。
