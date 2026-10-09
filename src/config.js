// Prototype balance hypotheses, not new product decisions. See PROTOTYPE_NOTES.md.
export const CONFIG = Object.freeze({
  version: 1, startYear: 2026, rosterFloor: 12, initialPerGrade: 5,
  normalIncomingMax: 6, cohortSize: 108, localSchools: 8,
  dailyGrowth: 0.022, focusGrowth: 3.6, experienceGrowth: 0.016,
  injuryBaseRisk: 0.00009, scoutActionsPerMonth: 2,
  potential: { modeStars: 2.4, spreadStars: 0.35, minStars: 0.5, maxStars: 5, unitsPerStar: 20 },
  quarterSeconds: 600, overtimeSeconds: 300, quarters: 4, shotClock: 24,
  court: { length: 28, width: 15, columns: 15, rows: 12 },
  match: { stepSeconds: 3, baseTurnover: 0.07, shotBase: 0.29,
    shotSkill: 0.006, contest: 0.18, threePenalty: 0.14, screenDelay: 2,
    movementBase: 0.65, movementSkill: 0.023, familiarityError: 0.22,
    injuryRisk: 0.0003, fatiguePerSecond: 0.006, timeoutCount: 5 },
});
export const GRADES = 'G G+ F- F F+ E- E E+ D- D D+ C- C C+ B- B B+ A- A A+'.split(' ');
export const SKILLS = {
  midrange: 'ミドル', three: '3P', freeThrow: 'FT', handling: 'ハンドリング',
  passing: 'パス', finishing: 'フィニッシュ', post: 'ポスト', rebounding: 'リバウンド',
  perimeter: '対人守備', interior: 'インサイド守備', speed: 'スピード',
  acceleration: '加速', jumping: '跳躍', strength: '筋力', stamina: '持久力',
};
export const PHYSICAL = ['speed', 'acceleration', 'jumping', 'strength', 'stamina'];
export const DECISIONS = ['shotSelection','passDecision','spacing','offBall','driveDecision',
  'mismatch','help','rotation','closeout','screenCoverage','passingLane','foulJudgment'];
export const TRAINING = {
  balanced: { name: '総合練習', skills: Object.keys(SKILLS), text: '広く土台を育てる。専門練習より各技能の伸びは控えめ。' },
  shooting: { name: 'シュート', skills: ['midrange','freeThrow','finishing'], text: 'ミドル、フリースロー、フィニッシュを反復する。' },
  three: { name: '3P', skills: ['three','freeThrow'], text: '外角の武器を磨く。インサイドの成長は控えめ。' },
  handling: { name: 'ボール運び', skills: ['handling','acceleration'], text: 'ハンドリングと動き出しを鍛える。' },
  passing: { name: 'パス', skills: ['passing','handling'], text: 'ボールをつなぐ技術を磨く。' },
  physical: { name: 'フィジカル', skills: ['strength','jumping','speed','acceleration'], text: '筋力・跳躍と身体づくり。増量は接触と動き出しに影響。' },
  defense: { name: 'ディフェンス', skills: ['perimeter','interior'], text: '対人守備とゴール下の守りを重点強化。' },
  rebounding: { name: 'リバウンド', skills: ['rebounding','jumping','post'], text: 'セカンドチャンスとゴール下の技術を育てる。' },
  stamina: { name: '持久力', skills: ['stamina','speed'], text: '長い試合に耐える土台を育てる。' },
  tactics: { name: '戦術練習', skills: ['passing','perimeter'], text: '選択中の攻守戦術への習熟と判断を育てる。' },
  rest: { name: '休養・リハビリ', skills: [], text: '疲労回復を優先。技術の成長は止まる。' },
};
export const OFFENSE = { balanced: 'バランス', inside: 'インサイド', three: '3P重視', pnr: 'Pick & Roll', transition: '速攻' };
export const DEFENSE = { man: 'マンツーマン', zone23: '2–3ゾーン', zone32: '3–2ゾーン' };
export const CONDITIONS = ['ダメダメ','調子悪い','普通','好調','絶好調'];
export const CONDITION_TECH = [0.96,0.98,1,1.02,1.04];
export const CONDITION_TRAIN = [0.94,0.97,1,1.03,1.06];
export const POSITIONS = ['PG','SG','SF','PF','C'];
export const SCHOOL_NAMES = ['青葉高校','白川高校','東雲工科','鳴海高校','星陵学園','桜丘高校','北斗高校','港南高校',
  '翠嵐学院','高峰高校','瑞穂高校','天城学園','暁星高校','蒼海大附属'];
export const DESTINATIONS = {
  local: { name:'県内の練習試合', text:'地元の中学校を訪問。まだ広く知られていない選手との出会いがある。', count:4 },
  district: { name:'地区大会', text:'様々な役割の選手をまとめて観察できる。以前の候補を再び見かけることも。', count:5 },
  prefecture: { name:'県大会上位', text:'実績のある選手が集まる。他校からの関心も高く、勧誘は容易ではない。', count:6 },
};

// Role suitability uses current skills and role-specific decisions, never Potential.
export const POSITION_PROFILES = {
  PG: { height:165, sizeWeight:.18, massWeight:0, skills:{handling:3,passing:3,speed:2,acceleration:1}, decisions:{passDecision:3,shotSelection:1,driveDecision:1} },
  SG: { height:173, sizeWeight:.18, massWeight:0, skills:{three:3,midrange:2,speed:1,finishing:1}, decisions:{shotSelection:3,offBall:2,spacing:1} },
  SF: { height:179, sizeWeight:.22, massWeight:.03, skills:{finishing:2,three:2,perimeter:3,speed:1}, decisions:{driveDecision:2,offBall:2,closeout:2} },
  PF: { height:184, sizeWeight:.28, massWeight:.08, skills:{rebounding:3,interior:2,strength:2,finishing:2}, decisions:{help:3,rotation:1,screenCoverage:1} },
  C: { height:191, sizeWeight:.35, massWeight:.12, skills:{rebounding:3,interior:3,post:2,strength:2}, decisions:{help:2,rotation:2,screenCoverage:2} },
};
export const POSITION_BALANCE = { skillWeight:.75, decisionWeight:.25, referenceWeight:68, massLimit:3 };
