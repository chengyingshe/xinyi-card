import { useEffect, useRef, useState } from 'react';
import type { CardData } from './lib';
import { Blessing, bgMeta, reducedMotion, Snowfall } from './templates';
import { ChristmasScene } from './backgrounds';
export type GiftWrap='redgold'|'forestgold'|'pinkdream'|'midnight'|'kraft';
export const GIFT_WRAPS=[{id:'redgold' as GiftWrap,name:'经典红金',base:'#a92c3a',ribbon:'#f2cf7d'},{id:'forestgold' as GiftWrap,name:'墨绿烫金',base:'#185638',ribbon:'#e9c46a'},{id:'pinkdream' as GiftWrap,name:'粉色梦幻',base:'#d9728e',ribbon:'#fff3d6'},{id:'midnight' as GiftWrap,name:'深蓝星空',base:'#1e3a63',ribbon:'#f6cf7d'},{id:'kraft' as GiftWrap,name:'牛皮纸复古',base:'#a9784b',ribbon:'#5b3418'}];
function texture(w:typeof GIFT_WRAPS[number]){const c=document.createElement('canvas');c.width=96;c.height=96;const x=c.getContext('2d');if(!x)return null;x.fillStyle=w.base;x.fillRect(0,0,96,96);x.globalAlpha=.72;x.strokeStyle=w.ribbon;x.fillStyle=w.ribbon;if(w.id==='pinkdream')for(let y=8;y<96;y+=16)for(let z=8;z<96;z+=16){x.beginPath();x.arc(z,y,3.6,0,Math.PI*2);x.fill()}else if(w.id==='midnight')for(let y=10;y<96;y+=18)for(let z=10;z<96;z+=18){x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4;x.moveTo(z,y);x.lineTo(z+Math.cos(a)*7,y+Math.sin(a)*7)}x.stroke()}else for(let i=-96;i<192;i+=18){x.beginPath();x.moveTo(i,0);x.lineTo(i+96,96);x.stroke()}return c}
function heartShape(T:any,s=1){const h=new T.Shape();h.moveTo(0,-1*s);h.bezierCurveTo(-1.2*s,-.2*s,-1.3*s,.6*s,-.75*s,.85*s);h.bezierCurveTo(-.35*s,1*s,-.1*s,.75*s,0,.5*s);h.bezierCurveTo(.1*s,.75*s,.35*s,1*s,.75*s,.85*s);h.bezierCurveTo(1.3*s,.6*s,1.2*s,-.2*s,0,-1*s);return h}
function CssGift({w,onOpen}:{w:typeof GIFT_WRAPS[number];onOpen:()=>void}){return <button type="button" className="gift3d-css" style={{['--wrap' as string]:w.base,['--ribbon' as string]:w.ribbon} as React.CSSProperties} onClick={onOpen} aria-label="点按礼物盒拆开"><span className="gift3d-css-lid"/><span className="gift3d-css-body"/><span className="gift3d-css-ribbon"/><span className="gift3d-css-bow"/></button>}
export function GiftThreeScene({data,wrapId='redgold',shape='classic'}:{data:CardData;wrapId?:GiftWrap;shape?:string}){const [phase,setPhase]=useState(0);const [webglReady,setWebglReady]=useState(false);const host=useRef<HTMLDivElement>(null);const opened=useRef(false);const phaseRef=useRef(0);const resetRef=useRef<()=>void>(()=>{});const w=GIFT_WRAPS.find(x=>x.id===wrapId)??GIFT_WRAPS[0];const meta=bgMeta(data);useEffect(()=>{let dead=false,clean=()=>{};const run=async()=>{if(!host.current||reducedMotion()||!('WebGLRenderingContext'in window))return;try{const T=await import('three');if(dead||!host.current)return;const r=new T.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.shadowMap.enabled=true;r.setSize(host.current.clientWidth,host.current.clientHeight,false);host.current.appendChild(r.domElement);setWebglReady(true);const s=new T.Scene(),c=new T.PerspectiveCamera(25,host.current.clientWidth/host.current.clientHeight,.1,50);c.position.set(3.4,2.6,7.6);c.lookAt(0,.8,0);s.add(new T.HemisphereLight('#fff4dc','#1a3041',1.5));const l=new T.DirectionalLight('#fff0c8',3);l.position.set(3,5,4);l.castShadow=true;s.add(l);const g=new T.Group();g.scale.setScalar(.68);s.add(g);const tc=texture(w),tx=tc?new T.CanvasTexture(tc):undefined;if(tx){tx.wrapS=T.RepeatWrapping;tx.wrapT=T.RepeatWrapping;tx.repeat.set(2.8,2.8)}const m=new T.MeshStandardMaterial({color:w.base,map:tx,roughness:.28}),rm=new T.MeshStandardMaterial({color:w.ribbon,roughness:.2,metalness:.2});const add=(geo:any,mat:any)=>{const o=new T.Mesh(geo,mat);o.castShadow=true;o.receiveShadow=true;g.add(o);return o};const tall=shape==='tall',heart=shape==='heart',round=shape==='round';
/* body shell: thin walls + bottom, so an opened gift visibly has a cavity */
const shellMat=new T.MeshStandardMaterial({color:'#24131a',roughness:.7,side:T.DoubleSide});
if(round){const shell=add(new T.CylinderGeometry(1.1,1.1,1.35,40,1,true),m);shell.position.y=.7;const bottom=add(new T.CylinderGeometry(1.02,1.02,.12,40),shellMat);bottom.position.y=.05}
else if(heart){const outer=heartShape(T),inner=heartShape(T,.78);outer.holes.push(inner);const body=add(new T.ExtrudeGeometry(outer,{depth:1.1,bevelEnabled:true,bevelSize:.07,bevelThickness:.07,bevelSegments:3}),m);body.rotation.x=-Math.PI/2;body.position.set(0,.95,-.55);const bottom=add(new T.ExtrudeGeometry(heartShape(T,.78),{depth:.08}),shellMat);bottom.rotation.x=-Math.PI/2;bottom.position.set(0,.12,-.55)}
else {const bw=tall?1.5:2.2,bh=tall?2:1.35,bd=tall?1.2:1.7,th=.12;const front=add(new T.BoxGeometry(bw,bh,th),m);front.position.set(0,bh/2,bd/2-th/2);const back=add(new T.BoxGeometry(bw,bh,th),m);back.position.set(0,bh/2,-bd/2+th/2);const left=add(new T.BoxGeometry(th,bh,bd-2*th),m);left.position.set(-bw/2+th/2,bh/2,0);const right=add(new T.BoxGeometry(th,bh,bd-2*th),m);right.position.set(bw/2-th/2,bh/2,0);const bottom=add(new T.BoxGeometry(bw,th,bd),shellMat);bottom.position.y=.04}
/* lid */
const lidY=tall?2.13:1.5;
const lidGeo=round?new T.CylinderGeometry(1.16,1.16,.26,40):heart?new T.ExtrudeGeometry(heartShape(T,1.06),{depth:.24,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:3}):tall?new T.BoxGeometry(1.62,.26,1.32):new T.BoxGeometry(2.38,.26,1.86);
const lid=add(lidGeo,m);if(heart){lid.position.set(0,.95,.58)}else{lid.position.y=lidY}
/* ribbons */
const ribbons:any[]=[];
const camAz=Math.atan2(3.4,7.6);
if(round){const front=add(new T.CylinderGeometry(1.13,1.13,1.6,32,1,true,camAz-.17,.34),rm);front.position.y=.83;ribbons.push(front)}
else if(heart){const vf=add(new T.BoxGeometry(.26,2.1,.06),rm);vf.position.set(0,.95,.86);const hf=add(new T.BoxGeometry(2.0,.26,.06),rm);hf.position.set(0,.95,.86);ribbons.push(vf,hf)}
else{const rv=add(new T.BoxGeometry(.28,tall?2.2:1.62,1.78),rm);rv.position.y=tall?1:.8;const rh=add(new T.BoxGeometry(tall?1.56:2.26,tall?2.2:1.62,.28),rm);rh.position.y=tall?1:.8;ribbons.push(rv,rh)}
if(!heart){const topX=add(new T.BoxGeometry(tall?1.65:2.4,.08,.26),rm);topX.position.y=lidY+.16;const topZ=add(new T.BoxGeometry(.26,.085,tall?1.35:1.9),rm);topZ.position.y=lidY+.17;if(round){topX.rotation.y=camAz;topZ.rotation.y=camAz}ribbons.push(topX,topZ)}
/* bow sits on lid top (or heart front top) */
const bowY=heart?1.72:lidY+.32, bowZ=heart?.88:.02;
const bowGeo=new T.SphereGeometry(1,20,12);
const bow=add(bowGeo,rm);bow.scale.set(.42,.24,.16);bow.position.set(-.38,bowY,bowZ);bow.rotation.z=-.22;
const bow2=add(bowGeo.clone(),rm);bow2.scale.set(.42,.24,.16);bow2.position.set(.38,bowY,bowZ);bow2.rotation.z=.22;
const knot=add(new T.SphereGeometry(.16,16,10),rm);knot.position.set(0,bowY,bowZ+.03);
const tailL=add(new T.BoxGeometry(.16,.72,.08),rm);tailL.position.set(-.16,bowY-.35,bowZ);tailL.rotation.z=-.18;
const tailR=add(new T.BoxGeometry(.16,.72,.08),rm);tailR.position.set(.16,bowY-.35,bowZ);tailR.rotation.z=.18;
ribbons.push(bow,bow2,knot,tailL,tailR);
ribbons.forEach(o=>{o.userData.baseY=o.position.y;o.userData.baseZ=o.position.z});
const particles:any[]=[];for(let i=0;i<36;i++){const p=add(new T.SphereGeometry(.055,8,6),new T.MeshBasicMaterial({color:['#f6cf7d','#e58bb0','#8ecae6'][i%3]}));p.visible=false;particles.push(p)}
let f=0,v=0,drag=false,last=0,started=0;
const resetScene=()=>{opened.current=false;started=0;phaseRef.current=0;setPhase(0);lid.position.set(0,heart?.95:lidY,heart?.58:0);lid.rotation.set(0,0,0);ribbons.forEach(o=>{o.visible=true;o.position.y=o.userData.baseY;o.position.z=o.userData.baseZ;o.rotation.z=o.userData.baseRZ??o.rotation.z});particles.forEach(p=>p.visible=false)};
ribbons.forEach(o=>o.userData.baseRZ=o.rotation.z);
resetRef.current=resetScene;
const down=(e:PointerEvent)=>{drag=true;last=e.clientX;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)},move=(e:PointerEvent)=>{if(drag){v+=(e.clientX-last)*.006;last=e.clientX}},up=()=>{drag=false},click=()=>{if(Math.abs(v)<.02&&!opened.current){opened.current=true;started=performance.now();phaseRef.current=1;setPhase(1)}};
for(const [n,fn] of [['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up],['click',click]] as any[])r.domElement.addEventListener(n,fn);
const loop=()=>{f=requestAnimationFrame(loop);v*=.92;g.rotation.y+=v;g.rotation.y*=.965;g.position.y=.08+Math.sin(performance.now()*.0017)*.035;
if(opened.current){const el=(performance.now()-started)/1000;const p=el<.5?1:el<1.1?2:el<1.65?3:4;if(p!==phaseRef.current){phaseRef.current=p;setPhase(p)}
if(p>=1){const t=Math.min(1,el/.5);ribbons.forEach((o,i)=>{o.position.y=o.userData.baseY-t*(.7+i*.03);o.position.z=o.userData.baseZ+t*.3;o.rotation.z=o.userData.baseRZ+(i%2?1:-1)*t*.4;if(el>.5)o.visible=false})}
if(p>=2){const t=Math.min(1,(el-.5)/.6);lid.position.y=(heart?.95:lidY)+t*1.5;lid.rotation.x=-t*1.25;lid.rotation.z=t*.35}
if(p>=3){const t=Math.min(1,(el-1.1)/.55);particles.forEach((q,i)=>{q.visible=true;const a=i/36*Math.PI*2;q.position.set(Math.cos(a)*t*1.8,1.2+Math.sin(a)*t*.9+t*.6,Math.sin(a)*t*.9)})}
if(p>=4){particles.forEach(q=>{q.visible=false})}}
r.render(s,c)};loop();
clean=()=>{cancelAnimationFrame(f);r.dispose();r.domElement.remove()}}catch{}};void run();return()=>{dead=true;clean()}},[wrapId,shape]);
return <div className="stage-inner" style={{['--ink' as string]:meta.ink,['--sub' as string]:meta.sub} as React.CSSProperties}><ChristmasScene bg={meta.id}/><Snowfall count={phase===4?40:18} strong={phase===4}/><div className={`gift-three-host${phase===4?' is-open':''}${webglReady?' webgl-ready':''}`}><div ref={host} className="gift-three-canvas"/>{phase===4?<div className="gift3d-blessing"><div className="foil-card"><p className="foil-title">Merry Christmas</p><Blessing data={data} ink="#4a3520" sub="#96754a"/></div><button type="button" className="replay-btn" onClick={()=>resetRef.current()}>再看一次</button></div>:!webglReady&&<CssGift w={w} onOpen={()=>{opened.current=true;phaseRef.current=4;setPhase(4)}}/>}</div></div>}
