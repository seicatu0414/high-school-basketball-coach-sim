import { createController } from './controller.js';
import { matchSituation, watchDelay, WATCH_SPEEDS, DEFAULT_WATCH_SPEED } from './match-presentation.js';
import { SKILLS, TRAINING, OFFENSE, DEFENSE, POSITIONS } from './config.js';
import { portrait } from './portrait.js';
import { CourtRenderer } from './court.js';
import { daysBetween } from './random.js';

const app=document.querySelector('#app'),toastBox=document.querySelector('#toast');
let storage;try{storage=window.localStorage;}catch{storage=null;}
const controller=createController(storage),court=new CourtRenderer();
let v=null,page='dashboard',selected=null,detailTab='profile',compare=new Set(),filter='all',sort='observed',historyFilter='',historyYear='all';
let playing=false,timer=null,speed=DEFAULT_WATCH_SPEED,grid=false,autoMatches=false,toastTimer=null,draftStarters=null,opponent='s1';
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(text,action,attrs='',className='')=>`<button type="button" data-action="${action}" ${attrs} class="${className}">${text}</button>`;
const badge=(text,kind='')=>`<span class="badge ${kind}">${escape(text)}</span>`;
const options=(items,value)=>Object.entries(items).map(([id,label])=>`<option value="${escape(id)}" ${id===value?'selected':''}>${escape(typeof label==='string'?label:label.name)}</option>`).join('');
const metric=(label,value,sub='')=>`<div class="metric"><span>${label}</span><strong>${value}</strong><small>${sub}</small></div>`;
const dateLabel=date=>date?.replaceAll('-',' / ')||'—';
const empty=(title,text)=>`<div class="empty"><strong>${title}</strong><p>${text}</p></div>`;
const playerName=p=>`${portrait(p.portraitSeed,escape(p.name))}<span><strong>${escape(p.name)}</strong><small>${p.position} · ${p.stage==='middleSchool'?'中学3年':p.stage==='alumni'?`${p.graduationYear}年卒`:p.stage==='outside'?'地域外':`${p.grade}年生`}</small></span>`;
const stars=r=>r?`${'★'.repeat(r.potential[0])} 〜 ${'★'.repeat(r.potential[1])}`:'未評価';
const phaseLabel={treatment:'治療中',rehab:'リハビリ',restricted:'制限付き復帰'};
function toast(message,error=false) {
  toastBox.textContent=message;toastBox.className=error?'visible error':'visible';clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastBox.className='',5000);
}
function persist(silent=true) {
  try {controller.save();if(!silent)toast('このブラウザにセーブしました。');return true;}
  catch {toast('ブラウザへの保存に失敗しました。「JSON保存」でファイルを書き出してください。',true);return false;}
}
function dispatch(type,args={},save=true) {
  try {v=controller.dispatch(type,args);if(save)persist();render();return true;}
  catch(error){stopPlayback();toast(error.message,true);return false;}
}
function stopPlayback(){playing=false;clearTimeout(timer);timer=null;}
function play() {
  if(!v.match||v.match.finished)return;
  if(playing){stopPlayback();render();return;}
  if(v.match.break)controller.dispatch('matchResume');
  playing=true;v=controller.view();render();
  const tick=()=>{
    try {
      v=controller.dispatch('matchStep');
      if(v.match.finished||v.match.break){stopPlayback();persist();}
      render();
      if(playing)timer=setTimeout(tick,watchDelay(v.match,speed));
    }catch(e){stopPlayback();toast(e.message,true);render();}
  };timer=setTimeout(tick,speed);
}
function title(k){return {dashboard:['Dashboard','監督室'],team:['Team / Player','チーム'],scouting:['Scouting','スカウト'],training:['Training','練習'],match:['Match','試合'],history:['History','学校史']}[k];}
function renderStart() {
  court.detach();
  app.innerHTML=`<main class="start"><section class="start-art"><div class="brand">AOBA<br><span>BASKETBALL CLUB</span></div><div class="court-art"><div></div></div><div class="start-copy"><p class="eyebrow">HIGH SCHOOL COACH SIMULATION</p><h1>あの選手の3年間を、<br>あなたの記憶に。</h1><p>まだ知られていない才能に出会い、コートに送り出す。<br>卒業の日まで続く、高校バスケットボール部の物語。</p></div><small>PLAYABLE PROTOTYPE · SPEC v0.55</small></section>
    <section class="start-form"><span class="eyebrow">NEW SEASON, NEW STORIES</span><h2>監督として就任する</h2><p>2026年4月。15人の部員が、あなたを待っています。</p>
    <form id="new-game"><label>高校名<input name="school" value="青葉高校" maxlength="30" required></label><label>世界のseed<input name="seed" value="aoba-2026" maxlength="60" required></label><small>同じseedと同じ操作から、同じ世界と結果を再現します。</small><button class="primary large" type="submit">新しい物語を始める <span>→</span></button></form>
    <div class="start-secondary">${button('セーブから再開','load',controller.hasSaved()?'':'disabled')}${button('JSONから再開','import')}</div>
    <div class="howto"><strong>最初の一歩</strong><ol><li>チームで選手とスタメンを見る</li><li>練習方針を決め、スカウトへ出かける</li><li>日付を進め、試合で采配する</li><li>翌春の新入生を迎え、卒業まで見届ける</li></ol><p>最初に出会う中学生の卒業は2030年3月。日付スキップで、4年間を短時間でも体験できます。</p></div>
    <small>端末内に保存 · クラウド不要 · 架空の学校・選手</small></section></main>`;
}
function render() {
  if(!v){renderStart();return;}
  const labels=title(page),inMatch=v.match&&!v.match.finished;
  const scroll=document.querySelector('main.main')?.scrollTop||0;
  const detailScroll=document.querySelector('.detail-body')?.scrollTop||0;
  app.innerHTML=`<div class="shell"><aside class="sidebar"><a href="#" class="brand" data-action="nav" data-page="dashboard">AOBA<span>COACH'S JOURNAL</span></a><div class="school-label">${escape(v.school.name)}<small>${escape(v.school.reputation)}</small></div>
    <nav aria-label="主要画面">${['dashboard','team','scouting','training','match','history'].map((k,i)=>button(`<span class="nav-no">0${i+1}</span><span>${title(k)[1]}<small>${title(k)[0]}</small></span>${k==='match'&&v.nextFixture?'<i class="dot"></i>':''}`,'nav',`data-page="${k}" aria-current="${page===k?'page':'false'}"`,page===k?'active':'')).join('')}</nav>
    <div class="sidebar-bottom"><span class="season-number">${v.season}<small>SEASON ${v.season-2025}</small></span><p>出会い、育て、送り出す。</p>${button('操作ガイド','help')}${button('タイトルへ','title')}</div></aside>
    <main class="main"><header class="topbar"><div><p class="eyebrow">${labels[0]}</p><h1>${labels[1]}</h1></div><div class="save-controls">${button('セーブ','save')}${button('ロード','load')}${button('JSON保存','export')}${button('JSON読込','import')}</div></header>
    <section class="datebar"><div class="date"><small>現在の日付</small><strong>${dateLabel(v.date)}</strong></div><div class="advance"><label class="check"><input type="checkbox" data-change="autoMatches" ${autoMatches?'checked':''} ${inMatch?'disabled':''}>公式戦を自動采配</label>${button('＋1日','advance',`data-days="1" ${inMatch?'disabled':''}`)}${button('＋7日','advance',`data-days="7" ${inMatch?'disabled':''}`)}${button('＋30日','advance',`data-days="30" ${inMatch?'disabled':''}`)}${button('次年度へ →','advanceYear',inMatch?'disabled':'','primary')}</div></section>
    <div class="notice" role="status"><span>連絡</span>${escape(v.message)}</div>
    <div id="page-content">${({dashboard:dashboard,team:team,scouting:scouting,training:training,match:match,history:history})[page]()}</div>
    <footer>青葉のコート · ローカルプロトタイプ <span>seed: ${escape(v.seed)} · 能力は観察に基づく推定</span></footer></main>${selected?detail():''}</div>`;
  if(page==='match'&&v.match)court.attach(document.querySelector('#court'),v.match,grid,Math.min(speed,1200));else court.detach();
  if(document.querySelector('main.main'))document.querySelector('main.main').scrollTop=scroll;
  if(document.querySelector('.detail-body'))document.querySelector('.detail-body').scrollTop=detailScroll;
}
function dashboard() {
  const next=v.fixtures.filter(f=>f.status==='scheduled'&&f.date>=v.date).sort((a,b)=>a.date.localeCompare(b.date))[0];
  const seniors=v.roster.filter(p=>p.grade===3),available=v.roster.filter(p=>p.available).length;
  return `<section class="hero"><div><p class="eyebrow">THE NEXT CHAPTER</p><h2>${v.date.slice(5,7)==='03'?'このチームで過ごす、最後の春。':'今日の選択が、3年後のチームをつくる。'}</h2><p>${escape(v.school.name)} · ${v.season}年度<br>${seniors.length}人の3年生と、次の世代をつなぐシーズン。</p><div class="actions">${button('選手たちを見る →','nav','data-page="team"','light')}${button('次の才能に会いに行く','nav','data-page="scouting"','ghost-light')}</div></div><div class="hero-emblem"><span>青葉</span><strong>${String(v.season-2025).padStart(2,'0')}</strong><small>SEASON</small></div></section>
    <div class="metrics">${metric('部員',`${v.roster.length}<em>名</em>`,`出場可能 ${available}名`)}${metric('次年度の入部予定',`${v.school.plannedIncoming}<em>名</em>`,`勧誘内諾 ${v.school.committed} / ${v.school.recruitCap}枠`)}${metric('今月の視察',`${v.scouting.tokens}<em>回</em>`,'翌月に2回補充')}${metric('卒業生',`${v.alumni.length}<em>名</em>`,'思い出を学校史に保存')}</div>
    <div class="two-col"><section class="panel"><div class="section-head"><h2>次のコートへ</h2>${badge('SCHEDULE')}</div>${next?`<p class="eyebrow">${escape(next.competition)} · ${escape(next.round)}</p><div class="fixture"><strong>${dateLabel(next.date)}</strong><h3>vs ${escape(next.opponent)}</h3>${badge(daysBetween(v.date,next.date)===0?'本日':`あと${daysBetween(v.date,next.date)}日`,'warm')}</div>${button(daysBetween(v.date,next.date)===0?'試合の準備へ →':'Matchでチームを整える →','nav','data-page="match"','primary')}`:empty('次の公式戦を待つ','大会進行に応じて日程が決まります。練習試合で新しい布陣を試しましょう。')}
    <div class="mini-plan"><span>現在の練習</span><strong>${escape(v.school.trainingName)}</strong>${button('見直す','nav','data-page="training"')}</div></section>
    <section class="panel"><div class="section-head"><h2>監督のTo-do</h2><small>${escape(v.managers[0]?.name||'チーム連絡')}</small></div>
    <ul class="tasks"><li><strong>翌春の仲間を探す</strong><span>勧誘枠は${v.school.recruitCap}名。残りは一般入部で加わります。</span>${button('スカウトへ','nav','data-page="scouting"')}</li><li><strong>疲労と復帰段階を確認する</strong><span>負傷者 ${v.roster.filter(p=>p.injury).length}名 · 疲労60以上 ${v.roster.filter(p=>p.fatigue>=60).length}名</span>${button('チームへ','nav','data-page="team"')}</li></ul>
    ${v.scouting.leads.filter(l=>!l.used&&l.daysLeft>=0).map(l=>`<div class="lead">${badge(`あと${l.daysLeft}日`,'warm')} ${escape(l.source)}からの紹介 ${button('確認','nav','data-page="scouting"')}</div>`).join('')}</section></div>
    <section class="panel"><div class="section-head"><h2>部活日誌</h2><small>新しい出来事から表示</small></div>${eventList(v.events.slice(-9).reverse())}</section>`;
}
function eventList(events) {
  return events.length?`<ul class="journal">${events.map(e=>`<li><time>${escape(e.date)}</time><span>${escape(e.text)}</span>${e.playerId?button('選手を見る','player',`data-id="${e.playerId}"`):''}</li>`).join('')}</ul>`:empty('記録はこれから','日々の練習と試合が、選手の物語になります。');
}
function starterEditor() {
  const ids=draftStarters||v.school.starters;
  return `<div class="lineup">${['PG','SG','SF','PF','C'].map((pos,i)=>`<label><span>${pos} <small>SLOT ${i+1}</small></span><select aria-label="スタメン ${pos}" data-change="starter" data-index="${i}"><option value="">選手を選択</option>${v.roster.filter(p=>p.available).map(p=>`<option value="${p.id}" ${ids[i]===p.id?'selected':''}>${escape(p.name)} · ${p.grade}年 ${p.position}</option>`).join('')}</select></label>`).join('')}</div><div class="actions">${button('スタメンを保存','saveStarters','','primary')}${button('コーチに編成を一任','autoLineup')}<small>ポジションは目安。異なる5名を選んでください。</small></div>`;
}
function team() {
  return `<section class="panel"><div class="section-head"><div><p class="eyebrow">STARTING FIVE</p><h2>コートに送り出す5人</h2></div>${badge(`${v.roster.filter(p=>p.available).length}名が出場可能`)}</div>${starterEditor()}</section>
    <section class="panel"><div class="section-head"><h2>ロスター</h2><small>名前から選手詳細・成長履歴を開く</small></div><div class="table-scroll"><table><thead><tr><th>選手</th><th>体格</th><th>3P 推定</th><th>パス 推定</th><th>守備 推定</th><th>調子 / 疲労</th><th>状態</th></tr></thead><tbody>${v.roster.map(p=>`<tr><td><button class="person" data-action="player" data-id="${p.id}">${playerName(p)}</button></td><td>${p.height} cm<small>${p.weight} kg</small></td><td>${escape(p.report?.estimates.three||'未評価')}</td><td>${escape(p.report?.estimates.passing||'未評価')}</td><td>${escape(p.report?.estimates.perimeter||'未評価')}</td><td>${escape(p.condition)}<div class="fatigue"><i style="width:${p.fatigue}%"></i></div><small>疲労 ${p.fatigue}</small></td><td>${p.injury?badge(phaseLabel[p.injury.phase],'danger'):v.school.starters.includes(p.id)?badge('スタメン','warm'):badge('ベンチ')}</td></tr>`).join('')}</tbody></table></div></section>`;
}
function scouting() {
  let candidates=[...v.candidates];
  if(POSITIONS.includes(filter))candidates=candidates.filter(p=>p.position===filter);
  if(filter==='shortlist')candidates=candidates.filter(p=>p.recruiting.shortlisted);
  if(filter==='reobserve')candidates=candidates.filter(p=>p.recruiting.needsReobservation);
  if(sort==='height')candidates.sort((a,b)=>b.height-a.height);
  else if(sort==='potential')candidates.sort((a,b)=>b.report.potential[1]-a.report.potential[1]);
  else candidates.sort((a,b)=>(b.recruiting.lastObserved||'').localeCompare(a.recruiting.lastObserved||''));
  const result=v.scouting.lastResult;
  return `<div class="metrics">${metric('定期視察',`${v.scouting.tokens}<em>回</em>`,'今月の残り / 月2回')}${metric('勧誘内諾',`${v.school.committed} / ${v.school.recruitCap}`,'翌年度の直接勧誘枠')}${metric('通常新入生予定',`${v.school.plannedIncoming}<em>名</em>`,'年度開始時に確定')}${metric('発見済み候補',`${v.candidates.length}<em>名</em>`,'同一年度の中学3年生')}</div>
    <section class="panel"><div class="section-head"><h2>視察先を選ぶ</h2><small>情報網：${v.school.network} · 評価精度：${v.school.quality}</small></div><div class="destinations">${v.scouting.destinations.map(d=>`<article><span class="eyebrow">SCOUTING VISIT</span><h3>${d.name}</h3><p>${d.text}</p>${button('視察する →','scout',`data-destination="${d.id}" ${v.scouting.tokens<1?'disabled':''}`,'primary')}</article>`).join('')}</div>
    ${v.scouting.leads.length?`<h3 class="subheading">期限付きの紹介</h3><div class="lead-list">${v.scouting.leads.map(l=>`<div class="lead"><span><strong>${escape(l.source)}</strong><small>${l.expires}まで</small></span>${badge(l.used?'視察済み':l.daysLeft<0?'期限切れ':`残り${l.daysLeft}日`,l.daysLeft>=0&&!l.used?'warm':'')}${button('紹介を訪ねる','lead',`data-id="${l.id}" ${l.used||l.daysLeft<0?'disabled':''}`)}</div>`).join('')}</div>`:''}</section>
    ${result?`<div class="result-context"><strong>${escape(result.context)}</strong><span>${result.date} · ${result.region} · ${result.games}試合観察</span><span>新規 ${result.newly} / 再観察 ${result.reobserved} / 評価更新 ${result.updated}</span></div>`:''}
    <section class="panel"><div class="section-head"><h2>候補者一覧 <small>${candidates.length}名</small></h2><div class="filters"><label>絞込<select data-change="candidateFilter" aria-label="候補の絞り込み">${options({all:'すべて',shortlist:'重点候補',reobserve:'要再観察',...Object.fromEntries(POSITIONS.map(p=>[p,p]))},filter)}</select></label><label>並び順<select data-change="candidateSort" aria-label="候補の並び順">${options({observed:'最終視察日',height:'現在身長',potential:'Potential推定上限'},sort)}</select></label>${button(`比較する (${compare.size}/3)`,'compare',compare.size<2?'disabled':'')}</div></div>
    ${candidates.length?`<div class="candidate-grid">${candidates.map(p=>`<article class="candidate ${compare.has(p.id)?'selected':''}"><div class="candidate-top"><button class="person" data-action="player" data-id="${p.id}">${playerName(p)}</button><label class="compare-check"><input type="checkbox" data-change="compare" data-id="${p.id}" ${compare.has(p.id)?'checked':''} aria-label="${escape(p.name)}を比較">比較</label></div><div class="candidate-facts"><strong>${p.height}<small> cm</small></strong><span>${escape(p.previousTeam)}<small>${escape(p.recruiting.source)}</small></span></div><div class="estimated-height">高校卒業時推定 ${p.report.finalHeight.join('〜')} cm</div><div class="potential"><small>Potential推定</small><strong>${stars(p.report)}</strong></div><p>${escape(p.report.strength)}</p><div class="candidate-status">${badge(p.recruiting.status,p.recruiting.status==='内諾'?'success':'')}${p.recruiting.shortlisted?badge('重点候補','warm'):''}${p.recruiting.needsReobservation?badge('要再観察'):''}<small>観察${p.recruiting.observations}回</small></div>${button('評価・勧誘を開く →','player',`data-id="${p.id}"`,'full')}</article>`).join('')}</div>`:empty('まだ出会っていない才能を探そう','上の視察先から候補を発見すると、自動でここに登録されます。')}
    </section>`;
}
function training() {
  return `<section class="panel"><div class="section-head"><div><p class="eyebrow">BUILD YOUR IDENTITY</p><h2>何を積み重ねるチームにするか</h2></div><label>練習負荷<select data-change="intensity" aria-label="練習負荷">${options({light:'軽め · 回復優先',normal:'通常',hard:'高負荷 · 怪我リスク増'},v.school.training.intensity)}</select></label></div>
    <p class="muted">方針は翌日から成長に反映されます。個別設定は選手詳細から変更できます。休養は疲労を回復します。</p><div class="training-grid">${Object.entries(TRAINING).map(([id,t])=>`<button class="training-card ${v.school.training.menu===id?'active':''}" data-action="training" data-menu="${id}"><span>${v.school.training.menu===id?'● 選択中':'○ 練習メニュー'}</span><h3>${t.name}</h3><p>${t.text}</p></button>`).join('')}</div></section>
    <section class="panel"><div class="section-head"><h2>チーム戦術と習熟</h2><small>戦術練習・実際の試合で習熟</small></div>${tacticEditor(false)}<div class="tactic-notes"><p><strong>攻撃の狙い</strong> ${OFFENSE[v.school.tactics.offense]}：${v.school.familiarity[v.school.tactics.offense]}</p><p><strong>守り方</strong> ${DEFENSE[v.school.tactics.defense]}：${v.school.familiarity[v.school.tactics.defense]}</p><small>急な戦術変更は、スペーシングや守備の判断ミスにつながります。人材・体格・技術と組み合わせて考えてください。</small></div></section>
    <section class="panel"><h2>育成を見届ける</h2><p>出場経験は実際の出場時間とプレー関与から蓄積します。個人の成長速度・得意分野・調子・疲労・怪我により、同じ練習でも伸び方が変わります。</p><div class="mini-roster">${v.roster.map(p=>`<button class="person" data-action="player" data-id="${p.id}">${playerName(p)}<span class="training-label">${p.training==='team'?'チーム方針':TRAINING[p.training].name}</span></button>`).join('')}</div></section>`;
}
function tacticEditor(live) {
  const t=live?v.match.tactics[0]:v.school.tactics;
  const disabled=live&&(!v.match.break||v.match.finished);
  return `<div class="tactic-editor"><label>攻撃<select id="offense-select" ${disabled?'disabled':''}>${options(OFFENSE,t.offense)}</select></label><label>守備<select id="defense-select" ${disabled?'disabled':''}>${options(DEFENSE,t.defense)}</select></label>${button('戦術を適用',live?'matchTactics':'tactics',disabled?'disabled':'','primary')}</div>`;
}
function boxScore(players) {
  return `<div class="table-scroll"><table class="box-score"><thead><tr><th>選手</th><th>MIN</th><th>PTS</th><th>REB</th><th>AST</th><th>STL</th><th>TO</th><th>FG</th><th>3P</th><th>FT</th><th>PF</th></tr></thead><tbody>${players.map(p=>{const st=p.stats||p;return `<tr><td>${escape(p.name||p.id)}</td><td>${st.minutes??(st.seconds/60).toFixed(1)}</td><td><strong>${st.points}</strong></td><td>${st.rebounds}</td><td>${st.assists}</td><td>${st.steals}</td><td>${st.turnovers}</td><td>${st.fgm}/${st.fga}</td><td>${st.tpm}/${st.tpa}</td><td>${st.ftm}/${st.fta}</td><td>${st.fouls}</td></tr>`;}).join('')}</tbody></table></div>`;
}
function match() {
  const m=v.match;
  if(!m)return `<section class="match-lobby"><div><p class="eyebrow">GAME DAY</p><h2>ここで、積み重ねた日々を試す。</h2><p>選手を直接操作せず、スタメン・戦術・交代でチームを導きます。</p></div><div class="match-entry">${v.nextFixture?`<h3>${escape(v.nextFixture.competition)} ${escape(v.nextFixture.round)}</h3>${button('公式戦を始める →','scheduledMatch','','primary large')}`:`<h3>練習試合を組む</h3><label>対戦校<select data-change="opponent">${options(Object.fromEntries(v.opponents.map(t=>[t.id,t.name])),opponent)}</select></label>${button(v.scrimmageWait?`あと${v.scrimmageWait}日で開催可能`:'練習試合を始める →','scrimmage',v.scrimmageWait?'disabled':'','primary large')}`}<small>練習試合は7日ごと。疲労と出場経験が残ります。</small></div></section>
    <section class="panel"><h2>試合前の編成</h2>${starterEditor()}</section><section class="panel"><h2>試合前の戦術</h2>${tacticEditor(false)}</section>
    <section class="panel"><h2>今後の公式戦</h2>${v.fixtures.filter(f=>f.status==='scheduled').length?`<ul class="journal">${v.fixtures.filter(f=>f.status==='scheduled').map(f=>`<li><time>${f.date}</time><span>${f.competition} ${f.round} · vs ${escape(f.opponent)}</span></li>`).join('')}</ul>`:empty('大会進行待ち','地区大会の結果により、県大会・全国招待大会への出場が決まります。')}</section>`;
  const onCourt=m.players.filter(p=>m.lineups[0].includes(p.id)),bench=m.players.filter(p=>p.schoolId===v.school.id&&!m.lineups[0].includes(p.id));
  const period=m.quarter>4?`OT${m.quarter-4}`:`Q${m.quarter}`;
  const situation=matchSituation(m);
  const time=`${Math.floor(m.secondsLeft/60)}:${String(m.secondsLeft%60).padStart(2,'0')}`;
  return `<section class="match-panel"><div class="scoreboard"><div class="team-score"><span class="home-dot"></span><strong>${escape(m.schools[0].name)}</strong><b>${m.score[0]}</b></div><div class="clock"><span>${m.finished?'FINAL':period}</span><strong>${m.finished?'試合終了':time}</strong><small>${escape(m.competition)}</small></div><div class="team-score away"><b>${m.score[1]}</b><strong>${escape(m.schools[1].name)}</strong><span class="away-dot"></span></div></div>
    <div class="match-controls">${button(m.finished?'終了':playing?'一時停止':m.break?'指示を終えて再開':'観戦を再開','play',m.finished?'disabled':'','primary')}${button('1アクション','step',m.finished?'disabled':'')}${button(`タイムアウト (${m.timeouts[0]})`,'timeout',m.finished||m.break||!m.timeouts[0]?'disabled':'')}${button('試合終了まで進める','finish',m.finished?'disabled':'')}
    <label>表示速度<select data-change="speed">${options(WATCH_SPEEDS,String(speed))}</select></label><label class="check"><input type="checkbox" data-change="grid" ${grid?'checked':''}>ゾーン表示</label></div>
    <div class="attack-guide"><strong>自校（黄） ${situation.ownRight?'右のゴールへ →':'← 左のゴールへ'}</strong><span>相手（青） ${situation.ownRight?'← 左へ攻撃':'右へ攻撃 →'}</span></div>
    <div class="live-situation"><strong>${escape(situation.possession)}</strong><span>${escape(situation.status)} · ボール：${escape(situation.holder)}</span></div>
    <div class="play-announcement ${situation.result?.type||''}" role="status" aria-live="polite"><small>${escape(situation.resultTeam||'現在のプレー')}</small><strong>${escape(situation.headline)}</strong><p>${escape(situation.detail)}</p></div>
    <div class="court-wrap"><canvas id="court" aria-label="10選手の2Dコート表示。白い輪がボール保持者、選手の下のバーが体力目安。"></canvas><div class="court-status">${badge(m.finished?'試合終了':m.break?m.breakReason:playing?'LIVE':'観戦を一時停止','warm')}<span>SHOT CLOCK <strong>${m.shotClock}</strong></span></div></div>
</section>
    <section class="court-energy"><div class="section-head"><h2>出場中の5人 · 自校</h2><small>体力目安＝100−疲労 ／ 40以下は交代を検討</small></div><div class="energy-lineup">${onCourt.map(p=>`<div class="energy-player ${p.fatigue>=60?'tired':''}"><strong>#${p.number} ${escape(p.name)}</strong><span>${p.position} · ${p.fatigue>=80?'消耗大':p.fatigue>=60?'疲労注意':'出場中'}</span><meter min="0" max="100" value="${100-p.fatigue}" aria-label="${escape(p.name)}の体力目安"></meter><b>体力 ${100-p.fatigue} / 100</b><small>個人ファウル ${p.stats.fouls} / 5 ${p.stats.fouls>=4?'・退場注意':''}</small></div>`).join('')}</div></section>
    ${m.finished?`<section class="result-banner"><h2>${m.score[0]>m.score[1]?'勝利。今日の経験を、次へ。':'敗戦。この試合から、何を育てるか。'}</h2><p>出場時間・スタッツ・実戦経験を記録しました。</p>${button('監督室へ戻る','closeMatch','','primary')}</section>`:''}
    <div class="two-col match-bottom"><section class="panel"><div class="section-head"><h2>ベンチからの指示</h2>${badge(m.break?'戦術変更可能':'変更はタイムアウト中')}</div>${tacticEditor(true)}
    <h3 class="subheading">選手交代</h3><p class="muted">観戦を止め、得点・ターンオーバー等のポゼッション境界か休憩中に交代できます。</p><div class="sub-editor"><label>OUT<select id="sub-out" ${m.canSubstitute?'':'disabled'}>${options(Object.fromEntries(onCourt.map(p=>[p.id,`${p.name} · 疲労${p.fatigue}`])),onCourt[0]?.id)}</select></label><label>IN<select id="sub-in" ${m.canSubstitute?'':'disabled'}>${options(Object.fromEntries(bench.filter(p=>p.available&&p.stats.fouls<5).map(p=>[p.id,`${p.name} · 疲労${p.fatigue}`])),bench.find(p=>p.available&&p.stats.fouls<5)?.id)}</select></label>${button('交代する','substitute',m.canSubstitute?'':'disabled')}</div><small>高速終了は現在の布陣で進行。クォーター間で変更して若手に出場機会を。</small></section>
    <section class="panel play-log"><div class="section-head"><h2>プレーログ</h2><small>新しいプレーから表示</small></div><ol>${m.log.slice(-10).reverse().map(e=>`<li><time>${Math.floor(e.elapsed/60)}:${String(e.elapsed%60).padStart(2,'0')}</time><span>${escape(e.text)}</span></li>`).join('')}</ol></section></div>
    <section class="panel"><h2>${escape(m.schools[0].name)} · スタッツ</h2>${boxScore(m.players.filter(p=>p.schoolId===v.school.id))}<h2 class="subheading">${escape(m.schools[1].name)} · スタッツ</h2>${boxScore(m.players.filter(p=>p.schoolId!==v.school.id))}</section>`;
}
function history() {
  const alumni=v.alumni.filter(p=>(historyYear==='all'||String(p.graduationYear)===historyYear)&&(!historyFilter||p.name.includes(historyFilter)));
  return `<section class="history-intro"><p class="eyebrow">THE PLAYERS WE REMEMBER</p><h2>背番号の先に、残る名前。</h2><p>出会った日、初めての試合、卒業の日。あなたが育てた選手の足跡です。</p></section>
    <section class="panel"><div class="section-head"><h2>卒業生アルバム <small>${v.alumni.length}名</small></h2><div class="filters"><label>名前<input data-change="historySearch" aria-label="卒業生を検索" value="${escape(historyFilter)}" placeholder="名前で探す"></label><label>卒業年<select data-change="historyYear">${options({all:'すべて',...Object.fromEntries([...new Set(v.alumni.map(p=>p.graduationYear))].map(y=>[y,`${y}年卒`]))},historyYear)}</select></label></div></div>
    ${alumni.length?`<div class="alumni-grid">${alumni.map(p=>`<button class="alumni-card" data-action="player" data-id="${p.id}">${portrait(p.portraitSeed,escape(p.name))}<span class="eyebrow">CLASS OF ${p.graduationYear}</span><h3>${escape(p.name)}</h3><p>${p.entryYear}–${p.graduationYear} · ${p.position}</p><div><strong>${p.career.points}</strong><small>通算得点</small><strong>${p.career.games}</strong><small>出場試合</small></div><small>${escape(p.destination)}</small><span class="album-link">3年間の記録を開く →</span></button>`).join('')}</div>`:empty('最初の卒業の日を待つ','3月25日に卒業生の記録がここへ残ります。')}
    </section><section class="panel"><div class="section-head"><h2>大会の歩み</h2><small>地区 → 県 → 全国招待</small></div>${v.tournaments.length?`<div class="tournament-grid">${[...v.tournaments].reverse().map(t=>`<details><summary><span>${t.season} ${t.name}</span>${badge(t.winner?`優勝 ${t.winner}`:'開催中 / 開催予定')}</summary><ul class="bracket">${t.rounds.map(r=>`<li><small>${r.date} · ${r.round}</small><span>${r.teams.map(escape).join(' vs ')}</span><strong>${r.winner?`勝者：${escape(r.winner)}`:'未実施'}</strong></li>`).join('')}</ul></details>`).join('')}</div>`:''}</section>
    <section class="panel"><h2>試合記録</h2>${v.results.length?`<div class="results-list">${[...v.results].reverse().map(r=>`<details><summary><time>${r.date}</time><span>${escape(r.competition)}</span><strong>${r.score[0]} – ${r.score[1]}</strong><small>${r.teams.map(escape).join(' / ')}</small></summary>${r.schoolIds.map((id,i)=>`<h3>${escape(r.teams[i])}</h3>${boxScore(r.stats.filter(st=>st.schoolId===id))}`).join('')}</details>`).join('')}</div>`:empty('試合記録はまだありません','練習試合も公式戦も、選手の記録として残ります。')}</section>
    ${v.rivals.length?`<section class="panel"><h2>あのとき出会った選手</h2><p>入学を見送った候補の、その後。候補時代と同じ人物として記録を残します。</p><div class="mini-roster">${v.rivals.map(p=>`<button class="person" data-action="player" data-id="${p.id}">${playerName(p)}<small>${escape(v.opponents.find(t=>t.id===p.schoolId)?.name||p.destination||'他校')}</small></button>`).join('')}</div></section>`:''}
    <section class="panel"><h2>学校の記録</h2>${eventList([...v.history].reverse())}${v.managerHistory.length?`<h3>歴代マネージャー</h3><p>${v.managerHistory.map(m=>`${escape(m.name)}（${m.entryYear}–${m.graduationYear}）`).join('、')}</p>`:''}</section>`;
}
function allPlayers(){return v?[...v.roster,...v.candidates,...v.alumni,...v.rivals]:[];}
function detail() {
  const p=allPlayers().find(p=>p.id===selected);if(!p){selected=null;return '';}
  const mine=v.roster.some(x=>x.id===p.id),candidate=v.candidates.some(x=>x.id===p.id),r=p.report;
  return `<div class="detail-backdrop" data-action="closeDetail"></div><aside class="detail" role="dialog" aria-modal="true" aria-label="${escape(p.name)}の選手詳細"><header><p class="eyebrow">PLAYER JOURNAL</p>${button('閉じる ×','closeDetail','aria-label="選手詳細を閉じる"')}</header><div class="detail-identity">${portrait(p.portraitSeed,escape(p.name))}<div><h2>${escape(p.name)}</h2><p>${p.position} / ${p.secondary} · ${p.stage==='middleSchool'?'中学3年':p.stage==='alumni'?`${p.graduationYear}年卒業`:p.stage==='outside'?'地域外進学':`高校${p.grade}年`}</p><small>${escape(p.previousTeam)} · ${p.hand}利き</small></div></div><div class="detail-tabs">${['profile','growth','journal'].map(k=>button({profile:'評価・方針',growth:'成長・記録',journal:'日誌'}[k],'detailTab',`data-tab="${k}"`,detailTab===k?'active':'')).join('')}</div><div class="detail-body">
    ${detailTab==='profile'?`<div class="detail-measures">${metric('現在身長',`${p.height}<em>cm</em>`)}${metric('現在体重',`${p.weight}<em>kg</em>`)}</div>
    ${r?`<div class="scout-summary"><small>Potential 推定</small><strong class="stars">${stars(r)}</strong><p>高校卒業時推定身長 ${r.finalHeight.join('〜')} cm</p><p>${escape(r.strength)}</p><small>${escape(r.concern)}</small></div><h3>観察に基づく能力評価</h3><p class="muted">${r.date} · ${escape(r.context)} · 中3〜高3で共通の絶対尺度</p><dl class="skills">${Object.entries(SKILLS).map(([k,label])=>`<div><dt>${label}</dt><dd>${escape(r.estimates[k])}</dd></div>`).join('')}<div><dt>バスケットIQ</dt><dd>${escape(r.iq)}</dd></div><div><dt>メンタル</dt><dd>${escape(r.mental)}</dd></div><div><dt>怪我耐性</dt><dd>${escape(r.resistance)}</dd></div></dl>`:empty('観察記録なし','試合やスカウトで観察した情報を表示します。')}
    ${candidate?`<section class="detail-section"><h3>進路と勧誘</h3><p>${badge(p.recruiting.status)} 学校への関心：${p.recruiting.interest}</p><p>接触 ${p.recruiting.contacts}回 / 最終接触 ${p.recruiting.lastContact||'—'}</p><div class="actions">${button('もう一度観察','reobserve',`data-id="${p.id}" ${v.scouting.tokens?'':'disabled'}`)}${button('勧誘する','recruit',`data-id="${p.id}" ${['内諾','辞退'].includes(p.recruiting.status)||v.school.committed>=v.school.recruitCap?'disabled':''}`,'primary')}</div><small>勧誘は7日おき。内諾した選手は翌4月に入部します。</small><div class="actions">${button(p.recruiting.shortlisted?'★ 重点候補':'☆ 重点候補にする','flag',`data-id="${p.id}" data-flag="shortlisted"`)}${button(p.recruiting.needsReobservation?'✓ 要再観察':'要再観察にする','flag',`data-id="${p.id}" data-flag="needsReobservation"`)}</div></section>`:''}
    ${mine?`<section class="detail-section"><h3>監督の育成方針</h3><p>${badge(p.condition)} ${p.injury?badge(phaseLabel[p.injury.phase],'danger'):badge('健康','success')} 疲労 ${p.fatigue}</p><label>個別練習<select data-change="playerTraining" data-id="${p.id}">${options({team:'チーム方針に従う',...TRAINING},p.training)}</select></label><label>主な役割<select data-change="position" data-id="${p.id}">${options(Object.fromEntries(POSITIONS.map(p=>[p,p])),p.position)}</select></label>${p.injury?`<p>${p.injury.bodyPart} · ${p.injury.severity} · ${p.injury.estimate}</p>${p.injury.phase==='restricted'?`${button(p.allowRestricted?'出場許可を取り消す':'制限付き出場を許可','restricted',`data-id="${p.id}"`)}<p class="muted">出場には一時的な能力低下と復帰が遅れるリスクがあります。</p>`:''}`:''}</section>`:''}`:''}
    ${detailTab==='growth'?`<div class="detail-measures">${metric('通算得点',p.career.points)}${metric('出場試合',p.career.games)}</div><p>通算 ${p.career.minutes.toFixed(1)}分 · ${p.career.rebounds} REB · ${p.career.assists} AST · 最多${p.career.bestPoints}得点</p>${p.destination?`<p class="notice">卒業後：${escape(p.destination)}</p>`:''}<h3>身体測定の推移</h3>${p.measurements.length?`<div class="table-scroll"><table><thead><tr><th>日付</th><th>cm</th><th>kg</th><th>20m走</th><th>跳躍cm</th><th>3P/20</th><th>FT/20</th></tr></thead><tbody>${[...p.measurements].reverse().map(x=>`<tr><td>${x.date}</td><td>${x.height}</td><td>${x.weight}</td><td>${x.sprint}s</td><td>${x.jump}</td><td>${x.threeTest}</td><td>${x.ftTest}</td></tr>`).join('')}</tbody></table></div>`:empty('測定は入部後から','候補の現在の身長・体重はプロフィールで確認できます。')}
    <h3>評価の変化</h3><div class="table-scroll"><table><thead><tr><th>観察日</th><th>3P</th><th>パス</th><th>守備</th></tr></thead><tbody>${[...p.reports].reverse().map(x=>`<tr><td>${x.date}</td><td>${x.estimates.three}</td><td>${x.estimates.passing}</td><td>${x.estimates.perimeter}</td></tr>`).join('')}</tbody></table></div><h3>出場の記録</h3>${p.appearances.length?`<ul class="journal">${[...p.appearances].reverse().map(a=>`<li><time>${a.date}</time><span>${a.competition} · ${a.minutes}分 · ${a.points} PTS / ${a.rebounds} REB / ${a.assists} AST</span></li>`).join('')}</ul>`:empty('初出場を待つ','実際にコートへ立った経験がここに残ります。')}`:''}
    ${detailTab==='journal'?`<h3>この選手との日々</h3>${eventList([...p.history].reverse())}<h3>観察メモ</h3><p class="muted">視察・部内観察から自動で記録したメモです。</p>${[...p.reports].reverse().map(r=>`<article class="observation"><small>${r.date} · ${escape(r.context)}</small><p>${escape(r.note)}</p></article>`).join('')}`:''}
    </div></aside>`;
}
function showComparison() {
  const players=v.candidates.filter(p=>compare.has(p.id));
  const dialog=document.createElement('dialog');dialog.className='compare-dialog';
  const row=(label,fn)=>`<tr><th>${label}</th>${players.map(p=>`<td>${fn(p)}</td>`).join('')}</tr>`;
  dialog.innerHTML=`<div class="section-head"><div><p class="eyebrow">SCOUTING COMPARISON</p><h2>同じ未来は、ひとつもない。</h2></div><button data-close-dialog>閉じる ×</button></div><div class="table-scroll"><table><thead><tr><th>観察した情報</th>${players.map(p=>`<th>${portrait(p.portraitSeed,escape(p.name))}<h3>${escape(p.name)}</h3><small>${p.position} · ${escape(p.previousTeam)}</small></th>`).join('')}</tr></thead><tbody>
    ${row('現在身長 / 体重',p=>`${p.height}cm / ${p.weight}kg`)}${row('卒業時推定身長',p=>p.report.finalHeight.join('〜')+'cm')}${row('Potential推定',p=>stars(p.report))}${Object.entries(SKILLS).map(([k,label])=>row(label,p=>p.report.estimates[k])).join('')}${row('バスケットIQ',p=>p.report.iq)}${row('メンタル',p=>p.report.mental)}${row('怪我耐性',p=>p.report.resistance)}${row('長所',p=>escape(p.report.strength))}${row('観察回数',p=>p.recruiting.observations)}${row('進路',p=>p.recruiting.status)}</tbody></table></div><p class="muted">評価は推定です。星やレンジは将来を保証しません。</p>`;
  document.body.append(dialog);dialog.querySelector('[data-close-dialog]').onclick=()=>dialog.close();dialog.onclose=()=>dialog.remove();dialog.showModal();
}
function help() {
  const dialog=document.createElement('dialog');dialog.className='help-dialog';
  dialog.innerHTML=`<div class="section-head"><h2>監督の操作ガイド</h2><button data-close-dialog>閉じる ×</button></div><ol class="guide"><li><strong>チーム：</strong>名前を押して評価や日誌を確認。5つの枠でスタメンを選び保存します。</li><li><strong>スカウト：</strong>月2回、視察で候補を発見。再観察や最大3名比較で判断し、7日おきの勧誘で内諾を目指します。</li><li><strong>練習：</strong>チームメニュー・負荷を設定。選手詳細で個別の方針も設定できます。</li><li><strong>日付：</strong>1日・7日・30日、または次年度まで進行。通常は公式戦・卒業・入学の日に止まります。「公式戦を自動采配」を選ぶと次年度まで一括進行できます。</li><li><strong>試合：</strong>試合前に戦術を適用し再開。大きな戦術変更はタイムアウトや休憩で行います。交代はポゼッション境界で可能です。「1アクション」で交代可能な区切りまで進められます。</li><li><strong>卒業：</strong>3月25日に3年生が卒業、4月1日に進級・新入生入部。最初の中学生の卒業は2030年3月です。</li><li><strong>保存：</strong>操作後はブラウザへ自動保存。「JSON保存」でバックアップでき、別のブラウザへ引き継げます。試合途中も保存できます。</li></ol><p>負荷を高めすぎると疲労が蓄積します。初年度は休養も使い、練習試合で若手の出場機会を作ってみてください。</p>`;
  document.body.append(dialog);dialog.querySelector('[data-close-dialog]').onclick=()=>dialog.close();dialog.onclose=()=>dialog.remove();dialog.showModal();
}
app.addEventListener('submit',event=>{
  if(event.target.id!=='new-game')return;event.preventDefault();const data=new FormData(event.target);
  if(controller.hasSaved()&&!window.confirm('現在のブラウザセーブを新しいゲームで置き換えますか？ 必要ならキャンセルしてJSON保存してください。'))return;
  v=controller.start(data.get('seed'),data.get('school'));page='dashboard';selected=null;compare.clear();draftStarters=null;persist();render();
});
app.addEventListener('click',async event=>{
  const el=event.target.closest('[data-action]');if(!el)return;event.preventDefault();const a=el.dataset.action,id=el.dataset.id;
  if(a==='nav'){if(playing)stopPlayback();page=el.dataset.page;selected=null;render();return;}
  if(a==='player'){if(playing)stopPlayback();selected=id;detailTab='profile';render();return;}
  if(a==='closeDetail'){selected=null;render();return;}
  if(a==='detailTab'){detailTab=el.dataset.tab;render();return;}
  if(a==='save'){persist(false);return;}
  if(a==='load'){
    if(v&&!window.confirm('現在の状態を、ブラウザに保存された状態へ戻しますか？'))return;
    try{stopPlayback();v=controller.load();page=v.match?'match':'dashboard';selected=null;draftStarters=null;compare.clear();render();toast('セーブを読み込みました。');}catch(e){toast(e.message,true);}return;
  }
  if(a==='export') {
    try{const blob=new Blob([controller.export()],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=`aoba-${v.date}.json`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('セーブファイルを書き出しました。');}catch(e){toast(e.message,true);}return;
  }
  if(a==='import'){document.querySelector('#import-save').click();return;}
  if(a==='title'){stopPlayback();if(!persist())return;v=null;selected=null;render();return;}
  if(a==='help'){help();return;}
  if(a==='compare'){showComparison();return;}
  if(a==='play'){play();return;}
  if(a==='step'){stopPlayback();if(v.match.break)controller.dispatch('matchResume');dispatch('matchStep');return;}
  if(a==='advance'||a==='advanceYear') {
    const days=a==='advance'?Number(el.dataset.days):daysBetween(v.date,`${v.season+1}-04-01`);
    el.disabled=true;toast('日々の練習と大会を進めています…');await new Promise(resolve=>setTimeout(resolve,20));
    if(dispatch('advance',{days,autoMatches,stopMilestones:!autoMatches})){draftStarters=null;compare=new Set([...compare].filter(id=>v.candidates.some(p=>p.id===id)));render();toast(v.message);}
    return;
  }
  if(a==='scout')dispatch('scout',{destination:el.dataset.destination});
  else if(a==='lead')dispatch('scout',{leadId:id});
  else if(a==='reobserve')dispatch('scout',{playerId:id});
  else if(a==='recruit'){if(dispatch('recruit',{id}))toast(v.message);}
  else if(a==='flag')dispatch('flag',{id,flag:el.dataset.flag});
  else if(a==='training')dispatch('training',{menu:el.dataset.menu,intensity:v.school.training.intensity});
  else if(a==='saveStarters'){if(dispatch('starters',{ids:draftStarters||v.school.starters})){draftStarters=null;toast('スタメンを保存しました。');}}
  else if(a==='autoLineup'){draftStarters=null;dispatch('autoLineup');}
  else if(a==='restricted')dispatch('restricted',{id});
  else if(a==='tactics'||a==='matchTactics')dispatch(a,{offense:document.querySelector('#offense-select').value,defense:document.querySelector('#defense-select').value});
  else if(a==='scheduledMatch'||a==='scrimmage'){if(dispatch(a,{opponentId:opponent})){page='match';render();}}
  else if(a==='timeout'){stopPlayback();dispatch('timeout');}
  else if(a==='substitute'){stopPlayback();dispatch('substitute',{outId:document.querySelector('#sub-out').value,inId:document.querySelector('#sub-in').value});}
  else if(a==='finish'){stopPlayback();el.disabled=true;toast('試合終了まで進めています…');await new Promise(resolve=>setTimeout(resolve,20));dispatch('matchFinish');}
  else if(a==='closeMatch'){stopPlayback();if(dispatch('closeMatch')){page='dashboard';render();}}
});
app.addEventListener('change',event=>{
  const el=event.target,kind=el.dataset.change,id=el.dataset.id;if(!kind)return;
  if(kind==='autoMatches'){autoMatches=el.checked;return;}
  if(kind==='candidateFilter'){filter=el.value;render();}
  if(kind==='candidateSort'){sort=el.value;render();}
  if(kind==='historySearch'){historyFilter=el.value;render();}
  if(kind==='historyYear'){historyYear=el.value;render();}
  if(kind==='opponent'){opponent=el.value;return;}
  if(kind==='starter'){draftStarters=[...(draftStarters||v.school.starters)];draftStarters[Number(el.dataset.index)]=el.value;return;}
  if(kind==='compare') {
    if(el.checked&&compare.size>=3){el.checked=false;toast('比較できるのは最大3名です。',true);return;}
    if(el.checked)compare.add(id);else compare.delete(id);render();
  }
  if(kind==='intensity')dispatch('training',{menu:v.school.training.menu,intensity:el.value});
  if(kind==='playerTraining')dispatch('playerTraining',{id,menu:el.value});
  if(kind==='position')dispatch('position',{id,position:el.value});
  if(kind==='speed'){const wasPlaying=playing;stopPlayback();speed=Number(el.value);if(wasPlaying)play();else render();}
  if(kind==='grid'){grid=el.checked;render();}
});
document.querySelector('#import-save').addEventListener('change',async event=>{
  const file=event.target.files[0];if(!file)return;
  try {
    if(file.size>40*1024*1024)throw Error('セーブファイルは40MB以内にしてください。');
    const text=await file.text();stopPlayback();v=controller.load(text);persist();selected=null;compare.clear();draftStarters=null;page=v.match?'match':'dashboard';render();toast('ファイルから再開しました。');
  }catch(e){toast(e.message,true);}finally{event.target.value='';}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected){selected=null;render();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&v){stopPlayback();persist();}});
window.addEventListener('beforeunload',event=>{if(v&&!persist()){event.preventDefault();event.returnValue='';}});
render();
