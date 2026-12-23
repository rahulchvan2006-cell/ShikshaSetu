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
let studentName='You', submitted=null, inputs=[...M.medians], requestedSupports=[];

function syncOutputs(){}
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
    $('#rescueLog').innerHTML='<p>No request sent yet. Clicking sends a request to your teacher — nothing changes until teacher approves.</p>';
  }
  window.__student={name:studentName,seed:Date.now()+Math.random(),face:randomFace()};
  $('#stageName').textContent=studentName+(userUsn?' · '+userUsn:'')+' · your avatar';
  syncOutputs();
  const risk=predict();
  const emotion=risk>=60?'😢 Sad — needs support now':risk>=35?'😖 In strain — check in soon':'😊 Happy — on track';
  toast(`${studentName}, your avatar says: ${emotion} (${risk}% risk)`);
  if(!shuffleOnly)addRecord({student_name:studentName,
    subjects_approved:inputs[F['Curricular units 1st sem (approved)']],
    semester_grade:inputs[F['Curricular units 1st sem (grade)']],
    fees_up_to_date:inputs[F['Tuition fees up to date']]===1?'Yes':'No',
    scholarship:inputs[F['Scholarship holder']]===1?'Yes':'No',
    debtor:inputs[F['Debtor']]===1?'Yes':'No',
    dropout_risk_pct:risk,emotion:risk>=60?'Sad':risk>=35?'In strain':'Happy',
    support_needed:supportNeeds().map(n=>n.label.replace(/^[^ ]+ /,'')).join('; ')||'None',
    teacher_name:'',teacher_response:'Awaiting teacher',response_channel:'',status:risk>=35?'Pending':'Safe'});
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
  const needs=supportNeeds();
  $('#supportNeeded').innerHTML='<strong>Support needed:</strong> '+(needs.length
    ? needs.map(n=>`<span class="need-chip">${n.label}</span>`).join('')+'<br>Your teacher can see this and guide you.'
    : '<span class="need-chip ok">No urgent support</span> Keep going — light check-ins are enough.');
  if(submitted&&studentName&&studentName!=='You'){
    localStorage.setItem('shiksha_student',JSON.stringify({name:studentName,usn:userUsn,risk,
      emotion:risk>=60?'Sad':risk>=35?'In strain':'Happy',needs:needs.map(n=>n.key),requested:[...requestedSupports],
      approved:inputs[F['Curricular units 1st sem (approved)']],
      grade:inputs[F['Curricular units 1st sem (grade)']],
      fees:inputs[F['Tuition fees up to date']]===1,scholar:inputs[F['Scholarship holder']]===1,
      debtor:inputs[F['Debtor']]===1,inputs:[...inputs],at:Date.now()}));
  }
  return risk;
}
function log(html){
  const el=$('#rescueLog');
  if(el.textContent.includes('No request'))el.innerHTML='';
  el.insertAdjacentHTML('beforeend',`<p>${html}</p>`);
}
$$('[data-action]').forEach(b=>b.addEventListener('click',()=>{
  if(b.dataset.action==='reset'){
    if(submitted)inputs=[...submitted];
    requestedSupports=[];
    $$('[data-action]').forEach(x=>x.classList.remove('requested'));
    $('#rescueLog').innerHTML='<p>No request sent yet. Clicking sends a request to your teacher — nothing changes until teacher approves.</p>';
    syncOutputs();predict();toast('Reset to your info');return;
  }
  const key=b.dataset.action;
  const labels={mentor:'📞 Mentor call + study plan',fees:'💸 Fee instalment support',scholarship:'🎓 Scholarship guidance'};
  if(requestedSupports.includes(key)){toast('Already requested — waiting for teacher ⏳');return;}
  requestedSupports.push(key);
  b.classList.add('requested');
  b.textContent='⏳ Requested: '+labels[key].replace(/^[^ ]+ /,'');
  // Save request for teacher (risk does NOT change)
  try{
    const cur=JSON.parse(localStorage.getItem('shiksha_student')||'{}');
    cur.requested=requestedSupports;
    localStorage.setItem('shiksha_student',JSON.stringify(cur));
  }catch(e){}
  log(`🙏 Request sent to teacher: <strong>${labels[key]}</strong>. Waiting for approval — risk unchanged until teacher guides you.`);
  toast('🙏 Request sent — teacher will see what you want');
  addRecord({student_name:studentName,subjects_approved:inputs[F['Curricular units 1st sem (approved)']],
    semester_grade:inputs[F['Curricular units 1st sem (grade)']],
    fees_up_to_date:inputs[F['Tuition fees up to date']]===1?'Yes':'No',
    scholarship:inputs[F['Scholarship holder']]===1?'Yes':'No',
    debtor:inputs[F['Debtor']]===1?'Yes':'No',
    dropout_risk_pct:window.__risk,emotion:window.__risk>=60?'Sad':window.__risk>=35?'In strain':'Happy',
    support_needed:labels[key],teacher_name:'',teacher_response:'Student requested — awaiting teacher',
    response_channel:'Request',status:'Requested'});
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
window.__student={name:'You',seed:1,face:randomFace()};
syncOutputs();predict();

// ---------- Support recommendation ----------
function supportNeeds(){
  const needs=[];
  const approved=inputs[F['Curricular units 1st sem (approved)']];
  const grade=inputs[F['Curricular units 1st sem (grade)']];
  if(approved<=3||grade<10)needs.push({key:'mentor',label:'📞 Mentor call + study plan'});
  if(inputs[F['Tuition fees up to date']]!==1||inputs[F['Debtor']]===1)needs.push({key:'fees',label:'💸 Fee instalment support'});
  if(inputs[F['Scholarship holder']]!==1)needs.push({key:'scholarship',label:'🎓 Scholarship guidance'});
  return needs;
}
// ---------- Login: student / teacher ----------
let role='student', userName='', userUsn='';
$$('.role-tab').forEach(b=>b.addEventListener('click',()=>{
  role=b.dataset.role;
  $$('.role-tab').forEach(x=>x.classList.toggle('active',x===b));
  $('#loginUsnWrap').hidden=role!=='student';
  $('#loginNameLabel').textContent=role==='teacher'?'Username (your name)':'Name';
  $('#loginError').hidden=true;
  $('#loginBtn').textContent=role==='teacher'?'Enter as Teacher →':'Enter as Student →';
}));
$('#loginForm').addEventListener('submit',e=>{
  e.preventDefault();
  const err=$('#loginError');
  userName=($('#loginName').value||'').trim();
  const password=($('#loginPassword').value||'').trim();
  if(role==='student'){
    userUsn=($('#loginUsn').value||'').trim().toUpperCase();
    if(!/^4VV24CI[0-9]+$/.test(userUsn)){
      err.textContent='❌ USN must start with 4VV24CI followed by your number, e.g. 4VV24CI001';
      err.hidden=false;return;
    }
    if(password.toUpperCase()!==userUsn){
      err.textContent='❌ Password must be the same as your USN ('+userUsn+')';
      err.hidden=false;return;
    }
  }else{
    userUsn='';
    if(password!=='VVCE'){
      err.textContent='❌ Teacher password must be VVCE';
      err.hidden=false;return;
    }
  }
  err.hidden=true;
  if(!userName)userName=role==='teacher'?'Teacher':'Student';
  document.body.className=role;
  $('#loginScreen').classList.add('hidden');
  if(role==='student'){
    $('#inName').value=userName;
    toast(`Welcome, ${userName} 🎓 Adjust your sliders and reveal your avatar`);
  }else{
    $('#teacherPanel').hidden=false;
    renderTeacherList();
    toast(`Welcome, ${userName} 👩‍🏫 Students needing support are listed below`);
    document.getElementById('teacherPanel').scrollIntoView({behavior:'smooth'});
  }
});
$('#switchUser').addEventListener('click',()=>{
  document.body.className='';
  $('#loginScreen').classList.remove('hidden');
});
// ---------- Teacher desk ----------
const SCHOLARSHIPS=[
  'National Scholarship Portal (NSP) — Post-Matric & merit schemes: scholarships.gov.in',
  'AICTE Pragati (girls) & Saksham (divyang) — aicte-india.org',
  'PM Vidyalaxmi / education loan support — check your bank + college office',
  'State EBC / fee-reimbursement scheme — your state social welfare portal',
  'Tata Trusts & private merit scholarships — apply with income + marks proof',
];
const FEE_ALTERNATIVES=[
  'Split fees into 3 monthly instalments (college office approval)',
  'Emergency student welfare fund — one-time bridge support',
  'Campus part-time work: library / lab assistant hours',
  'Fee-waiver request letter with income certificate',
  'Education loan / PM Vidyalaxmi as last option, not first',
];
let teacherSelected=null;
function teacherStudents(){
  const list=[];
  try{const cur=JSON.parse(localStorage.getItem('shiksha_student')||'null');
    if(cur)list.push({...cur,id:cur.name,live:true});}catch(e){}
  M.queue.slice(0,7).forEach(q=>list.push({id:q.id,name:q.id,risk:Math.min(99,q.risk),
    emotion:q.risk>=60?'Sad':'In strain',approved:q.approved,grade:q.grade,fees:q.fees,
    needs:[q.approved<=3?'mentor':null,!q.fees?'fees':null,'scholarship'].filter(Boolean)}));
  return list;
}
function needLabel(k){return {mentor:'📞 Mentor + study plan',fees:'💸 Fee support',scholarship:'🎓 Scholarship'}[k]||k;}
function renderTeacherList(){
  const list=teacherStudents();
  $('#teacherList').innerHTML=list.map((st,i)=>`
    <button type="button" class="teacher-student" data-i="${i}">
      <span><strong>${st.name}${st.live?' ⭐ just submitted':''}</strong>
      <small>${st.usn?st.usn+' · ':''}${st.emotion} · approved ${st.approved} · grade ${st.grade}/20 · fees ${st.fees?'current':'behind'}</small>
      <small>${st.needs.map(needLabel).join(' · ')||'No urgent support'}</small>${st.requested&&st.requested.length?`<small style="color:#fcd34d;font-weight:900">🙏 Requested: ${st.requested.map(needLabel).join(' · ')}</small>`:''}</span>
      <span class="risk-chip">${st.risk}% risk</span>
    </button>`).join('');
  $$('.teacher-student').forEach(b=>b.addEventListener('click',()=>{
    teacherSelected=list[+b.dataset.i];
    $$('.teacher-student').forEach(x=>x.classList.toggle('active',x===b));
    $('#teacherStudentTitle').textContent=teacherSelected.name+' — '+teacherSelected.emotion;
    $('#teacherDetail').innerHTML=`<p><strong>${teacherSelected.risk}% dropout risk.</strong>
      Support needed: ${teacherSelected.needs.map(k=>`<span class="need-chip">${needLabel(k)}</span>`).join('')||'<span class="need-chip ok">None urgent</span>'}</p>${teacherSelected.requested&&teacherSelected.requested.length?`<p style="color:#fcd34d;font-weight:900">🙏 Student requested: ${teacherSelected.requested.map(needLabel).join(' · ')} — please approve and guide.</p>`:''}
      <p class="note">Approve and guide below — response is recorded in the dataset, then send on WhatsApp.</p>`;
  }));
  if(list.length)$('.teacher-student').click();
}
function sendMessage(to,text){
  const msgs=JSON.parse(localStorage.getItem('shiksha_messages')||'[]');
  msgs.push({to,from:userName||'Teacher',text,at:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})});
  localStorage.setItem('shiksha_messages',JSON.stringify(msgs));
}
$$('[data-teacher]').forEach(b=>b.addEventListener('click',()=>{
  if(!teacherSelected){toast('Select a student first');return;}
  const st=teacherSelected;let text='';
  if(b.dataset.teacher==='mentor'){
    const weak=Math.max(1,6-(st.approved||0));
    text=`Hi ${st.name}, I noticed you may need support — let's talk. 📞 Mentor call tomorrow 4:00 PM.\nYour study-hour schedule:\n• Mon–Fri 6–7 PM: weakest subject (${weak} topics to recover)\n• Mon–Fri 7–8 PM: current subjects + assignments\n• Sat 10 AM–12 PM: revision + previous papers\n• Sun: rest + 30 min plan for the week\nReply here if any hour clashes with your classes.`;
  }else if(b.dataset.teacher==='fees'){
    text=`Hi ${st.name}, fee pressure should not stop your studies. Alternatives we can arrange:\n`+FEE_ALTERNATIVES.map((a,i)=>`${i+1}. ${a}`).join('\n')+`\nCome to my cabin tomorrow — we will pick the best one together.`;
  }else{
    text=`Hi ${st.name}, these existing scholarships may fit you:\n`+SCHOLARSHIPS.map((a,i)=>`${i+1}. ${a}`).join('\n')+`\nBring income certificate + last marks card; I will help you apply before deadlines.`;
  }
  sendMessage(st.name,text);
  addRecord({student_name:st.name,subjects_approved:st.approved??'',semester_grade:st.grade??'',
    fees_up_to_date:st.fees?'Yes':'No',scholarship:'',debtor:'',
    dropout_risk_pct:st.risk,emotion:st.emotion,
    support_needed:st.needs.map(needLabel).join('; '),
    teacher_name:userName||'Teacher',
    teacher_response:{mentor:'Sent mentor call + study-hour schedule',fees:'Sent fee alternatives',scholarship:'Sent existing scholarships'}[b.dataset.teacher],
    response_channel:'Teacher desk',status:'Guided'});
  const logEl=$('#teacherLog');
  if(logEl.textContent.includes('No guidance'))logEl.innerHTML='';
  logEl.insertAdjacentHTML('beforeend',`<p>✅ Sent to <strong>${st.name}</strong>: ${needLabel(b.dataset.teacher)}</p>`);
  toast(`✅ Guidance recorded for ${st.name} — send on WhatsApp below`);
  confetti();
}));

// ---------- New dataset: support_records ----------
const RECORD_COLS=['record_id','student_name','submitted_at','subjects_approved','semester_grade','fees_up_to_date','scholarship','debtor','dropout_risk_pct','emotion','support_needed','teacher_name','teacher_response','response_channel','status'];
const SEED_RECORDS=[
 {student_name:'Charvi',submitted_at:'2026-12-23 11:20',subjects_approved:4,semester_grade:15,fees_up_to_date:'No',scholarship:'No',debtor:'Yes',dropout_risk_pct:23,emotion:'Happy',support_needed:'Scholarship guidance',teacher_name:'Meena Mam',teacher_response:'Sent existing scholarships list',response_channel:'Teacher desk',status:'Guided'},
 {student_name:'STU-3340',submitted_at:'2026-12-23 10:05',subjects_approved:0,semester_grade:0,fees_up_to_date:'No',scholarship:'No',debtor:'Yes',dropout_risk_pct:99,emotion:'Sad',support_needed:'Mentor call + study plan; Fee support',teacher_name:'',teacher_response:'Awaiting teacher',response_channel:'',status:'Pending'},
 {student_name:'STU-1876',submitted_at:'2026-12-23 10:20',subjects_approved:2,semester_grade:7,fees_up_to_date:'Yes',scholarship:'No',debtor:'No',dropout_risk_pct:71,emotion:'Sad',support_needed:'Mentor call + study plan; Scholarship guidance',teacher_name:'',teacher_response:'Awaiting teacher',response_channel:'',status:'Pending'},
 {student_name:'STU-0455',submitted_at:'2026-12-23 10:40',subjects_approved:6,semester_grade:14.5,fees_up_to_date:'Yes',scholarship:'Yes',debtor:'No',dropout_risk_pct:3,emotion:'Happy',support_needed:'None',teacher_name:'',teacher_response:'No action needed',response_channel:'',status:'Safe'},
];
function getRecords(){
  try{return JSON.parse(localStorage.getItem('shiksha_records')||'null')||[...SEED_RECORDS];}
  catch(e){return [...SEED_RECORDS];}
}
function addRecord(rec){
  const records=getRecords();
  rec.record_id=records.length+1;
  rec.submitted_at=new Date().toISOString().slice(0,16).replace('T',' ');
  records.push(rec);
  localStorage.setItem('shiksha_records',JSON.stringify(records));
  renderDataset();
}
function renderDataset(){
  const records=getRecords();
  $('#datasetCount').textContent=`${records.length} records in support_records.csv (live, grows automatically)`;
  const show=['record_id','student_name','dropout_risk_pct','emotion','support_needed','teacher_name','teacher_response','status'];
  $('#datasetTable').innerHTML='<tr>'+show.map(c=>`<th>${c}</th>`).join('')+'</tr>'+
    records.slice().reverse().map(r=>'<tr>'+show.map(c=>`<td>${r[c]??''}</td>`).join('')+'</tr>').join('');
}
$('#datasetDownload').addEventListener('click',()=>{
  const records=getRecords();
  const csv=[RECORD_COLS.join(',')].concat(records.map(r=>RECORD_COLS.map(c=>`"${String(r[c]??'').replaceAll('"','""')}"`).join(','))).join('\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
  a.download='support_records.csv';a.click();URL.revokeObjectURL(a.href);
  toast('support_records.csv downloaded 📄');
});
renderDataset();
// ---------- WhatsApp agent ----------
function whatsappMessage(st){
  const needs=st.needs.map(needLabel).join(', ')||'a quick check-in';
  return `Namaste ${st.name}, this is ${userName||'your teacher'} from ShikshaSetu. `+
    `Our system shows you may need support (${st.emotion}, ${st.risk}% risk): ${needs}. `+
    `Please do not worry — we are with you. Mentor call tomorrow 4:00 PM. `+
    `Study hours: Mon–Fri 6–8 PM, Sat 10 AM–12 PM. `+
    `For fees/scholarship, come to my cabin and we will arrange alternatives together. Reply to this message so I know you received it.`;
}
$('#waBtn').addEventListener('click',()=>{
  if(!teacherSelected){toast('Select a student first');return;}
  const st=teacherSelected;
  const phone=($('#waPhone').value||'').replace(/\D/g,'');
  const text=encodeURIComponent(whatsappMessage(st));
  const url=phone?`https://wa.me/${phone.length===10?'91'+phone:phone}?text=${text}`
                 :`https://wa.me/?text=${text}`;
  window.open(url,'_blank');
  addRecord({student_name:st.name,subjects_approved:st.approved??'',semester_grade:st.grade??'',
    fees_up_to_date:st.fees?'Yes':'No',scholarship:'',debtor:'',dropout_risk_pct:st.risk,
    emotion:st.emotion,support_needed:st.needs.map(needLabel).join('; '),
    teacher_name:userName||'Teacher',teacher_response:'WhatsApp agent auto-wrote message; Mam sends on WhatsApp',
    response_channel:'WhatsApp',status:'Guided'});
  toast('💬 WhatsApp opened with auto-written message — Mam just taps Send');
});
