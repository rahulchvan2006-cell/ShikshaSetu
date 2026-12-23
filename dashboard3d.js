import * as THREE from 'three';

// Three.js 3D dashboard: cohort outcome bars, persona orbs, mentor risk towers.
// Drag to orbit. Bars animate in; selected student's risk tower pulses.
const canvas=document.getElementById('dashboard3d');
let renderer=null;
try{
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.shadowMap.enabled=true;
}catch(e){canvas.style.display='none';}

if(renderer){
  const M=window.SHIKSHASETU_MODELS;
  const scene=new THREE.Scene();
  scene.fog=new THREE.FogExp2(0x0a101d,0.011);
  const camera=new THREE.PerspectiveCamera(46,1.7,0.1,220);
  camera.position.set(0,13,34);
  scene.add(new THREE.AmbientLight(0xbcd3ff,1.05));
  const key=new THREE.DirectionalLight(0xffffff,2.7);key.position.set(14,24,14);key.castShadow=true;scene.add(key);
  const pink=new THREE.PointLight(0xf43f5e,650,80);pink.position.set(-18,9,10);scene.add(pink);
  const teal=new THREE.PointLight(0x22d3ee,650,80);teal.position.set(18,8,12);scene.add(teal);

  const world=new THREE.Group();scene.add(world);
  const mat=(c,e=0,ei=0)=>new THREE.MeshStandardMaterial({color:c,roughness:.32,metalness:.35,emissive:e,emissiveIntensity:ei});
  // Floor grid
  const floor=new THREE.Mesh(new THREE.CylinderGeometry(19,20.5,1,64),mat(0x10203a,0x0e7490,.14));
  floor.position.y=-6.6;floor.receiveShadow=true;world.add(floor);
  const grid=new THREE.GridHelper(34,20,0x22d3ee,0x1e3a5f);
  grid.position.y=-6.05;grid.material.transparent=true;grid.material.opacity=.32;world.add(grid);

  const bars=[];
  function bar(x,z,h,color,label){
    const g=new THREE.Group();
    const body=new THREE.Mesh(new THREE.BoxGeometry(2.5,h,2.5),mat(color,color,.42));
    body.position.y=h/2;body.castShadow=true;g.add(body);
    const cap=new THREE.Mesh(new THREE.SphereGeometry(1.05,24,18),mat(0xffffff,color,.8));
    cap.position.y=h+.7;g.add(cap);
    g.position.set(x,-6,z);g.userData={h,label,cap};
    world.add(g);bars.push(g);return g;
  }
  // Cohort outcomes (real counts / 220 scale)
  bar(-12.5,-4,10.0,0x34d399,'Graduate 2,209');
  bar(-8.6,-4,6.5,0xfb7185,'Dropout 1,421');
  bar(-4.7,-4,3.6,0xfbbf24,'Enrolled 794');
  // Risk bands
  bar(1.2,-4,4.1,0xe11d48,'High risk 890');
  bar(5.1,-4,2.3,0xf59e0b,'Watch 506');
  bar(9.0,-4,13.8,0x22d3ee,'Safe 3,028');
  // Persona orbs front row
  const orbs=[];
  [[-10,4.6,2.15,0x34d399],[-3.4,5.4,1.65,0xfbbf24],[3.2,4.6,2.5,0xfb7185]].forEach(([x,z,r,c],i)=>{
    const orb=new THREE.Mesh(new THREE.SphereGeometry(r,40,32),mat(c,c,.55));
    orb.position.set(x,-6+r,z);orb.castShadow=true;orb.userData={r,o:i*2.1};
    world.add(orb);orbs.push(orb);
    const halo=new THREE.Mesh(new THREE.TorusGeometry(r+.55,.06,10,64),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.85}));
    halo.rotation.x=Math.PI/2.4;halo.position.copy(orb.position);world.add(halo);orbs.push(halo);
  });
  // Mentor queue risk towers (top 8)
  const towers=[];
  (M.queue||[]).slice(0,8).forEach((q,i)=>{
    const h=2+ (Math.min(99,q.risk)/99)*7;
    const tower=new THREE.Mesh(new THREE.CylinderGeometry(.62,.8,h,20),mat(0xf43f5e,0xe11d48,.6));
    tower.position.set(8.6+i*1.55,-6+h/2,5.2);tower.castShadow=true;
    tower.userData={h,o:i*.7};world.add(tower);towers.push(tower);
  });
  // Particles
  const pGeo=new THREE.BufferGeometry(),pPos=new Float32Array(500*3);
  for(let i=0;i<500;i++){pPos[i*3]=(Math.random()-.5)*46;pPos[i*3+1]=Math.random()*24-7;pPos[i*3+2]=(Math.random()-.5)*24-2;}
  pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));
  world.add(new THREE.Points(pGeo,new THREE.PointsMaterial({color:0xfde68a,size:.15,transparent:true,opacity:.8})));

  let dragRot=0,dragging=false,lastX=0,mouseX=0;
  addEventListener('pointermove',e=>{
    mouseX=(e.clientX/innerWidth-.5)*2;
    if(dragging){dragRot+=(e.clientX-lastX)*.005;lastX=e.clientX;}
  });
  canvas.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;canvas.setPointerCapture(e.pointerId);});
  addEventListener('pointerup',()=>dragging=false);
  function resize(){
    const w=canvas.clientWidth||900,h=canvas.clientHeight||520;
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  addEventListener('resize',resize);resize();
  const clock=new THREE.Clock();
  function animate(){
    requestAnimationFrame(animate);
    const t=clock.getElapsedTime();
    const grow=Math.min(1,t/1.6), ease=1-Math.pow(1-grow,3);
    bars.forEach((g,i)=>{
      g.scale.y=Math.max(.02,ease);
      g.children[1].position.y=g.userData.h+.7+Math.sin(t*2+i)*.16;
    });
    orbs.forEach((o,i)=>{o.position.y+=Math.sin(t*1.7+i*1.3)*.008;o.rotation.y+=.008;});
    towers.forEach((tw,i)=>{tw.scale.y=1+Math.sin(t*2.6+tw.userData.o)*.05;});
    world.rotation.y=dragRot+Math.sin(t*.18)*.14+mouseX*.06;
    camera.lookAt(0,.5,0);
    renderer.render(scene,camera);
  }
  animate();
}
