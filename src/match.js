import { CONFIG, OFFENSE, DEFENSE } from './config.js';
import { random, integer, pick, weighted, clamp } from './random.js';
import { available, effective, injure, record } from './players.js';

const C=CONFIG.match;
export const zone = (x,y) => clamp(Math.round(y),0,11)*15+clamp(Math.round(x),0,14);
export const xy = z => ({x:z%15,y:Math.floor(z/15)});
const distance = (a,b) => {const p=xy(a),q=xy(b);return Math.hypot((p.x-q.x)*28/15,(p.y-q.y)*15/12);};
const skill = (s,id,k) => effective(s.players[id],k);
const decision = (s,id,k) => s.players[id].hidden.decisions[k];
const rating = p => Object.values(p.hidden.abilities).reduce((a,b)=>a+b,0)/15;
export function autoLineup(s,school) {
  const pool=school.roster.map(id=>s.players[id]).filter(available);
  const result=[];
  for(const pos of ['PG','SG','SF','PF','C']) {
    pool.sort((a,b)=>(rating(b)+(b.position===pos?17:0)-b.fatigue*.4)-(rating(a)+(a.position===pos?17:0)-a.fatigue*.4));
    if(pool.length) result.push(pool.shift().id);
  }
  return result;
}
export function usableLineup(s,school) {
  const selected=school.starters.filter(id=>school.roster.includes(id)&&available(s.players[id]));
  for(const id of autoLineup(s,school))if(!selected.includes(id))selected.push(id);
  return selected.slice(0,5);
}
function log(m,text,actorId=null,type='play',details={}) {
  m.log.push({elapsed:m.elapsed,quarter:m.quarter,text,actorId,type,...details});
  if(m.log.length>160)m.log.shift();
}
const attacksRight = (m,side) => (side===0) !== (m.quarter>=3);
const attackZone = (m,side,x,y) => zone(attacksRight(m,side)?x:14-x,y);
function reaction(m,id,type) { m.reactions.push({playerId:id,type,startedAt:m.elapsed,duration:3}); }
function initializeSpatial(m) {
  const previous=m.spatial||{};
  m.spatial={};
  m.lineups.forEach((ids,side)=>ids.forEach((id,i)=>{
    m.spatial[id]=previous[id]||{zone:zone(side===0?5:9,1+i*2),target:zone(side===0?5:9,1+i*2),intent:'配置',assignment:m.lineups[1-side][i],delay:0};
    m.spatial[id].assignment=m.lineups[1-side][i];
  }));
}
function emptyStats(id) {return {id,seconds:0,points:0,rebounds:0,assists:0,steals:0,turnovers:0,fgm:0,fga:0,tpm:0,tpa:0,ftm:0,fta:0,fouls:0,involvement:0};}
export function createMatch(s,homeId,awayId,competition='練習試合',fixtureId=null) {
  const schools=[s.schools.find(t=>t.id===homeId),s.schools.find(t=>t.id===awayId)];
  const m={id:`m${s.nextId++}`,date:s.date,fixtureId,competition,schoolIds:[homeId,awayId],
    elapsed:0,quarter:1,periodEnd:CONFIG.quarterSeconds,score:[0,0],shotClock:CONFIG.shotClock,
    possession:random(s)<.5?0:1,phase:'outlet',action:null,ball:null,log:[],reactions:[],spatial:{},
    lineups:schools.map(t=>usableLineup(s,t)),tactics:schools.map(t=>({...t.tactics})),
    timeouts:[C.timeoutCount,C.timeoutCount],break:true,breakReason:'試合前',finished:false,recorded:false,
    stats:Object.fromEntries(schools.flatMap(t=>t.roster).map(id=>[id,emptyStats(id)])),seed:s.rng,
    teamFouls:[0,0],overtimes:0,autoRotation:false,lastPasser:null,
  };
  initializeSpatial(m);
  if(m.lineups.some(ids=>ids.length<5)) {
    const loser=m.lineups[0].length<5?0:1;
    m.score[1-loser]=20;m.finished=true;m.forfeit=true;
    log(m,`${schools[loser].name}は出場可能選手が5人未満のため棄権。`);
  } else log(m,`${schools[0].name} 対 ${schools[1].name}。監督の指示を待っています。`);
  return m;
}
function move(s,m,dt) {
  for(const [id,sp] of Object.entries(m.spatial)) {
    if(sp.delay>0) {sp.delay=Math.max(0,sp.delay-dt);continue;}
    const p=xy(sp.zone),q=xy(sp.target);
    const speed=C.movementBase+skill(s,id,'speed')*C.movementSkill+skill(s,id,'acceleration')*.008;
    const steps=Math.max(1,Math.round(speed*dt/2.5));
    let x=p.x,y=p.y;
    for(let n=0;n<steps;n++) {
      if(Math.abs(q.x-x)>=Math.abs(q.y-y))x+=Math.sign(q.x-x);else y+=Math.sign(q.y-y);
    }
    sp.zone=zone(x,y);
  }
}
function setTarget(m,id,z,intent) { if(m.spatial[id]) {m.spatial[id].target=z;m.spatial[id].intent=intent;} }
function shape(s,m) {
  const side=m.possession, off=m.lineups[side],def=m.lineups[1-side];
  const scheme=m.tactics[1-side].defense;
  const spots=m.tactics[side].offense==='inside'?[[10,5],[11,1],[11,10],[13,3],[13,7]]:[[10,5],[10,1],[10,10],[12,2],[13,7]];
  const zoneSpots=scheme==='zone23'?[[10,3],[10,8],[13,2],[13,6],[13,9]]:[[10,2],[10,6],[10,9],[13,4],[13,8]];
  off.forEach((id,i)=>{
    let [x,y]=spots[i];
    if(random(s)>decision(s,id,'spacing')/100+.3) {y=clamp(y+integer(s,-2,2),0,11);reaction(m,id,'spacing');}
    setTarget(m,id,attackZone(m,side,x,y),'スペーシング');
  });
  def.forEach((id,i)=>{
    const z=scheme==='man'?m.spatial[off[i]].target:attackZone(m,side,...zoneSpots[i]);
    const at=xy(z),toward=attacksRight(m,side)?1:-1;
    setTarget(m,id,zone(at.x+toward,at.y),'担当を守る');
    if(random(s)>decision(s,id,'rotation')/100+.30) {m.spatial[id].delay=3;reaction(m,id,'lateRecover');}
  });
}
function startPossession(s,m) {
  const side=m.possession, ids=m.lineups[side];
  m.shotClock=CONFIG.shotClock;m.lastPasser=null;
  m.ball=weighted(s,ids,id=>skill(s,id,'handling')+(s.players[id].position==='PG'?45:0));
  const offense=m.tactics[side].offense;
  m.action={type:offense,handler:m.ball,screener:weighted(s,ids.filter(id=>id!==m.ball),id=>skill(s,id,'strength')+s.players[id].height*.2)};
  shape(s,m);
  if(offense==='transition') {
    for(const id of ids)setTarget(m,id,attackZone(m,side,id===m.ball?12:integer(s,10,13),xy(m.spatial[id].target).y),'速攻レーン');
    for(const id of m.lineups[1-side]) {m.spatial[id].intent='スプリントバック';if(random(s)>decision(s,id,'rotation')/100+.25){m.spatial[id].delay=3;reaction(m,id,'lateHelp');}}
  }
  log(m,`${s.players[m.ball].name}へアウトレット。${OFFENSE[offense]}を展開。`,m.ball,'outlet');
  m.phase='setup';
}
function screen(s,m) {
  const {handler,screener}=m.action;
  const def=m.lineups[1-m.possession];
  const marker=def[m.lineups[m.possession].indexOf(handler)];
  const z=xy(m.spatial[handler].target);
  setTarget(m,screener,zone(z.x,z.y+1),'スクリーンへ接近');
  m.action.defender=marker;
  log(m,`${s.players[screener].name}が${s.players[handler].name}の横へスクリーンに向かう。`,screener,'screenApproach');
  m.phase='screen';
}
function screenSet(s,m) {
  const {handler,screener,defender}=m.action;
  const near=distance(m.spatial[screener].zone,m.spatial[handler].zone)<4.5;
  m.action.screenSet=near;
  if(near) {
    const avoid=random(s)<decision(s,defender,'screenCoverage')/125;
    if(!avoid){m.spatial[defender].delay=C.screenDelay;reaction(m,defender,'screenHit');}
    log(m,`${s.players[screener].name}がスクリーンをセット。${s.players[defender].name}は${avoid?'回避して追走':'接触して一歩遅れる'}。`,defender,'screenSet');
  } else log(m,`${s.players[screener].name}のスクリーンが間に合わず、展開を作り直す。`,screener,'screenMiss');
  setTarget(m,handler,attackZone(m,m.possession,12,6),'スクリーンを使う');
  m.phase='roll';
}
function roll(s,m) {
  const {screener}=m.action,side=m.possession;
  const pop=skill(s,screener,'three')>skill(s,screener,'finishing')&&random(s)<.6;
  setTarget(m,screener,attackZone(m,side,pop?10:13,pop?2:6),pop?'ポップ':'ロール');
  const helpers=m.lineups[1-side].filter(id=>id!==m.action.defender);
  const helper=weighted(s,helpers,id=>decision(s,id,'help'));
  const late=random(s)>decision(s,helper,'help')/100+.2;
  const over=random(s)>decision(s,helper,'closeout')/100+.35;
  setTarget(m,helper,attackZone(m,side,over?12:13,over?5:6),late?'ヘルプ遅れ':over?'寄りすぎ':'ヘルプ');
  if(late)m.spatial[helper].delay=3;
  reaction(m,helper,late?'lateHelp':over?'overCommit':'helpCommit');
  log(m,`${s.players[screener].name}が${pop?'ポップ':'ロール'}。${s.players[helper].name}が${late?'遅れてヘルプ':over?'深く寄りすぎる':'ヘルプへ踏み込む'}。`,screener,'roll');
  m.phase='decision';
}
function nearestDefender(m,id) {
  return [...m.lineups[1-m.possession]].sort((a,b)=>distance(m.spatial[a].zone,m.spatial[id].zone)-distance(m.spatial[b].zone,m.spatial[id].zone))[0];
}
function chooseAction(s,m) {
  const side=m.possession,off=m.lineups[side],ball=m.ball;
  const plan=m.tactics[side].offense;
  const school=s.schools.find(t=>t.id===m.schoolIds[side]);
  const mistake=random(s)<(1-school.familiarity[plan])*C.familiarityError;
  let target=ball;
  if(!mistake && random(s)<decision(s,ball,'passDecision')/100+.15) {
    target=weighted(s,off,id=>{
      const nearest=nearestDefender(m,id),space=distance(m.spatial[id].zone,m.spatial[nearest].zone);
      return 1+space*12+(plan==='three'?skill(s,id,'three')*.8:plan==='inside'?skill(s,id,'finishing')+s.players[id].height*.12:plan==='pnr'&&id===m.action.screener?55:skill(s,id,'midrange')*.5);
    });
  }
  const defender=nearestDefender(m,ball);
  const pressure=distance(m.spatial[ball].zone,m.spatial[defender].zone)<2.5;
  const turnover=clamp(C.baseTurnover+(pressure?.09:0)+(mistake?.12:0)+(skill(s,defender,'perimeter')-skill(s,ball,target===ball?'handling':'passing'))*.0015,.025,.35);
  m.stats[ball].involvement++;
  if(random(s)<turnover) {
    m.stats[ball].turnovers++;m.stats[defender].steals++;
    log(m,`${s.players[ball].name}の${target===ball?'ドリブル':'パス'}を${s.players[defender].name}が奪う。`,defender,'turnover');
    switchPossession(m);return;
  }
  if(target!==ball) {
    m.lastPasser=ball;m.ball=target;
    log(m,`${s.players[ball].name}から${s.players[target].name}へ${plan==='pnr'?'展開のパス':'パス'}。`,target,'pass');
  }
  const shotDecision=decision(s,target,'shotSelection');
  const wantThree=plan==='three'? .78 : plan==='inside'?.08:plan==='pnr'?.26:.35;
  const three=random(s)<wantThree;
  const intelligent=random(s)<shotDecision/110;
  const lane=three?pick(s,[1,10]):integer(s,4,7);
  setTarget(m,target,attackZone(m,side,three?10:13,lane),three?'3P位置へ':'ゴールへアタック');
  const mark=nearestDefender(m,target);
  if(intelligent && !three && random(s)<decision(s,target,'driveDecision')/120) {
    const wrong=random(s)>decision(s,mark,'closeout')/100+.2;
    if(wrong) {m.spatial[mark].delay=3;reaction(m,mark,'wrongStep');}
    else setTarget(m,mark,m.spatial[target].target,'ドライブ対応');
  }
  m.action.shooter=target;m.action.three=three;m.action.rushed=!intelligent;
  m.phase='shot';
}
function shoot(s,m) {
  const id=m.ball,side=m.possession,defender=nearestDefender(m,id);
  const z=m.spatial[id].zone,basket=attackZone(m,side,13,5.5);
  const meters=distance(z,basket);
  const three=m.action.three&&meters>=5.5;
  const ability=skill(s,id,three?'three':meters>4?'midrange':'finishing');
  const contest=clamp(1-distance(z,m.spatial[defender].zone)/4,0,1);
  const defenderAbility=skill(s,defender,three?'perimeter':'interior');
  const contact=(skill(s,id,'strength')-skill(s,defender,'strength'))*.001;
  const reach=(s.players[id].height-s.players[defender].height)*.002+(skill(s,id,'jumping')-skill(s,defender,'jumping'))*.001;
  const pressure=m.elapsed>2100&&Math.abs(m.score[0]-m.score[1])<8 ? (s.players[id].hidden.mental.clutch-50)*.0005:0;
  const chance=clamp(C.shotBase+ability*C.shotSkill-(three?C.threePenalty:0)-contest*(C.contest+defenderAbility*.001)+(!three?contact+reach:0)+pressure-(m.action.rushed?.07:0),.12,.82);
  m.stats[id].involvement++;
  const foul=random(s)<.025+contest*.035*(1-decision(s,defender,'foulJudgment')/140);
  const made=random(s)<chance;
  if(foul) {
    m.stats[defender].fouls++;m.teamFouls[1-side]++;
    if(made){addBasket(m,id,three?3:2);m.stats[id].fga++;if(three)m.stats[id].tpa++;}
    const attempts=made?1:three?3:2;
    let converted=0;const freeThrows=[];
    for(let i=0;i<attempts;i++){const hit=random(s)<clamp(.42+skill(s,id,'freeThrow')*.005,.4,.94);freeThrows.push(hit);if(hit)converted++;}
    m.stats[id].fta+=attempts;m.stats[id].ftm+=converted;m.stats[id].points+=converted;m.score[side]+=converted;
    log(m,`${s.players[defender].name}のシュートファウル。${s.players[id].name}の${three?'3P':'2P'}は${made?'成功・得点を認める':'不成功'}。フリースロー${attempts}本：${freeThrows.map((hit,i)=>`${i+1}本目${hit?'成功':'失敗'}`).join('、')}。`,id,'freeThrow',{side,shotPoints:three?3:2,made,freeThrows,points:(made?(three?3:2):0)+converted,defenderId:defender});
    if(m.stats[defender].fouls>=5)replaceFouledOut(s,m,defender);
    switchPossession(m);return;
  }
  m.stats[id].fga++;if(three)m.stats[id].tpa++;
  if(made) {
    addBasket(m,id,three?3:2);
    log(m,`${s.players[id].name}、${three?'3P':'2P'}成功！ +${three?3:2}点`,id,'basket',{side,shotPoints:three?3:2,made:true,points:three?3:2});
    switchPossession(m);
  } else {
    log(m,`${s.players[id].name}の${three?'3P':'2P'}は失敗。リバウンド争いへ。`,id,'miss',{side,shotPoints:three?3:2,made:false,points:0});
    for(const pid of m.lineups.flat()) {
      const judgement=decision(s,pid,'offBall');
      setTarget(m,pid,attackZone(m,side,13,clamp(5+(random(s)<judgement/100?integer(s,-1,1):integer(s,-4,4)),0,11)),'ボックスアウト');
    }
    m.phase='rebound';
  }
}
function addBasket(m,id,points) {
  m.score[m.possession]+=points;m.stats[id].points+=points;m.stats[id].fgm++;
  if(points===3)m.stats[id].tpm++;
  if(m.lastPasser&&m.lastPasser!==id)m.stats[m.lastPasser].assists++;
}
function replaceFouledOut(s,m,id) {
  const side=m.lineups[0].includes(id)?0:1;
  const school=s.schools.find(t=>t.id===m.schoolIds[side]);
  const bench=school.roster.filter(pid=>!m.lineups[side].includes(pid)&&available(s.players[pid])&&m.stats[pid].fouls<5);
  if(bench.length) {
    const next=bench.sort((a,b)=>s.players[a].fatigue-s.players[b].fatigue)[0];
    const wasBreak=m.break;m.break=true;substitute(s,m,id,next);m.break=wasBreak;
    log(m,`${s.players[id].name}は5ファウル。${s.players[next].name}が入る。`);
  } else {m.finished=true;m.forfeit=true;m.score[side]=0;m.score[1-side]=Math.max(20,m.score[1-side]);log(m,'出場可能選手が不足したため棄権。');}
}
function rebound(s,m) {
  const side=m.possession,basket=attackZone(m,side,13,5.5);
  const winner=weighted(s,m.lineups.flat(),id=>{
    const close=1/(1+distance(m.spatial[id].zone,basket)*.4);
    return close*(skill(s,id,'rebounding')+skill(s,id,'jumping')*.45+skill(s,id,'strength')*.35+(s.players[id].height-140)*1.5)*(m.lineups[1-side].includes(id)?1.9:1);
  });
  m.stats[winner].rebounds++;m.stats[winner].involvement++;
  reaction(m,winner,'rebound');m.ball=winner;
  const offensive=m.lineups[side].includes(winner);
  log(m,`${s.players[winner].name}が${offensive?'オフェンス':'ディフェンス'}リバウンド。`,winner,'rebound');
  if(offensive) {m.shotClock=14;m.action.three=false;m.action.rushed=false;m.lastPasser=null;m.phase='decision';}
  else switchPossession(m);
}
function switchPossession(m) {
  m.possession=1-m.possession;m.phase='outlet';m.shotClock=CONFIG.shotClock;m.lastPasser=null;
}
export function substitute(s,m,outId,inId) {
  if(m.finished)throw Error('終了した試合では交代できません。');
  const side=m.lineups[0].includes(outId)?0:m.lineups[1].includes(outId)?1:-1;
  if(side<0)throw Error('交代元は出場していません。');
  const school=s.schools.find(t=>t.id===m.schoolIds[side]);
  if(!school.roster.includes(inId)||m.lineups[side].includes(inId)||!available(s.players[inId])||m.stats[inId].fouls>=5)throw Error('この選手は交代できません。');
  if(!m.break&&m.phase!=='outlet')throw Error('交代は次のデッドボール／ポゼッション境界で行ってください。');
  m.lineups[side][m.lineups[side].indexOf(outId)]=inId;
  if(m.ball===outId)m.ball=inId;
  if(m.action && [m.action.handler,m.action.screener,m.action.defender,m.action.shooter].includes(outId)) {
    // A timeout can interrupt any action. Do not resume a screen referencing a benched pawn.
    m.action={type:m.tactics[m.possession].offense,handler:m.ball,
      screener:m.lineups[m.possession].find(id=>id!==m.ball)};
    if(m.phase!=='outlet')m.phase='decision';
    m.lastPasser=null;
  }
  initializeSpatial(m);log(m,`${s.players[outId].name} → ${s.players[inId].name}へ交代。`,inId,'substitution');
}
export function timeout(m,side=0) {
  if(m.finished||m.break)throw Error('現在はタイムアウトを取れません。');
  if(m.timeouts[side]<=0)throw Error('タイムアウトを使い切りました。');
  m.timeouts[side]--;m.break=true;m.breakReason='タイムアウト';log(m,'タイムアウト。戦術・交代の指示が可能です。');
}
export function setMatchTactics(m,side,offense,defense) {
  if(!m.break||m.finished)throw Error('戦術変更は試合前・休憩・タイムアウト中に行います。');
  if(!OFFENSE[offense]||!DEFENSE[defense])throw Error('戦術が不正です。');
  m.tactics[side]={offense,defense};log(m,`${OFFENSE[offense]} / ${DEFENSE[defense]}に変更。`);
}
export function stepMatch(s,m) {
  if(m.finished||m.break)return;
  m.reactions=m.reactions.filter(r=>m.elapsed-r.startedAt<r.duration);
  const dt=Math.min(C.stepSeconds,m.periodEnd-m.elapsed);
  for(const id of m.lineups.flat()) {
    m.stats[id].seconds+=dt;
    const p=s.players[id];p.fatigue=clamp(p.fatigue+dt*C.fatiguePerSecond*(1.4-p.hidden.abilities.stamina/140),0,100);
  }
  for(const id of Object.keys(m.stats))if(!m.spatial[id])s.players[id].fatigue=Math.max(0,s.players[id].fatigue-dt*.012);
  m.elapsed+=dt;m.shotClock=Math.max(0,m.shotClock-dt);
  move(s,m,dt);
  if(m.phase==='outlet')startPossession(s,m);
  else if(m.phase==='setup') {
    if(m.action.type==='pnr')screen(s,m);else m.phase='decision';
  } else if(m.phase==='screen')screenSet(s,m);
  else if(m.phase==='roll')roll(s,m);
  else if(m.phase==='decision')chooseAction(s,m);
  else if(m.phase==='shot')shoot(s,m);
  else if(m.phase==='rebound')rebound(s,m);
  if(m.shotClock<=0 && m.phase!=='outlet'&&m.phase!=='rebound') {
    m.stats[m.ball].turnovers++;log(m,'ショットクロック・バイオレーション。');switchPossession(m);
  }
  if(m.elapsed>=m.periodEnd&&!m.finished) {
    if(m.quarter>=4&&m.score[0]!==m.score[1]) {m.finished=true;m.break=false;log(m,'試合終了。','', 'final');}
    else {
      m.quarter++;if(m.quarter>4)m.overtimes++;
      m.periodEnd+=m.quarter>4?CONFIG.overtimeSeconds:CONFIG.quarterSeconds;
      m.break=true;m.breakReason=m.quarter>4?'同点・延長戦':m.quarter===3?'ハーフタイム':'クォーター間';
      m.teamFouls=[0,0];m.phase='outlet';m.shotClock=CONFIG.shotClock;
      log(m,m.breakReason);m.lineups.flat().forEach(id=>s.players[id].fatigue=Math.max(0,s.players[id].fatigue-6));
    }
  }
}
export function resumeMatch(m) {if(!m.finished){m.break=false;m.breakReason='';}}
function rotate(s,m) {
  for(let side=0;side<2;side++) {
    const school=s.schools.find(t=>t.id===m.schoolIds[side]);
    for(const id of [...m.lineups[side]]) {
      const bench=school.roster.filter(pid=>!m.lineups[side].includes(pid)&&available(s.players[pid])&&m.stats[pid].fouls<5);
      const candidate=bench.sort((a,b)=>(rating(s.players[b])-s.players[b].fatigue*.6)-(rating(s.players[a])-s.players[a].fatigue*.6))[0];
      if(candidate && s.players[id].fatigue>s.players[candidate].fatigue+12)substitute(s,m,id,candidate);
    }
  }
}
export function finishMatch(s,m,{rotatePlayers=false}={}) {
  let guard=0;
  while(!m.finished&&guard++<10000) {
    if(rotatePlayers&&(m.break||m.phase==='outlet'))rotate(s,m);
    resumeMatch(m);stepMatch(s,m);
  }
  if(!m.finished)throw Error('試合計算が上限を超えました。セーブから再開してください。');
}
export function finalizeMatch(s,m) {
  if(!m.finished||m.recorded)return;
  m.recorded=true;
  for(const [id,st] of Object.entries(m.stats)) {
    if(st.seconds===0)continue;
    const p=s.players[id],minutes=st.seconds/60;
    p.career.games++;p.career.minutes+=minutes;p.career.bestPoints=Math.max(p.career.bestPoints,st.points);
    for(const k of ['points','rebounds','assists','steals','turnovers'])p.career[k]+=st[k];
    p.career.threes+=st.tpm;
    const appearance={date:m.date,matchId:m.id,competition:m.competition,minutes:+minutes.toFixed(1),points:st.points,rebounds:st.rebounds,assists:st.assists};
    if(p.schoolId===s.userSchoolId||p.recruiting.discovered)p.appearances.push(appearance);
    if(st.points>=20||p.career.games===1)record(p,s.date,`${m.competition}で${st.points}得点・${st.rebounds}リバウンド（${minutes.toFixed(1)}分）。`,'match');
    // Only actual minutes and involvements produce experience; bench players get none.
    const experience=CONFIG.experienceGrowth*(minutes/10+st.involvement/8)*p.hidden.workEthic;
    for(const key of ['passing','handling','perimeter','rebounding'])p.hidden.abilities[key]=Math.min(99,Math.max(p.hidden.abilities[key],p.hidden.potential),p.hidden.abilities[key]+experience);
    if(st.tpa) p.hidden.abilities.three=Math.min(99,Math.max(p.hidden.abilities.three,p.hidden.potential),p.hidden.abilities.three+experience);
    p.hidden.decisions.shotSelection=Math.min(95,p.hidden.decisions.shotSelection+experience*.6);
    p.hidden.decisions.rotation=Math.min(95,p.hidden.decisions.rotation+experience*.4);
    const risk=C.injuryRisk*minutes*(1+p.fatigue/60)*(1+(100-p.hidden.injuryResistance)/100);
    if(!p.injury && random(s)<risk)injure(s,p,'試合');
    else if(p.injury?.phase==='restricted'&&minutes>10&&random(s)<.12){p.injury.remaining+=5;record(p,s.date,'制限付き出場の負担で復帰が遅れた。','injury');}
  }
  m.schoolIds.forEach((id,side)=>{
    const team=s.schools.find(t=>t.id===id);
    for(const tactic of Object.values(m.tactics[side]))team.familiarity[tactic]=clamp(team.familiarity[tactic]+.035,0,1);
  });
}
