// Deterministic 128px pixel portrait. Identity seed is unrelated to ability values.
export function portrait(seed, label='選手') {
  let n=seed>>>0;
  const r=()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return (n>>>0)/4294967296;};
  const tones=[['#f3c3a0','#ce9474'],['#deae87','#b37d5c'],['#b67e57','#865338'],['#785139','#523725'],['#523825','#37251c']];
  const [skin,shadow]=tones[Math.floor(r()*tones.length)],hair=['#24282b','#292321','#3d3025'][Math.floor(r()*3)];
  const style=Math.floor(r()*5),face=24+Math.floor(r()*3)*4,eye=8+Math.floor(r()*3)*2;
  const rect=(x,y,w,h,color)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>`;
  let parts=rect(20,94,88,34,'#e8ad53')+rect(16,104,12,24,skin)+rect(100,104,12,24,skin)+rect(52,78,24,26,skin);
  parts+=rect(64-face-4,32,face*2+8,40,shadow)+rect(64-face,24,face*2,56,skin)+rect(64-face+4,76,face*2-8,8,skin);
  parts+=rect(64+face-8,36,8,40,shadow)+rect(60,56,8,8,shadow);
  parts+=rect(64-eye-8,52,8,4,'#252c2d')+rect(64+eye,52,8,4,'#252c2d')+rect(56,68,16,4,'#68483a');
  if(style===0)parts+=rect(64-face,20,face*2,12,hair)+rect(64-face,28,8,24,hair);
  if(style===1)parts+=rect(64-face-4,16,face*2+8,16,hair)+rect(64-face,28,20,12,hair);
  if(style===2)parts+=rect(64-face,20,face*2,8,hair)+rect(64-face-4,28,8,16,hair)+rect(64+face-4,28,8,16,hair);
  if(style===3)for(let x=64-face;x<64+face;x+=8)parts+=rect(x,16+Math.floor(r()*3)*4,8,20,hair);
  if(style===4)parts+=rect(64-face,20,face*2,12,hair)+rect(48,28,24,12,hair)+rect(72,28,12,8,hair);
  parts+=rect(32,94,12,34,'#1e535a')+rect(84,94,12,34,'#1e535a')+rect(44,104,40,4,'#fff1d4');
  return `<svg viewBox="0 0 128 128" width="64" height="64" class="portrait" role="img" aria-label="${label}" shape-rendering="crispEdges">${parts}</svg>`;
}
