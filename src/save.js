import { CONFIG, SKILLS, DECISIONS, OFFENSE, DEFENSE, TRAINING } from './config.js';
import { seedNumber } from './random.js';
const MAX_BYTES=40*1024*1024;
function insist(condition,message) {if(!condition)throw Error(`セーブを読み込めません：${message}`);}
const bounded = (value,lo,hi) => typeof value==='number'&&Number.isFinite(value)&&value>=lo&&value<=hi;
export function validateState(s) {
  insist(s&&s.version===CONFIG.version,'対応していないバージョンです。');
  insist(typeof s.seed==='string'&&typeof s.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s.date)&&Number.isFinite(Date.parse(s.date)),'日付が不正です。');
  insist(Number.isInteger(s.rng)&&s.rng>0&&s.rng<=4294967295&&Number.isInteger(s.nextId)&&s.nextId>0,'乱数状態が不正です。');
  insist(s.players&&typeof s.players==='object'&&Array.isArray(s.schools)&&s.schools.length===14,'世界データが不足しています。');
  for(const field of ['cohort','events','history','alumni','managerHistory','managers','tournaments','fixtures','results'])insist(Array.isArray(s[field]),`${field}が不足しています。`);
  insist(s.scouting&&Array.isArray(s.scouting.leads)&&bounded(s.scouting.tokens,0,2),'スカウト情報が不正です。');
  const schoolIds=new Set(s.schools.map(t=>t.id));
  insist(schoolIds.size===s.schools.length&&schoolIds.has(s.userSchoolId),'学校IDが不正です。');
  for(const [id,p] of Object.entries(s.players)) {
    insist(p&&p.id===id&&typeof p.name==='string'&&p.name.length<=100&&bounded(p.height,130,240)&&bounded(p.weight,25,160),'選手プロフィールが不正です。');
    insist(['middleSchool','highSchool','alumni','outside'].includes(p.stage)&&Number.isInteger(p.grade)&&p.grade>=1&&p.grade<=3,'所属学年が不正です。');
    insist(p.hidden&&Object.keys(SKILLS).every(k=>bounded(p.hidden.abilities?.[k],0,100))&&DECISIONS.every(k=>bounded(p.hidden.decisions?.[k],0,100)),'能力データが不正です。');
    insist(bounded(p.hidden.potential,0,100)&&bounded(p.hidden.injuryResistance,0,100)&&bounded(p.hidden.growthSpeed,0,3)&&bounded(p.hidden.workEthic,0,3),'成長データが不正です。');
    insist(p.hidden.tactics&&p.hidden.mental&&Array.isArray(p.hidden.naturalWeightRange)&&p.hidden.affinities,'身体・判断データが不足しています。');
    insist(Number.isInteger(p.condition)&&bounded(p.condition,0,4)&&bounded(p.fatigue,0,100)&&bounded(p.cumulativeFatigue,0,100),'コンディションが不正です。');
    insist(p.recruiting&&p.career&&['history','measurements','observations','appearances','injuries'].every(k=>Array.isArray(p[k])),'選手履歴が不足しています。');
    insist(p.training==='team'||!!TRAINING[p.training],'個別練習が不正です。');
    if(p.injury)insist(['treatment','rehab','restricted'].includes(p.injury.phase)&&bounded(p.injury.remaining,0,200)&&bounded(p.injury.total,1,200),'怪我データが不正です。');
  }
  const rosterIds=[];
  for(const t of s.schools) {
    insist(typeof t.name==='string'&&Array.isArray(t.roster)&&Array.isArray(t.starters)&&Array.isArray(t.commitments),'チーム情報が不足しています。');
    insist(t.roster.every(id=>s.players[id]?.schoolId===t.id&&s.players[id].stage==='highSchool'),'所属選手が一致しません。');
    insist(new Set(t.starters).size===t.starters.length&&t.starters.length<=5&&t.starters.every(id=>t.roster.includes(id)),'スタメンが不正です。');
    insist(t.tactics&&OFFENSE[t.tactics.offense]&&DEFENSE[t.tactics.defense]&&t.training&&TRAINING[t.training.menu]&&['light','normal','hard'].includes(t.training.intensity),'チーム方針が不正です。');
    insist([...Object.keys(OFFENSE),...Object.keys(DEFENSE)].every(k=>bounded(t.familiarity?.[k],0,1)),'戦術習熟が不正です。');
    insist(t.commitments.length<=t.recruitCap&&new Set(t.commitments).size===t.commitments.length&&t.commitments.every(id=>s.cohort.includes(id)),'内諾者が不正です。');
    rosterIds.push(...t.roster);
  }
  insist(new Set(rosterIds).size===rosterIds.length,'選手が複数の学校に重複しています。');
  insist(new Set(s.cohort).size===s.cohort.length&&s.cohort.every(id=>s.players[id]?.stage==='middleSchool'),'中学生候補が不正です。');
  insist(s.alumni.every(a=>s.players[a.id]?.stage==='alumni'),'卒業生が見つかりません。');
  insist(s.fixtures.every(f=>schoolIds.has(f.home)&&schoolIds.has(f.away)&&f.home!==f.away),'日程の対戦校が不正です。');
  if(s.activeMatch) {
    const m=s.activeMatch;
    insist(m.schoolIds?.length===2&&m.schoolIds.every(id=>schoolIds.has(id))&&Array.isArray(m.log)&&Array.isArray(m.reactions)&&m.stats&&m.spatial,'試合情報が不足しています。');
    insist(bounded(m.elapsed,0,50000)&&bounded(m.periodEnd,600,60000)&&Number.isInteger(m.quarter)&&m.quarter>=1&&bounded(m.shotClock,0,24),'試合時間が不正です。');
    insist(m.score?.length===2&&m.score.every(n=>bounded(n,0,1000))&&[0,1].includes(m.possession),'スコアが不正です。');
    insist(m.lineups?.length===2&&new Set(m.lineups.flat()).size===m.lineups.flat().length&&m.lineups.every((ids,i)=>Array.isArray(ids)&&ids.length<=5&&ids.every(id=>s.schools.find(t=>t.id===m.schoolIds[i]).roster.includes(id))),'試合の出場選手が不正です。');
    insist(Object.entries(m.spatial).every(([id,v])=>m.lineups.flat().includes(id)&&Number.isInteger(v.zone)&&bounded(v.zone,0,179)&&Number.isInteger(v.target)&&bounded(v.target,0,179)),'コート位置が不正です。');
    insist(m.lineups.flat().every(id=>m.stats[id]&&m.spatial[id]),'出場選手の試合状態が不足しています。');
    insist(['outlet','setup','screen','roll','decision','shot','rebound'].includes(m.phase),'試合フェーズが不正です。');
  }
  // Catch non-finite values and malformed JSON-like structures before a save can replace current play.
  const visit=v=>{
    if(typeof v==='number')insist(Number.isFinite(v),'数値に破損があります。');
    else if(v&&typeof v==='object')for(const child of Object.values(v))visit(child);
  };visit(s);
  return s;
}
export function encodeSave(s) {
  const payload=JSON.stringify(s);
  return JSON.stringify({format:'aoba-coach-save',version:CONFIG.version,checksum:seedNumber(payload).toString(16),payload});
}
export function decodeSave(text) {
  insist(typeof text==='string'&&text.length<MAX_BYTES,'ファイルが大きすぎます。');
  let envelope;
  try{envelope=JSON.parse(text);}catch{throw Error('セーブを読み込めません：JSON形式ではありません。');}
  insist(envelope?.format==='aoba-coach-save'&&envelope.version===CONFIG.version&&typeof envelope.payload==='string','このゲームのセーブではありません。');
  insist(seedNumber(envelope.payload).toString(16)===envelope.checksum,'チェックサムが一致しません。');
  let state;try{state=JSON.parse(envelope.payload);}catch{throw Error('セーブ本文が破損しています。');}
  return validateState(state);
}
