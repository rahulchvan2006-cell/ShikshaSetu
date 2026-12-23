import * as THREE from 'three';

// Interactive 3D student: face, hair, outfit and expression change with
// the selected student and live dropout risk. Drag to rotate; eyes follow cursor.
const canvas=document.getElementById('student3d');
let renderer=null;
try{
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.shadowMap.enabled=true;
}catch(e){canvas.style.display='none';}

if(renderer){
  const scene=new THREE.Scene();
  scene.fog=new THREE.FogExp2(0x0a101d,0.012);
  const camera=new THREE.PerspectiveCamera(42,1.25,0.1,200);
  camera.position.set(0,2.2,17);
  scene.add(new THREE.AmbientLight(0xbcd3ff,1.0));
  const key=new THREE.DirectionalLight(0xffffff,2.8);key.position.set(7,12,9);key.castShadow=true;scene.add(key);
  const rim=new THREE.PointLight(0x22d3ee,500,60);rim.position.set(-10,5,6);scene.add(rim);
  const warm=new THREE.PointLight(0xf59e0b,420,60);warm.position.set(10,3,7);scene.add(warm);

  const world=new THREE.Group();scene.add(world);
  const mat=(c,r=.45,m=.15,e=0,ei=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:ei});

  // Bridge arc behind student
  const curve=new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-11,-3.4,-4),new THREE.Vector3(0,6.5,-4),new THREE.Vector3(11,-3.4,-4));
  const arcMat=mat(0xf59e0b,.28,.6,0xb45309,.5);
  world.add(new THREE.Mesh(new THREE.TubeGeometry(curve,72,.3,12),arcMat));
  const deck=new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-11,-4.1,-4),new THREE.Vector3(0,5.8,-4),new THREE.Vector3(11,-4.1,-4));
  world.add(new THREE.Mesh(new THREE.TubeGeometry(deck,72,.15,10),mat(0x22d3ee,.3,.6,0x0e7490,.7)));
  // Platform
  const platform=new THREE.Mesh(new THREE.CylinderGeometry(5.4,6.2,.7,48),mat(0x12233d,.5,.35,0x0e7490,.16));
  platform.position.y=-5.1;platform.receiveShadow=true;world.add(platform);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(5.45,.07,10,90),new THREE.MeshBasicMaterial({color:0xfbbf24}));
  ring.rotation.x=Math.PI/2;ring.position.y=-4.72;world.add(ring);
  // Floating books
  const bookCols=[0x22d3ee,0xf59e0b,0xf472b6,0x34d399,0xa78bfa];
  const books=[];
  for(let i=0;i<12;i++){
    const b=new THREE.Mesh(new THREE.BoxGeometry(1.05,1.45,.3),mat(bookCols[i%5],.35,.25,bookCols[i%5],.3));
    const a=i/12*Math.PI*2;
    b.position.set(Math.cos(a)*7.6,-1.5+Math.sin(i*2.1)*3.4,Math.sin(a)*2.6-1.5);
    b.rotation.set(Math.random(),Math.random(),Math.random());
    b.userData={o:Math.random()*6.28,s:.6+Math.random()};
    world.add(b);books.push(b);
  }
  // Particles
  const pGeo=new THREE.BufferGeometry(),pPos=new Float32Array(420*3);
  for(let i=0;i<420;i++){pPos[i*3]=(Math.random()-.5)*34;pPos[i*3+1]=Math.random()*18-6;pPos[i*3+2]=(Math.random()-.5)*16-3;}
  pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));
  world.add(new THREE.Points(pGeo,new THREE.PointsMaterial({color:0xfde68a,size:.14,transparent:true,opacity:.8})));

  // ---- Student character ----
  const student=new THREE.Group();world.add(student);
  const skinMat=mat(0xc68863,.55,.05),hairMat=mat(0x1f2937,.6,.1),shirtMat=mat(0xe11d48,.5,.12);
  // Torso (hoodie)
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(2.35,2.4,10,28),shirtMat);
  torso.position.y=-3.1;torso.scale.set(1.08,1,.78);torso.castShadow=true;student.add(torso);
  const collar=new THREE.Mesh(new THREE.TorusGeometry(1.15,.34,12,36),shirtMat);
  collar.position.y=-.55;collar.rotation.x=1.25;student.add(collar);
  // Backpack straps
  [-1.35,1.35].forEach(x=>{
    const strap=new THREE.Mesh(new THREE.BoxGeometry(.55,3.4,.22),mat(0x111827,.6,.2));
    strap.position.set(x,-3.0,1.62);strap.rotation.z=x>0?-.1:.1;student.add(strap);
  });
  // Neck + head
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.72,.85,1.1,24),skinMat);
  neck.position.y=-.25;student.add(neck);
  const headGroup=new THREE.Group();headGroup.position.y=1.85;student.add(headGroup);
  const head=new THREE.Mesh(new THREE.SphereGeometry(2.25,48,40),skinMat);
  head.scale.set(.94,1.06,.96);head.castShadow=true;headGroup.add(head);
  // Ears
  [-2.08,2.08].forEach(x=>{
    const ear=new THREE.Mesh(new THREE.SphereGeometry(.42,20,16),skinMat);
    ear.position.set(x,-.1,0);ear.scale.set(.55,1,.8);headGroup.add(ear);
  });
  // Nose
  const nose=new THREE.Mesh(new THREE.SphereGeometry(.3,20,16),skinMat);
  nose.position.set(0,-.28,2.08);nose.scale.set(.8,1.15,.8);headGroup.add(nose);
  // Eyes (white + pupil that follows cursor)
  const pupils=[];
  [-.78,.78].forEach(x=>{
    const white=new THREE.Mesh(new THREE.SphereGeometry(.4,24,20),mat(0xffffff,.25,.05));
    white.position.set(x,.42,1.92);white.scale.set(1,1.18,.55);headGroup.add(white);
    const pupil=new THREE.Mesh(new THREE.SphereGeometry(.19,20,16),mat(0x111827,.3,.1));
    pupil.position.set(x,.42,2.22);headGroup.add(pupil);pupils.push({pupil,x});
    const shine=new THREE.Mesh(new THREE.SphereGeometry(.06,10,8),new THREE.MeshBasicMaterial({color:0xffffff}));
    shine.position.set(x+.07,.52,2.38);headGroup.add(shine);
  });
  // Eyebrows (angle = emotion)
  const brows=[];
  [-.78,.78].forEach((x,i)=>{
    const brow=new THREE.Mesh(new THREE.BoxGeometry(.78,.15,.14),hairMat);
    brow.position.set(x,1.08,2.02);headGroup.add(brow);brows.push({brow,side:i?1:-1});
  });
  // Mouth (torus arc, flips/scales with mood)
  const mouth=new THREE.Mesh(new THREE.TorusGeometry(.62,.11,12,40,Math.PI),mat(0x7c2d12,.5,.05));
  mouth.position.set(0,-.95,1.95);headGroup.add(mouth);
  // Cheeks
  const cheekMat=new THREE.MeshStandardMaterial({color:0xfb7185,roughness:.7,transparent:true,opacity:.0});
  [-1.25,1.25].forEach(x=>{
    const cheek=new THREE.Mesh(new THREE.SphereGeometry(.42,18,14),cheekMat);
    cheek.position.set(x,-.62,1.78);cheek.scale.set(1,.65,.4);headGroup.add(cheek);
  });
  // Hair styles (toggled per student)
  const hairCap=new THREE.Group();
  const capTop=new THREE.Mesh(new THREE.SphereGeometry(2.38,40,28,0,Math.PI*2,0,Math.PI*.52),hairMat);
  capTop.position.y=.62;capTop.scale.set(.96,1,.98);hairCap.add(capTop);
  const fringe=new THREE.Mesh(new THREE.BoxGeometry(3.3,.75,.7),hairMat);
  fringe.position.set(0,1.95,1.55);fringe.rotation.x=.5;fringe.scale.set(.92,.55,.7);hairCap.add(fringe);
  headGroup.add(hairCap);
  const hairPony=new THREE.Group();
  const ponyTop=new THREE.Mesh(new THREE.SphereGeometry(2.4,40,28,0,Math.PI*2,0,Math.PI*.58),hairMat);
  ponyTop.position.y=.66;ponyTop.scale.set(.97,1.02,.99);hairPony.add(ponyTop);
  const tail=new THREE.Mesh(new THREE.CapsuleGeometry(.55,2.6,8,18),hairMat);
  tail.position.set(1.9,-1.4,-1.15);tail.rotation.z=.28;hairPony.add(tail);
  const band=new THREE.Mesh(new THREE.TorusGeometry(.5,.16,10,24),mat(0xf59e0b,.4,.3,0xf59e0b,.35));
  band.position.set(1.72,.35,-1.25);band.rotation.y=.7;hairPony.add(band);
  // Glasses
  const glasses=new THREE.Group();
  [-.78,.78].forEach(x=>{
    const lens=new THREE.Mesh(new THREE.TorusGeometry(.56,.07,10,36),mat(0x111827,.35,.5));
    lens.position.set(x,.42,2.18);glasses.add(lens);
  });
  const bridge=new THREE.Mesh(new THREE.BoxGeometry(.55,.09,.09),mat(0x111827,.35,.5));
  bridge.position.set(0,.55,2.18);glasses.add(bridge);
  hairPony.add(glasses);
  headGroup.add(hairPony);
  const hairPhones=new THREE.Group();
  const spiky=new THREE.Mesh(new THREE.SphereGeometry(2.36,36,24,0,Math.PI*2,0,Math.PI*.46),hairMat);
  spiky.position.y=.72;hairPhones.add(spiky);
  for(let i=0;i<7;i++){
    const spike=new THREE.Mesh(new THREE.ConeGeometry(.34,.95,10),hairMat);
    const a=(i-3)*.42;
    spike.position.set(Math.sin(a)*1.55,2.25,Math.cos(a)*1.1-.3);
    spike.rotation.z=-Math.sin(a)*.55;hairPhones.add(spike);
  }
  const bandTop=new THREE.Mesh(new THREE.TorusGeometry(2.42,.2,12,48,Math.PI),mat(0x111827,.4,.4));
  bandTop.position.y=.35;hairPhones.add(bandTop);
  [-2.32,2.32].forEach(x=>{
    const cup=new THREE.Mesh(new THREE.CylinderGeometry(.78,.78,.55,28),mat(0x2563eb,.35,.4,0x2563eb,.3));
    cup.position.set(x,.1,0);cup.rotation.z=Math.PI/2;hairPhones.add(cup);
  });
  headGroup.add(hairPhones);
  // Graduation cap floating (appears when safe)
  const gradCap=new THREE.Group();
  const board=new THREE.Mesh(new THREE.BoxGeometry(3.1,.2,3.1),mat(0x111827,.4,.4));
  const dome=new THREE.Mesh(new THREE.SphereGeometry(.95,24,16,0,Math.PI*2,0,Math.PI/2),mat(0x1f2937,.4,.3));
  dome.position.y=-.5;
  const tassel=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,1.35,8),new THREE.MeshBasicMaterial({color:0xfbbf24}));
  tassel.position.set(1.55,-.7,0);
  gradCap.add(board,dome,tassel);
  gradCap.position.set(3.9,4.6,1.2);gradCap.rotation.z=.18;world.add(gradCap);
  // Warning orb (appears when high risk)
  const warnOrb=new THREE.Mesh(new THREE.SphereGeometry(.72,28,22),
    new THREE.MeshStandardMaterial({color:0xfb7185,emissive:0xe11d48,emissiveIntensity:1.4,roughness:.25}));
  warnOrb.position.set(-4.1,4.4,1.2);world.add(warnOrb);

  let lastStudent='';
  function applyStudent(){
    const s=window.__student;if(!s||(s.seed||s.name)===lastStudent)return;
    lastStudent=s.seed||s.name;
    skinMat.color.setHex(s.face.skin);
    hairMat.color.setHex(s.face.hair);
    shirtMat.color.setHex(s.face.shirt);
    hairCap.visible=s.face.style==='cap';
    hairPony.visible=s.face.style==='ponytail';
    hairPhones.visible=s.face.style==='headphones';
  }

  let mouseX=0,mouseY=0,dragRot=0,dragging=false,lastX=0,blink=0;
  addEventListener('pointermove',e=>{
    mouseX=(e.clientX/innerWidth-.5)*2;mouseY=(e.clientY/innerHeight-.5)*2;
    if(dragging){dragRot+=(e.clientX-lastX)*.006;lastX=e.clientX;}
  });
  canvas.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;canvas.setPointerCapture(e.pointerId);});
  addEventListener('pointerup',()=>dragging=false);
  function resize(){
    const w=canvas.clientWidth||640,h=canvas.clientHeight||520;
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  addEventListener('resize',resize);resize();
  const clock=new THREE.Clock();
  const danger=new THREE.Color(0xfb7185),mid=new THREE.Color(0xfbbf24),safe=new THREE.Color(0x34d399);
  function animate(){
    requestAnimationFrame(animate);
    const t=clock.getElapsedTime();
    applyStudent();
    const risk=(window.__risk??98)/100;
    const mood=1-risk; // 0 sad -> 1 happy
    // Expression
    mouth.rotation.z=THREE.MathUtils.lerp(0.15,Math.PI-0.0,mood); // frown -> smile arc flip
    mouth.scale.setScalar(THREE.MathUtils.lerp(.72,1.22,mood));
    mouth.position.y=THREE.MathUtils.lerp(-1.28,-.72,mood);
    brows.forEach(({brow,side})=>{
      brow.rotation.z=side*THREE.MathUtils.lerp(-.52,.1,mood);
      brow.position.y=THREE.MathUtils.lerp(.92,1.16,mood);
    });
    cheekMat.opacity=THREE.MathUtils.lerp(.08,.5,mood);
    headGroup.rotation.x=THREE.MathUtils.lerp(.3,-.05,mood)+mouseY*.1;
    headGroup.rotation.y=mouseX*.32;
    headGroup.position.y=1.85+Math.sin(t*1.8)*(.05+mood*.1);
    student.position.y=Math.sin(t*1.5)*(.04+mood*.14);
    student.rotation.y=dragRot+mouseX*.14;
    // Blink
    blink=(t%3.4);
    const eyeScale=blink>3.28?0.12:1;
    pupils.forEach(({pupil,x})=>{
      pupil.position.x=x+mouseX*.13;
      pupil.position.y=.42-mouseY*.1;
      pupil.scale.y=eyeScale;
    });
    // Risk-reactive props
    const col=risk>.6?danger:risk>.35?mid:safe;
    arcMat.emissive.lerp(col,.05);
    warnOrb.visible=risk>.55;
    warnOrb.scale.setScalar(1+Math.sin(t*5)*.16);
    warnOrb.position.y=4.4+Math.sin(t*2.4)*.25;
    gradCap.visible=risk<.45;
    gradCap.position.y=4.6+Math.sin(t*1.6)*.3;
    gradCap.rotation.y=Math.sin(t*.8)*.4;
    books.forEach(b=>{
      b.position.y+=Math.sin(t*b.userData.s+b.userData.o)*.009;
      b.rotation.y+=.007;b.rotation.x+=.003;
    });
    ring.rotation.z=t*.25;
    world.rotation.y=Math.sin(t*.16)*.05;
    camera.position.y=2.2-mouseY*.8;
    camera.lookAt(0,.6,0);
    renderer.render(scene,camera);
  }
  animate();
}
