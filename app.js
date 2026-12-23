const M = window.SHIKSHASETU_MODELS;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const F = Object.fromEntries(M.features.map((f,i)=>[f,i]));
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(window.__t);window.__t=setTimeout(()=>el.classList.remove('show'),3600);}

const SKINS=[0xc68863,0xa96b4a,0xe0ac84,0x8d5524,0xf1c27d,0x6b4423];
const HAIRS=[0x1f2937,0x111827,0x3b2314,0x000000,0x4a2c14,0x374151];
const SHIRTS=[0xe11d48,0x0d9488,0x2563eb,0x7c3aed,0xf59e0b,0x059669,0xdb2777,0x0891b2];
const STYLES=['cap','ponytail','headphones'];
const pick=a=>a[Math.floor(Math.random()*a.length)];
function randomFace(){return {skin:pick(SKINS),hair:pick(HAIRS),shirt:pick(SHIRTS),style:pick(STYLES)};}
const SLIDERS=[
  ['Curricular units 1st sem (approved)','Subjects approved',0,12,1],
  ['Curricular units 1st sem (grade)','Semester grade (0–20)',0,18,.1],
  ['Curricular units 1st sem (enrolled)','Subjects enrolled',1,16,1],
  ['Curricular units 1st sem (evaluations)','Evaluations attempted',0,24,1],
];
const PERSONAS=['🌱 Steady Climber','🔥 Overloaded Achiever','🚨 Silent Disengaged'];
let studentName='You', submitted=null, inputs=[...M.medians];

function buildSliders(){
  $('#sliders').innerHTML=SLIDERS.map(([f,label,min,max,step])=>`
    <div class="slider-row"><label>${label}<output id="out-${F[f]}"></output></label>
    <input type="range" min="${min}" max="${max}" step="${step}" data-feature="${f}"></div>`).join('');
  $$('#sliders input').forEach(el=>el.addEventListener('input',()=>{
    inputs[F[el.dataset.feature]]=parseFloat(el.value);syncOutputs();predict();
  }));
}
function syncOutputs(){
  SLIDERS.forEach(([f])=>{
    const el=document.querySelector(`input[data-feature="${f}"]`);
    el.value=inputs[F[f]];
    document.getElementById('out-'+F[f]).textContent=(+inputs[F[f]]).toFixed(f.includes('grade')?1:0);
  });
  $('#feesToggle').checked=inputs[F['Tuition fees up to date']]===1;
  $('#scholarToggle').checked=inputs[F['Scholarship holder']]===1;
  $('#debtorToggle').checked=inputs[F['Debtor']]===1;
}
function revealAvatar(shuffleOnly=false){
  if(!shuffleOnly){
    studentName=($('#inName').value||'You').trim()||'You';
    inputs=[...M.medians];
    inputs[F['Curricular units 1st sem (approved)']]=+$('#inApproved').value;
    inputs[F['Curricular units 1st sem (grade)']]=+$('#inGrade').value;
    inputs[F['Curricular units 1st sem (enrolled)']]=+$('#inEnrolled').value;
    inputs[F['Curricular units 1st sem (evaluations)']]=+$('#inEval').value;
    inputs[F['Age at enrollment']]=+$('#inAge').value;
    inputs[F['Admission grade']]=+$('#inAdmission').value;
    inputs[F['Tuition fees up to date']]=$('#inFees').checked?1:0;
    inputs[F['Scholarship holder']]=$('#inScholar').checked?1:0;
    inputs[F['Debtor']]=$('#inDebtor').checked?1:0;
    inputs[F['Displaced']]=$('#inAway').checked?1:0;
    inputs[F['Curricular units 1st sem (without evaluations)']]=Math.max(0,+$('#inEnrolled').value-Math.min(+$('#inEnrolled').value,+$('#inEval').value));
    submitted=[...inputs];
    $('#rescueLog').innerHTML='<p>No support applied yet.</p>';
  }
  window.__student={name:studentName,seed:Date.now()+Math.random(),face:randomFace()};
  $('#stageName').textContent=studentName+' · your avatar';
  syncOutputs();
  const risk=predict();
  const emotion=risk>=60?'😢 Sad — needs support now':risk>=35?'😖 In strain — check in soon':'😊 Happy — on track';
  toast(`${studentName}, your avatar says: ${emotion} (${risk}% risk)`);
  confetti();
}
['inApproved','inGrade','inEnrolled','inEval','inAge','inAdmission'].forEach(id=>{
  const el=document.getElementById(id),out=document.getElementById('out-'+id);
  const sync=()=>out.textContent=el.value;
  el.addEventListener('input',sync);sync();
});
$('#infoForm').addEventListener('submit',e=>{e.preventDefault();revealAvatar(false);
  document.querySelector('.stage-card').scrollIntoView({behavior:'smooth',block:'center'});});
$('#shuffleBtn').addEventListener('click',()=>revealAvatar(true));
function predict(){
  const z=inputs.map((v,i)=>(v-M.scalerMean[i])/M.scalerScale[i]);
  const logits=M.clfCoef.map((row,c)=>M.clfIntercept[c]+row.reduce((s,w,i)=>s+w*z[i],0));
  const exps=logits.map(Math.exp),sum=exps.reduce((a,b)=>a+b,0);
  const proba=Object.fromEntries(M.clfClasses.map((c,i)=>[c,exps[i]/sum]));
  const risk=Math.min(99,Math.round(proba.Dropout*100));
  const grade=Math.max(0,Math.min(20,M.regIntercept+M.regCoef.reduce((s,w,i)=>s+w*z[i],0)));
  const cz=M.clusterFeatures.map((f,i)=>(inputs[F[f]]-M.clusterScalerMean[i])/M.clusterScalerScale[i]);
  let best=0,bd=1e9;
  M.centroids.forEach((c,i)=>{const d=c.reduce((s,v,j)=>s+(v-cz[j])**2,0);if(d<bd){bd=d;best=i;}});
  const colour=risk>=60?'#fb7185':risk>=35?'#fbbf24':'#34d399';
  $('#riskRing').style.background=`conic-gradient(${colour} ${risk*3.6}deg, rgba(255,255,255,.08) 0deg)`;
  $('#riskPct').textContent=risk+'%';
  $('#verdictTitle').textContent=risk>=60?'Rescue window open':risk>=35?'Watch closely':'On track';
  $('#verdictText').textContent=risk>=60
    ?`${studentName} is sliding silently. A mentor call this week can still change the ending.`
    :risk>=35?'Early signs of strain. A check-in now prevents a crisis later.'
    :'Signals look healthy. Light-touch support keeps the climb going.';
  $('#personaChip').textContent=PERSONAS[best];
  $('#gradeChip').textContent='Next grade ≈ '+grade.toFixed(1)+' / 20';
  $('#moodChip').textContent=risk>=60?'😢 Sad — needs support now':risk>=35?'😖 In strain — check in soon':'😊 Happy — on track';
  [['Dropout','#barDropout','#pctDropout'],['Enrolled','#barEnrolled','#pctEnrolled'],['Graduate','#barGraduate','#pctGraduate']]
    .forEach(([k,bar,pct])=>{const v=Math.round(proba[k]*100);$(bar).style.width=v+'%';$(pct).textContent=v+'%';});
  const di=M.clfClasses.indexOf('Dropout');
  const nice={'Curricular units 1st sem (approved)':'Subjects approved','Curricular units 1st sem (grade)':'Semester grade','Tuition fees up to date':'Fees up to date','Debtor':'Debt','Scholarship holder':'Scholarship','Age at enrollment':'Age','Admission grade':'Admission grade','Curricular units 1st sem (evaluations)':'Evaluations attempted','Curricular units 1st sem (without evaluations)':'Missed evaluations','Displaced':'Living away','Previous qualification (grade)':'Previous grade'};
  const drivers=M.features.map((f,i)=>({f,v:M.clfCoef[di][i]*z[i]}))
    .filter(d=>Math.abs(d.v)>0.08).sort((a,b)=>Math.abs(b.v)-Math.abs(a.v)).slice(0,4);
  $('#drivers').innerHTML=drivers.map(d=>`<div class="driver"><span>${nice[d.f]||d.f}</span><b class="${d.v<0?'good':''}">${d.v>0?'▲ raises risk':'▼ protects'}</b></div>`).join('')
    ||'<div class="driver"><span>No strong risk signals</span><b class="good">▼ calm</b></div>';
  window.__risk=risk;
  return risk;
}
function log(html){
  const el=$('#rescueLog');
  if(el.textContent.includes('No support'))el.innerHTML='';
  el.insertAdjacentHTML('beforeend',`<p>${html}</p>`);
}
[['#feesToggle','Tuition fees up to date'],['#scholarToggle','Scholarship holder'],['#debtorToggle','Debtor']]
.forEach(([sel,f])=>$(sel).addEventListener('change',e=>{inputs[F[f]]=e.target.checked?1:0;predict();}));
$$('[data-action]').forEach(b=>b.addEventListener('click',()=>{
  const before=predict();
  if(b.dataset.action==='mentor'){
    inputs[F['Curricular units 1st sem (approved)']]=Math.min(12,inputs[F['Curricular units 1st sem (approved)']]+3);
    inputs[F['Curricular units 1st sem (grade)']]=Math.min(18,inputs[F['Curricular units 1st sem (grade)']]+3.5);
    inputs[F['Curricular units 1st sem (evaluations)']]+=4;
    inputs[F['Curricular units 1st sem (without evaluations)']]=0;
    log('📞 Mentor call done. Study plan set.');
  }else if(b.dataset.action==='fees'){
    inputs[F['Tuition fees up to date']]=1;inputs[F['Debtor']]=0;
    log('💸 Fee instalment approved. Pressure lifted.');
  }else if(b.dataset.action==='scholarship'){
    inputs[F['Scholarship holder']]=1;inputs[F['Tuition fees up to date']]=1;
    log('🎓 Scholarship guidance given.');
  }else{if(submitted)inputs=[...submitted];$('#rescueLog').innerHTML='<p>No support applied yet.</p>';syncOutputs();predict();toast('Reset to your info');return;}
  syncOutputs();const after=predict();
  log(`🛟 Risk ${before}% → <strong>${after}%</strong>. Early support works.`);
  toast(`🛟 Support applied — risk ${before}% → ${after}%`);
  if(after<60)confetti();
}));
function confetti(){
  const c=$('#confetti'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;
  const cols=['#f59e0b','#22d3ee','#fb7185','#34d399','#a78bfa'];
  const parts=Array.from({length:160},()=>({x:innerWidth/2+(Math.random()-.5)*460,y:innerHeight*.6,
    vx:(Math.random()-.5)*13,vy:-Math.random()*13-5,s:5+Math.random()*7,
    col:cols[Math.floor(Math.random()*cols.length)],r:Math.random()*6.28}));
  let frames=0;
  (function tick(){x.clearRect(0,0,c.width,c.height);
    parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.34;p.r+=.12;
      x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.col;x.fillRect(-p.s/2,-p.s/2,p.s,p.s*.62);x.restore();});
    if(++frames<110)requestAnimationFrame(tick);else x.clearRect(0,0,c.width,c.height);})();
}
// Queue + metrics
$('#queueList').innerHTML=M.queue.slice(0,8).map(q=>`<div class="queue-row">
  <strong>${q.id}<small>${PERSONAS[q.cluster]}</small></strong>
  <span>Approved ${q.approved} subjects · predicted grade ${q.grade}/20 · fees ${q.fees?'current':'<b style="color:#fda4af">behind</b>'}</span>
  <span class="risk-chip">${Math.min(99,q.risk)}% risk</span></div>`).join('');
$('#exportBtn').addEventListener('click',()=>{
  const rows=[['student_id','dropout_risk_pct','predicted_grade','approved_subjects','persona'],
    ...M.queue.map(q=>[q.id,Math.min(99,q.risk),q.grade,q.approved,PERSONAS[q.cluster]])];
  const blob=new Blob([rows.map(r=>r.map(v=>`"${v}"`).join(',')).join('\n')],{type:'text/csv'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='shikshasetu-mentor-queue.csv';a.click();URL.revokeObjectURL(a.href);
  toast('Mentor queue exported 📄');
});
$('#metrics').innerHTML=`
  <div><small>Grade prediction</small><strong>R² 0.74 · MAE 1.54</strong></div>
  <div><small>Dropout detection</small><strong>71.5% recall · F1 0.73</strong></div>
  <div><small>Student patterns</small><strong>3 personas · silhouette 0.36</strong></div>`;
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.1});
$$('.section-title,.card,.persona,.trust-grid article').forEach(el=>{el.classList.add('reveal');io.observe(el);});
buildSliders();
window.__student={name:'You',seed:1,face:randomFace()};
syncOutputs();predict();
