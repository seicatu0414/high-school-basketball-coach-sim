import { CONFIG, SKILLS, PHYSICAL, DECISIONS, GRADES, TRAINING, CONDITION_TECH, CONDITION_TRAIN, POSITIONS, POSITION_PROFILES, POSITION_BALANCE } from './config.js';
import { random, integer, pick, bell, clamp, academicYear } from './random.js';

const surnames = '青木 石川 上田 遠藤 大野 加藤 木村 小林 佐藤 高橋 田中 中村 西村 橋本 藤井 松本 三浦 森 山崎 吉田 渡辺 岡本 清水 福田 坂本 池田 林 前田 井上 安藤'.split(' ');
const names = '蓮 悠真 湊 蒼 空 陽太 颯太 大翔 樹 陸 翔 真央 晴人 悠斗 光 琉生 奏太 海斗 律 伊織 智也 晃 直樹 拓海 歩 直人 智輝 隼人 大地 仁'.split(' ');
function generatePotential(s) {
  const c=CONFIG.potential,u=random(s);
  // Logistic population: peak at 2.4 stars, with rare high-ceiling prospects.
  // Keep the existing internal ability scale and one RNG draw per player.
  return clamp(c.modeStars+c.spreadStars*Math.log(u/(1-u)),c.minStars,c.maxStars)*c.unitsPerStar;
}
export function createPlayer(s, { grade=3, stage='middleSchool', schoolId=null, entryYear=academicYear(s.date)+1 }={}) {
  const id = `p${s.nextId++}`;
  const bucket = random(s);
  const height = bucket < .04 ? 140 + 19 * Math.sqrt(random(s)) : bucket < .89 ? 160 + 20 * bell(s) : bucket < .98 ? 181 + 9 * Math.pow(random(s),1.8) : 191 + 9 * Math.pow(random(s),2.5);
  const high = stage === 'highSchool' ? grade * 7 : 0;
  const abilities = Object.fromEntries(Object.keys(SKILLS).map(k => [k, clamp(8 + bell(s)*36 + high + (random(s)<.09?14:0),3,78)]));
  const specialty = pick(s,Object.keys(SKILLS)); abilities[specialty] += integer(s,5,12);
  const frame = random(s), natural = Math.max(45, (height - 105) * (.88 + frame*.27));
  const resistanceRoll = random(s);
  const resistance = resistanceRoll < .85 ? 60 + 25 * Math.pow(random(s),2) : resistanceRoll < .87 ? 90 + 9*Math.pow(random(s),3) : 55 * Math.pow(random(s),.25);
  // Portrait draws are independent of every ability branch; no phenotype is an ability input.
  const portraitSeed = integer(s,1,2147483646);
  const p = {
    id, name:`${pick(s,surnames)} ${pick(s,names)}`, stage, grade, schoolId, entryYear,
    position:'PG', secondary:'SG',
    hand: random(s)<.13?'左':'右', region:'緑川県', previousTeam:`${pick(s,['若葉','朝日','南ヶ丘','川西','新町','泉','山手','向陽'])}${random(s)<.2?'クラブ':'中学校'}`,
    height:height + (stage==='highSchool'?grade*1.4:0), weight:natural-3+high*.18, portraitSeed,
    hidden: {
      abilities, decisions: Object.fromEntries(DECISIONS.map(k=>[k,12+bell(s)*65])),
      tactics: { learningSpeed:20+bell(s)*70, adaptability:20+bell(s)*70, awareness:20+bell(s)*70, compliance:20+bell(s)*70 },
      mental:{clutch:20+bell(s)*70}, potential: generatePotential(s),
      growthSpeed:.55+random(s)*1.1, growthCurve:pick(s,['early','steady','late']),
      heightCeiling:height+3+Math.pow(random(s),1.4)*19, bodyFrame:frame,
      naturalWeightRange:[natural,natural+8], weightTendency:.5+random(s), muscleTendency:.5+random(s),
      workEthic:.6+random(s)*.6, injuryResistance:resistance, recovery:.65+random(s)*.7,
      roleAdaptability:.5+random(s), affinities:Object.fromEntries(Object.keys(SKILLS).map(k=>[k,.6+random(s)*.8])),
    },
    condition:2, fatigue:0, cumulativeFatigue:0, injury:null, injuries:[], allowRestricted:false,
    training:'team', observations:[], measurements:[], history:[], appearances:[],
    career:{games:0,minutes:0,points:0,rebounds:0,assists:0,steals:0,turnovers:0,threes:0,bestPoints:0},
    recruiting:{ discovered:false, observations:0, interest:integer(s,20,65), contacts:0, status:'未接触', shortlisted:false, needsReobservation:false },
  };
  p.hidden.heightCeiling = Math.max(p.height, p.hidden.heightCeiling);
  const roles=rankPositions(p);p.position=roles[0].position;p.secondary=roles[1].position;
  return p;
}
export function record(p,date,text,type='event') { p.history.push({date,text,type}); }
export function measure(s,p) {
  p.measurements.push({date:s.date,height:+p.height.toFixed(1),weight:+p.weight.toFixed(1),
    sprint:+(4.6-p.hidden.abilities.speed*.015+(random(s)-.5)*.12).toFixed(2),
    jump:Math.round(20+p.hidden.abilities.jumping*.55+(random(s)-.5)*3),
    threeTest:Math.round(clamp(p.hidden.abilities.three*.16+integer(s,-2,2),0,20)),
    ftTest:Math.round(clamp(5+p.hidden.abilities.freeThrow*.12+integer(s,-2,2),0,20)) });
}
const gradeIndex = value => clamp(Math.floor(value/5),0,19);
const range = (center,width) => `${GRADES[gradeIndex(center-width)]}〜${GRADES[gradeIndex(center+width)]}`;
export function observe(s,p,context='部内観察',quality=2) {
  const n = p.observations.length+1;
  const width = Math.max(5,19/(1+Math.sqrt(n)*quality*.24));
  // Estimates can be biased even after repeated visits. Never copy exact values to a report.
  const estimates = Object.fromEntries(Object.entries(p.hidden.abilities).map(([k,v])=>[k, range(v+(random(s)-.5)*width*1.6,width)]));
  const iq = Object.values(p.hidden.decisions).reduce((a,b)=>a+b)/DECISIONS.length;
  const potential = clamp(Math.round((p.hidden.potential+(random(s)-.5)*38)/20),1,5);
  const strongest = Object.keys(estimates).sort((a,b)=>p.hidden.abilities[b]-p.hidden.abilities[a])[0];
  const report = { date:s.date,context,estimates,
    potential:[clamp(potential-1,1,5),clamp(potential+1,1,5)],
    finalHeight:[Math.round(Math.max(p.height,p.hidden.heightCeiling-6+(random(s)-.5)*6)),Math.round(Math.max(p.height+2,p.hidden.heightCeiling+5+(random(s)-.5)*6))],
    iq:range(iq+(random(s)-.5)*16,width+2), mental:range(p.hidden.mental.clutch+(random(s)-.5)*22,width+5),
    resistance:n<2?'不明':range(p.hidden.injuryResistance+(random(s)-.5)*20,width+8),
    strength:`${SKILLS[strongest]}に持ち味が見える`,
    concern:n<3?'まだ観察が少なく、将来像は不確か。':'成長の天井や怪我の起こりやすさは、観察だけでは断定できない。',
    note:`${context}で観察。${p.hidden.decisions.shotSelection+integer(s,-20,20)>52?'無理なシュートを控え、機会を待っていた。':'早いタイミングでシュートを選ぶ場面があった。'} ${p.hidden.decisions.help+integer(s,-20,20)>50?'ヘルプへ動き出す姿が印象的。':'ヘルプの反応にはばらつきがあった。'}`,
  };
  report.finalHeight.sort((a,b)=>a-b);
  p.observations.push(report);
  return report;
}
export const available = p => p.stage==='highSchool' && (!p.injury || (p.injury.phase==='restricted' && p.allowRestricted));
export function bodyModifiers(p) {
  const [lo,hi] = p.hidden.naturalWeightRange;
  const difference=p.weight-(lo+hi)/2;
  return { speed:clamp(1-difference*.003,.95,1.03), acceleration:clamp(1-difference*.004,.94,1.03), contact:clamp(1+difference*.008,.90,1.10) };
}
export function effective(p,key) {
  let value=p.hidden.abilities[key];
  if(!PHYSICAL.includes(key)) value*=CONDITION_TECH[p.condition];
  const body=bodyModifiers(p);
  if(key==='speed') value*=body.speed;
  if(key==='acceleration') value*=body.acceleration;
  if(key==='strength') value*=body.contact;
  return value*(1-p.fatigue*.003)*(p.injury?.phase==='restricted'?.83:1);
}
export function injure(s,p,context='練習') {
  if(p.injury) return;
  const severity=random(s)<.85?'軽傷':'中等度';
  const duration=severity==='軽傷'?integer(s,7,14):integer(s,21,42);
  p.injury={bodyPart:pick(s,['足首','膝','手首']),severity,phase:'treatment',remaining:duration,total:duration,onset:s.date,context};
  p.injuries.push({...p.injury});
  record(p,s.date,`${context}で${p.injury.bodyPart}を負傷（${severity}）。治療を開始。`,'injury');
  if(p.schoolId===s.userSchoolId) s.events.push({date:s.date,text:`${p.name}が${p.injury.bodyPart}を負傷。復帰段階を確認してください。`,playerId:p.id,type:'injury'});
}
export function developDay(s,p,school) {
  const h=p.hidden;
  if(p.injury) {
    p.injury.remaining-=h.recovery;
    const ratio=p.injury.remaining/p.injury.total;
    const next=ratio>.60?'treatment':ratio>.28?'rehab':ratio>0?'restricted':null;
    if(next!==p.injury.phase) {
      const label={rehab:'リハビリへ移行',restricted:'制限付き復帰が可能',null:'完全復帰'}[next];
      record(p,s.date,label,'injury');
      if(p.schoolId===s.userSchoolId)s.events.push({date:s.date,text:`${p.name}：${label}`,playerId:p.id,type:'injury'});
      if(next)p.injury.phase=next;else {p.injury=null;p.allowRestricted=false;}
    }
  }
  const menu=TRAINING[p.training==='team'?school.training.menu:p.training];
  const rest=menu===TRAINING.rest;
  const intensity=school.training.intensity;
  p.fatigue=clamp(p.fatigue+(rest?-10:intensity==='hard'?1.5:intensity==='light'?-4:-1.5),0,100);
  p.cumulativeFatigue=clamp(p.cumulativeFatigue*.96+p.fatigue*.025,0,100);
  if(random(s)<.08)p.condition=clamp(p.condition+(random(s)<(.5-p.fatigue*.001)?1:-1),0,4);
  const curve=h.growthCurve==='early'?(p.grade===1?1.35:.7):h.growthCurve==='late'?(p.grade===3?1.55:p.grade===2?1:.65):1;
  const health=p.injury?(p.injury.phase==='treatment'?0:p.injury.phase==='rehab'?.2:.5):1;
  const load=intensity==='hard'?1.2:intensity==='light'?.8:1;
  const gain=CONFIG.dailyGrowth*h.growthSpeed*h.workEthic*curve*health*CONDITION_TRAIN[p.condition]*load*(1-p.fatigue*.006);
  if(!rest) {
    for(const k of Object.keys(SKILLS)) {
      const focus=menu.skills.includes(k)?(menu===TRAINING.balanced?1.2:CONFIG.focusGrowth):.42;
      const ceiling=Math.max(h.abilities[k],h.potential+(h.affinities[k]-1)*16);
      h.abilities[k]=Math.min(99,ceiling,h.abilities[k]+gain*focus*h.affinities[k]*clamp((ceiling-h.abilities[k])/30,.08,1));
    }
    if(menu===TRAINING.tactics)for(const k of DECISIONS)h.decisions[k]=Math.min(95,h.decisions[k]+gain*1.5);
  }
  p.height+=Math.max(0,h.heightCeiling-p.height)*.00095*curve;
  const desired=(h.naturalWeightRange[0]+h.naturalWeightRange[1])/2+(p.height-175)*.12;
  p.weight+=(desired-p.weight)*.0013*h.weightTendency+(menu===TRAINING.physical? .007*h.muscleTendency:0);
  if(!p.injury&&!rest) {
    const risk=CONFIG.injuryBaseRisk*(1+(100-h.injuryResistance)/30)*(1+p.fatigue/35+p.cumulativeFatigue/70)*(intensity==='hard'?2.2:1);
    if(random(s)<risk)injure(s,p);
  }
}

// Internal suitability is not part of the player-facing DTO.
export function rankPositions(p) {
  const b=POSITION_BALANCE;
  const average=(values,weights)=>Object.entries(weights).reduce((sum,[key,w])=>sum+values[key]*w,0)/Object.values(weights).reduce((a,c)=>a+c,0);
  return POSITIONS.map(position=>{
    const profile=POSITION_PROFILES[position];
    const score=b.skillWeight*average(p.hidden.abilities,profile.skills)+b.decisionWeight*average(p.hidden.decisions,profile.decisions)
      -Math.abs(p.height-profile.height)*profile.sizeWeight
      +clamp((p.weight-b.referenceWeight)*profile.massWeight,-b.massLimit,b.massLimit);
    return {position,score};
  }).sort((a,b)=>b.score-a.score);
}
