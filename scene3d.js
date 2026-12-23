import * as THREE from 'three';

// Spline-style interactive 3D bridge: drag to orbit, mouse parallax,
// student orb colour/speed reacts to live dropout risk (window.__risk).
const canvas = document.getElementById('bridge3d');
let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
} catch(e) { canvas.style.display='none'; }

if (renderer) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x07111f, 0.016);
  const camera = new THREE.PerspectiveCamera(50, 1.4, 0.1, 200);
  camera.position.set(0, 7, 30);
  scene.add(new THREE.AmbientLight(0x8ab6ff, 0.9));
  const sun = new THREE.DirectionalLight(0xffffff, 2.6); sun.position.set(14, 22, 12); scene.add(sun);
  const pink = new THREE.PointLight(0xf43f5e, 700, 70); pink.position.set(-16, 8, 8); scene.add(pink);
  const teal = new THREE.PointLight(0x22d3ee, 700, 70); teal.position.set(16, 6, 10); scene.add(teal);

  const world = new THREE.Group(); scene.add(world);
  // Bridge arc as tube along quadratic curve
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-15, -4, 0), new THREE.Vector3(0, 11, 0), new THREE.Vector3(15, -4, 0));
  const arcMat = new THREE.MeshStandardMaterial({color:0xf59e0b, roughness:.25, metalness:.65, emissive:0xb45309, emissiveIntensity:.55});
  world.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 80, .42, 14), arcMat));
  const deckCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-15, -4.9, 0), new THREE.Vector3(0, 10.1, 0), new THREE.Vector3(15, -4.9, 0));
  world.add(new THREE.Mesh(new THREE.TubeGeometry(deckCurve, 80, .22, 10),
    new THREE.MeshStandardMaterial({color:0x22d3ee, roughness:.3, metalness:.6, emissive:0x0e7490, emissiveIntensity:.7})));
  // Pillars + glowing nodes
  const nodeCols=[0xfb7185,0xfbbf24,0x34d399];
  [0.08,0.5,0.92].forEach((t,i)=>{
    const p=curve.getPoint(t);
    const pillar=new THREE.Mesh(new THREE.CylinderGeometry(.16,.26,p.y+8,10),
      new THREE.MeshStandardMaterial({color:0x1e3a5f,roughness:.5,metalness:.5}));
    pillar.position.set(p.x,(p.y-8)/2+ (p.y+8)/2 - (p.y+8)/2 + p.y/2 -4,0);
    pillar.position.y=(p.y + -8)/2; world.add(pillar);
    const node=new THREE.Mesh(new THREE.SphereGeometry(.85,28,28),
      new THREE.MeshStandardMaterial({color:nodeCols[i],emissive:nodeCols[i],emissiveIntensity:1.1,roughness:.2,metalness:.4}));
    node.position.copy(p); world.add(node);
  });
  // Islands at both ends
  [[-15,0xe11d48],[15,0x059669]].forEach(([x,c])=>{
    const isl=new THREE.Mesh(new THREE.CylinderGeometry(4.2,2.6,2.2,36),
      new THREE.MeshStandardMaterial({color:0x0b2a3a,roughness:.55,metalness:.3,emissive:c,emissiveIntensity:.18}));
    isl.position.set(x,-6.4,0); world.add(isl);
  });
  // Floating books
  const bookCols=[0x22d3ee,0xf59e0b,0xf472b6,0x34d399,0xa78bfa,0xfbbf24];
  const books=[];
  for(let i=0;i<16;i++){
    const b=new THREE.Mesh(new THREE.BoxGeometry(1.5,2.05,.38),
      new THREE.MeshStandardMaterial({color:bookCols[i%6],roughness:.35,metalness:.25,emissive:bookCols[i%6],emissiveIntensity:.28}));
    const a=Math.random()*Math.PI*2, r=11+Math.random()*9;
    b.position.set(Math.cos(a)*r,-3+Math.random()*13,Math.sin(a)*r*.55-3);
    b.rotation.set(Math.random(),Math.random(),Math.random());
    b.userData={s:.4+Math.random()*.9,o:Math.random()*6.28};
    world.add(b); books.push(b);
  }
  // Graduation cap at summit
  const cap=new THREE.Group();
  const board=new THREE.Mesh(new THREE.BoxGeometry(3.4,.22,3.4),
    new THREE.MeshStandardMaterial({color:0x111827,roughness:.4,metalness:.4}));
  const dome=new THREE.Mesh(new THREE.SphereGeometry(1.05,24,16,0,Math.PI*2,0,Math.PI/2),
    new THREE.MeshStandardMaterial({color:0x1f2937,roughness:.4}));
  dome.position.y=-.55;
  const tassel=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,1.5,8),
    new THREE.MeshBasicMaterial({color:0xfbbf24}));
  tassel.position.set(1.7,-.8,0);
  cap.add(board,dome,tassel); cap.position.set(0,10.6,0); cap.rotation.z=.12; world.add(cap);
  // Student orb travelling the bridge
  const orb=new THREE.Mesh(new THREE.SphereGeometry(1.05,36,36),
    new THREE.MeshStandardMaterial({color:0xfff7ed,roughness:.15,metalness:.35,emissive:0xfb7185,emissiveIntensity:1.2}));
  world.add(orb);
  const halo=new THREE.Mesh(new THREE.TorusGeometry(1.7,.06,10,70),
    new THREE.MeshBasicMaterial({color:0xfbbf24,transparent:true,opacity:.9}));
  world.add(halo);
  // Particles
  const pGeo=new THREE.BufferGeometry(); const pPos=new Float32Array(650*3);
  for(let i=0;i<650;i++){pPos[i*3]=(Math.random()-.5)*56;pPos[i*3+1]=Math.random()*28-9;pPos[i*3+2]=(Math.random()-.5)*30-4;}
  pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));
  world.add(new THREE.Points(pGeo,new THREE.PointsMaterial({color:0xfde68a,size:.17,transparent:true,opacity:.85})));

  let mouseX=0,mouseY=0,dragRot=0,dragging=false,lastX=0,travel=0.12;
  addEventListener('pointermove',e=>{
    mouseX=(e.clientX/innerWidth-.5)*2; mouseY=(e.clientY/innerHeight-.5)*2;
    if(dragging){dragRot+=(e.clientX-lastX)*.005;lastX=e.clientX;}
  });
  canvas.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;canvas.setPointerCapture(e.pointerId);});
  addEventListener('pointerup',()=>dragging=false);
  function resize(){
    const w=canvas.clientWidth||640,h=canvas.clientHeight||460;
    renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix();
  }
  addEventListener('resize',resize); resize();
  const clock=new THREE.Clock();
  const danger=new THREE.Color(0xfb7185), safe=new THREE.Color(0x34d399), mid=new THREE.Color(0xfbbf24);
  function animate(){
    requestAnimationFrame(animate);
    const t=clock.getElapsedTime();
    const risk=(window.__risk ?? 98)/100;
    travel += 0.0009 + (1-risk)*0.0022; if(travel>1)travel=0;
    const p=curve.getPoint(travel);
    orb.position.set(p.x,p.y+1.35+Math.sin(t*3)*.16,p.z);
    halo.position.copy(orb.position); halo.rotation.x=1.2; halo.rotation.z=t*1.4;
    const col=risk>.6?danger:risk>.35?mid:safe;
    orb.material.emissive.lerp(col,.06);
    arcMat.emissive.lerp(col,.03);
    books.forEach((b,i)=>{b.position.y+=Math.sin(t*b.userData.s+b.userData.o)*.008;b.rotation.y+=.006;b.rotation.x+=.003;});
    cap.position.y=10.6+Math.sin(t*1.3)*.35; cap.rotation.y=Math.sin(t*.6)*.35;
    world.rotation.y=dragRot+Math.sin(t*.14)*.1+mouseX*.14;
    world.position.y=Math.sin(t*.7)*.28;
    camera.position.y=7-mouseY*2.2; camera.lookAt(0,2.4,0);
    renderer.render(scene,camera);
  }
  animate();
}
