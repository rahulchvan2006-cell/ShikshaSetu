const M = window.SHIKSHASETU_MODELS;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const F = Object.fromEntries(M.features.map((f,i)=>[f,i]));
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(window.__t);window.__t=setTimeout(()=>el.classList.remove('show'),3800);}

const SLIDERS = [
  ['Curricular units 1st sem (approved)','Subjects approved (sem 1)',0,12,1],
  ['Curricular units 1st sem (grade)','Sem 1 grade (0–20)',0,18,.1],
  ['Curricular units 1st sem (enrolled)','Subjects enrolled',1,16,1],
  ['Curricular units 1st sem (evaluations)','Evaluations attempted',0,24,1],
  ['Admission grade','Admission grade (0–200)',80,190,1],
  ['Age at enrollment','Age at enrolment',17,45,1],
];
const PERSONAS = [
  {name:'🌱 Steady Climber', text:'On track. Keep the bridge steady with light-touch mentoring.'},
  {name:'🔥 Overloaded Achiever', text:'Carrying a heavy load. Watch burnout, not ability.'},
  {name:'🚨 Silent Disengaged', text:'The invisible emergency. Almost nothing approved — reach out now, gently.'},
];
const PRESETS = {
  aarav:{label:'Aarav', vals:{'Curricular units 1st sem (approved)':0,'Curricular units 1st sem (grade)':0,'Curricular units 1st sem (enrolled)':6,'Curricular units 1st sem (evaluations)':2,'Admission grade':124,'Age at enrollment':21}, fees:false, scholar:false, debtor:true, displaced:true},
  meera:{label:'Meera', vals:{'Curricular units 1st sem (approved)':6,'Curricular units 1st sem (grade)':14.5,'Curricular units 1st sem (enrolled)':6,'Curricular units 1st sem (evaluations)':8,'Admission grade':142,'Age at enrollment':19}, fees:true, scholar:true, debtor:false, displaced:false},
  kabir:{label:'Kabir', vals:{'Curricular units 1st sem (approved)':9,'Curricular units 1st sem (grade)':11.8,'Curricular units 1st sem (enrolled)':13,'Curricular units 1st sem (evaluations)':17,'Admission grade':131,'Age at enrollment':27}, fees:true, scholar:false, debtor:false, displaced:true},
};
let currentPreset = 'aarav';
let inputs = [...M.medians];

function buildSliders(){
  $('#sliders').innerHTML = SLIDERS.map(([f,label,min,max,step])=>`
    <div class="slider-row"><label>${label}<output id="out-${F[f]}"></output></label>
    <input type="range" min="${min}" max="${max}" step="${step}" data-feature="${f}"></div>`).join('');
  $$('#sliders input').forEach(el=>el.addEventListener('input',()=>{
    inputs[F[el.dataset.feature]] = parseFloat(el.value); syncOutputs(); predict();
  }));
}
function syncOutputs(){
  SLIDERS.forEach(([f])=>{const el=document.querySelector(`input[data-feature="${f}"]`);
    el.value=inputs[F[f]]; document.getElementById('out-'+F[f]).textContent=(+inputs[F[f]]).toFixed(f.includes('grade')&&inputs[F[f]]<20?1:0);});
  $('#feesToggle').checked = inputs[F['Tuition fees up to date']]===1;
  $('#scholarToggle').checked = inputs[F['Scholarship holder']]===1;
  $('#debtorToggle').checked = inputs[F['Debtor']]===1;
  $('#displacedToggle').checked = inputs[F['Displaced']]===1;
}
function applyPreset(name){
  currentPreset=name; const p=PRESETS[name]; inputs=[...M.medians];
  Object.entries(p.vals).forEach(([f,v])=>inputs[F[f]]=v);
  inputs[F['Tuition fees up to date']]=p.fees?1:0;
  inputs[F['Scholarship holder']]=p.scholar?1:0;
  inputs[F['Debtor']]=p.debtor?1:0;
  inputs[F['Displaced']]=p.displaced?1:0;
  inputs[F['Curricular units 1st sem (without evaluations)']]=name==='aarav'?3:0;
  $('#rescueLog').innerHTML='<p>No intervention yet. The slide continues…</p>';
  syncOutputs(); predict();
}
function predict(){
  const z = inputs.map((v,i)=>(v-M.scalerMean[i])/M.scalerScale[i]);
  const logits = M.clfCoef.map((row,c)=>M.clfIntercept[c]+row.reduce((s,w,i)=>s+w*z[i],0));
  const exps = logits.map(Math.exp), sum = exps.reduce((a,b)=>a+b,0);
  const proba = Object.fromEntries(M.clfClasses.map((c,i)=>[c,exps[i]/sum]));
  const risk = Math.min(99, Math.round(proba.Dropout*100));
  const grade = Math.max(0, Math.min(20, M.regIntercept + M.regCoef.reduce((s,w,i)=>s+w*z[i],0)));
  // cluster
  const cz = M.clusterFeatures.map((f,i)=>(inputs[F[f]]-M.clusterScalerMean[i])/M.clusterScalerScale[i]);
  let best=0,bd=1e9;
  M.centroids.forEach((c,i)=>{const d=c.reduce((s,v,j)=>s+(v-cz[j])**2,0); if(d<bd){bd=d;best=i;}});
  // UI
  const colour = risk>=60?'#fb7185':risk>=35?'#fbbf24':'#34d399';
  $('#riskRing').style.background=`conic-gradient(${colour} ${risk*3.6}deg, rgba(255,255,255,.08) 0deg)`;
  $('#riskPct').textContent=risk+'%';
  $('#verdictTitle').textContent = risk>=60?'🚨 Rescue window open':risk>=35?'⚠️ Watch closely':'✅ On the bridge';
  $('#verdictText').textContent = risk>=60
    ? 'This student is sliding silently. A mentor call this week can still change the ending.'
    : risk>=35 ? 'Early signs of strain. A check-in now prevents a crisis later.'
    : 'Signals look healthy. Light-touch support keeps them climbing.';
  [['Dropout','#barDropout','#pctDropout'],['Enrolled','#barEnrolled','#pctEnrolled'],['Graduate','#barGraduate','#pctGraduate']]
    .forEach(([k,bar,pct])=>{const v=Math.round(proba[k]*100);$(bar).style.width=v+'%';$(pct).textContent=v+'%';});
  $('#predGrade').textContent=grade.toFixed(1)+' / 20';
  $('#personaName').textContent=PERSONAS[best].name;
  // drivers: dropout coef * z
  const di=M.clfClasses.indexOf('Dropout');
  const drivers=M.features.map((f,i)=>({f,v:M.clfCoef[di][i]*z[i]}))
    .filter(d=>Math.abs(d.v)>0.08).sort((a,b)=>Math.abs(b.v)-Math.abs(a.v)).slice(0,5);
  const nice={'Curricular units 1st sem (approved)':'Subjects approved','Curricular units 1st sem (grade)':'Sem 1 grade','Tuition fees up to date':'Fees up to date','Debtor':'Debt','Scholarship holder':'Scholarship','Age at enrollment':'Age','Admission grade':'Admission grade','Curricular units 1st sem (evaluations)':'Evaluations attempted','Curricular units 1st sem (without evaluations)':'Missed evaluations','Displaced':'Living away','Previous qualification (grade)':'Previous grade'};
  $('#drivers').innerHTML=drivers.map(d=>`<div class="driver"><span>${nice[d.f]||d.f}</span><b class="${d.v<0?'good':''}">${d.v>0?'▲ risk':'▼ protects'}</b></div>`).join('')||'<div class="driver"><span>No strong risk drivers</span><b class="good">▼ calm</b></div>';
  window.__risk=risk;
  return risk;
}
function logRescue(html){
  const log=$('#rescueLog');
  if(log.textContent.includes('No intervention'))log.innerHTML='';
  log.insertAdjacentHTML('beforeend',`<p>${html}</p>`);
}
$$('.preset').forEach(b=>b.addEventListener('click',()=>{applyPreset(b.dataset.preset);toast(`${PRESETS[b.dataset.preset].label} loaded on Rescue Radar`);}));
[['#feesToggle','Tuition fees up to date'],['#scholarToggle','Scholarship holder'],['#debtorToggle','Debtor'],['#displacedToggle','Displaced']]
.forEach(([sel,f])=>$(sel).addEventListener('change',e=>{inputs[F[f]]=e.target.checked?1:0;predict();}));
$$('.rescue-btn').forEach(b=>b.addEventListener('click',()=>{
  const before=predict();
  if(b.dataset.action==='mentor'){
    inputs[F['Curricular units 1st sem (approved)']]=Math.min(12,inputs[F['Curricular units 1st sem (approved)']]+3);
    inputs[F['Curricular units 1st sem (grade)']]=Math.min(18,inputs[F['Curricular units 1st sem (grade)']]+3.5);
    inputs[F['Curricular units 1st sem (evaluations)']]+=4;
    inputs[F['Curricular units 1st sem (without evaluations)']]=0;
    logRescue('📞 Mentor call done. Study plan set, evaluations re-attempted.');
  }else if(b.dataset.action==='fees'){
    inputs[F['Tuition fees up to date']]=1; inputs[F['Debtor']]=0;
    logRescue('💸 Fee instalment approved. Financial pressure lifted.');
  }else if(b.dataset.action==='scholarship'){
    inputs[F['Scholarship holder']]=1; inputs[F['Tuition fees up to date']]=1;
    logRescue('🎓 Scholarship guidance given. Application submitted.');
  }else{ applyPreset(currentPreset); toast('Student reset'); return; }
  syncOutputs(); const after=predict();
  logRescue(`🛟 Risk ${before}% → <strong>${after}%</strong>. Support works when it arrives early.`);
  toast(`🛟 Rescue applied — risk ${before}% → ${after}%`);
  if(after<60 && window.__confetti)window.__confetti();
}));
$('#storyBtn').addEventListener('click',()=>{
  applyPreset('aarav');
  document.getElementById('radar').scrollIntoView({behavior:'smooth'});
  const steps=[
    ['Aarav stopped attending. Nobody noticed — yet.',0],
    ['Rescue Radar flags him in semester 1: high risk.',1400],
    ['Mentor call + fee support applied…',2800],
  ];
  steps.forEach(([msg,t])=>setTimeout(()=>{toast(msg);$('#bridgeCaption').textContent=msg;},t));
  setTimeout(()=>document.querySelector('[data-action="mentor"]').click(),4200);
  setTimeout(()=>document.querySelector('[data-action="fees"]').click(),5600);
});
// queue
$('#queueList').innerHTML=M.queue.map(q=>`<div class="queue-row">
  <strong>${q.id}<small>${PERSONAS[q.cluster].name}</small></strong>
  <span>Approved ${q.approved} subjects · predicted grade ${q.grade}/20 · fees ${q.fees?'current':'<b style="color:#fda4af">behind</b>'}${q.debtor?' · debt':''}</span>
  <span class="risk-chip">${Math.min(99,q.risk)}% risk</span></div>`).join('');
$('#exportBtn').addEventListener('click',()=>{
  const rows=[['student_id','dropout_risk_pct','predicted_grade','approved_subjects','persona'],
    ...M.queue.map(q=>[q.id,Math.min(99,q.risk),q.grade,q.approved,PERSONAS[q.cluster].name])];
  const blob=new Blob([rows.map(r=>r.map(v=>`"${v}"`).join(',')).join('\n')],{type:'text/csv'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='shikshasetu-mentor-queue.csv';a.click();URL.revokeObjectURL(a.href);
  toast('Mentor queue exported 📄');
});
// metrics
const reg=M.metrics.regression, clf=M.metrics.classification, clu=M.metrics.clustering;
$('#regMetrics').innerHTML=Object.entries(reg).map(([k,v])=>`<div class="metric-row"><span>${k}</span><b>MAE ${v.MAE} · R² ${v.R2}</b></div>`).join('');
$('#clfMetrics').innerHTML=Object.entries(clf).map(([k,v])=>`<div class="metric-row"><span>${k}</span><b>recall ${Math.round(v.dropout_recall*100)}% · F1 ${v.dropout_f1}</b></div>`).join('');
$('#cluMetrics').innerHTML=Object.entries(clu.silhouette_by_k).map(([k,v])=>`<div class="metric-row"><span>k = ${k}</span><b>silhouette ${v}</b></div>`).join('');
buildSliders(); applyPreset('aarav');
if(new URLSearchParams(location.search).has('rescued')){
  document.querySelector('[data-action="mentor"]').click();
  document.querySelector('[data-action="fees"]').click();
}


/* --- Creative layer: cursor glow, tilt, reveal, confetti --- */
addEventListener('pointermove',e=>{
  document.body.style.setProperty('--mx',(e.clientX/innerWidth*100)+'%');
  document.body.style.setProperty('--my',(e.clientY/innerHeight*100)+'%');
});
$$('.tilt').forEach(el=>{
  el.addEventListener('pointermove',e=>{
    const r=el.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
    el.style.transform=`perspective(1100px) rotateY(${x*7}deg) rotateX(${-y*7}deg)`;
  });
  el.addEventListener('pointerleave',()=>el.style.transform='');
});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.12});
$$('.section-head,.persona,.panel,.ethics-grid article,.kpi-row article').forEach(el=>{el.classList.add('reveal');io.observe(el);});
function confetti(){
  const c=$('#confetti'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;
  const cols=['#f59e0b','#22d3ee','#fb7185','#34d399','#a78bfa'];
  const parts=Array.from({length:170},()=>({x:innerWidth/2+(Math.random()-.5)*420,y:innerHeight*.62,
    vx:(Math.random()-.5)*13,vy:-Math.random()*13-5,s:5+Math.random()*7,
    col:cols[Math.floor(Math.random()*cols.length)],r:Math.random()*6.28}));
  let frames=0;
  (function tick(){x.clearRect(0,0,c.width,c.height);
    parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.34;p.r+=.12;
      x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.col;x.fillRect(-p.s/2,-p.s/2,p.s,p.s*.62);x.restore();});
    if(++frames<115)requestAnimationFrame(tick);else x.clearRect(0,0,c.width,c.height);})();
}
window.__confetti=confetti;


/* Lazy-load Spline viewer only when its section approaches (demo never blocks) */
(function(){
  const frame=document.querySelector('.spline-frame'); if(!frame)return;
  const load=()=>{const sc=document.createElement('script');sc.type='module';
    sc.src='https://unpkg.com/@splinetool/viewer/build/spline-viewer.js';
    document.body.appendChild(sc);};
  new IntersectionObserver((es,obs)=>{if(es[0].isIntersecting){load();obs.disconnect();}},{rootMargin:'600px'}).observe(frame);
})();
