const T=THREE,r=new T.WebGLRenderer({antialias:true}),c=r.domElement,s=new T.Scene(),w=new T.Group(),cam=new T.PerspectiveCamera(36,1,.1,500)
document.body.append(c)
s.add(w,new T.HemisphereLight(0xfffaff,0xa8bac9,1.12))
r.outputEncoding=T.sRGBEncoding
s.background=new T.Color(0xbde4f4)
s.fog=new T.FogExp2(0xc3dfed,.009)
const sun=new T.DirectionalLight(0xffe1ad,1.35)
sun.position.set(-24,30,12)
s.add(sun)
r.shadowMap.enabled=sun.castShadow=true
sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22})
sun.shadow.bias=-.00025
const boat=new T.Group(),loader=new T.TextureLoader()
w.add(boat)
function geometryFrom(data){
 const buf=new T.InterleavedBuffer(new Float32Array(data),8),g=new T.BufferGeometry()
 for(const [key,n,i] of [['position',3,0],['normal',3,3],['uv',2,6]])g.setAttribute(key,new T.InterleavedBufferAttribute(buf,n,i))
 return g
}
const hullTemplates={};
async function loadHull(prefix,bin){
 const [data,map,normalMap,roughnessMap,metalnessMap]=await Promise.all([fetch(bin).then(x=>{if(!x.ok)throw Error(bin);return x.arrayBuffer()}),...['color.webp','normal.webp','rough.png','metal.png'].map(x=>loader.loadAsync(prefix+x))])
 map.encoding=T.sRGBEncoding
 map.anisotropy=4
 const g=geometryFrom(data)
 if(prefix){const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)-1.75);g.computeBoundingSphere()}
 const model=new T.Mesh(g,new T.MeshStandardMaterial({map,normalMap,metalnessMap,roughnessMap,metalness:1,normalScale:new T.Vector2(.55,.55),side:T.DoubleSide}))
 model.castShadow=model.receiveShadow=true
 return model
}
async function vessel(){
 [hullTemplates.large,hullTemplates.starter]=await Promise.all([loadHull('','king.bin'),loadHull('starter','starter.bin')]);
 populate();view(mode)
}
vessel().catch(e=>{console.error(e);document.querySelector('#status').textContent='VESSEL LOAD FAILED'})
const cube=new T.BoxGeometry(),post=new T.CylinderGeometry(.5,.5,1,16),pine=new T.ConeGeometry(.5,1,7),ring=new T.TorusGeometry(.36,.105,8,24),batches=new Map(),dummy=new T.Object3D()
function part(shape,color,x,y,z,a,b,d,rot=0){
 if(!batches.has(shape))batches.set(shape,[])
 dummy.position.set(x,y,z);dummy.scale.set(a,b,d);dummy.rotation.z=rot;dummy.updateMatrix()
 batches.get(shape).push([dummy.matrix.clone(),new T.Color(color).convertSRGBToLinear()])
}
const box=(...args)=>part(cube,...args),rnd=Math.random,black=0x222d34,white=0xf5efe1
function dock(x,z,length,cross=false){
 const add=(shape,color,u,y,v,a,b,d)=>part(shape,color,x+(cross?v:u),y,z+(cross?u:v),cross?d:a,b,cross?a:d)
 add(cube,0x513c32,0,.27,0,length,.46,1.65)
 for(let i=.125;i<length;i+=.25)add(cube,new T.Color(0xba8860).multiplyScalar(.68+rnd()*.45),i-length/2,.55,0,.239,.12,1.8)
 for(let i=.4;i<length;i+=4){
 const u=i-length/2
 add(post,0x523c2a,u,.33,.62,.34,2.1,.34)
 add(post,white,u,1.36,.62,.36,.16,.36)
 add(post,black,u,1.07,.62,.36,.12,.36)
 add(post,black,u,.73,-.62,.16,.24,.16)
 add(cube,black,u,.85,-.62,.47,.08,.12)
 if(!cross)for(let side of [-1,1])add(ring,black,u+1,.34,side*.91,.83,.83,.83)
 }
}
dock(9,-10,36,true)
for(let z of [4.7,-4.7,-14.1,-23.5])dock(1.5,z,13)
for(let i=0;i<6;i++){
 let x=8.8,z=-4-i%3*1.16,y=1+Math.floor(i/3)*.8
 box(0xa15726,x,y,z,1,.77,1)
 for(let dy of [-.3,.3])box(0x653519,x,y+dy,z,1.04,.09,1.04)
}
for(let z of [-4.7,4.7]){
 box(white,6,1.3,z,.12,1.5,.13)
 part(ring,0xff5014,6,1.55,z+.15,1,1,1)
 for(let j of [-1,1])box(white,6+j*.36,1.55,z+.15,.22,.12,.22)
}
const coast=[]
for(let i=0;i<165;i++){
 const a=i*2.4,l=70+rnd()*80,h=9+rnd()*21,x=l*Math.cos(a),z=l*Math.sin(a)
 if(x<0&&Math.abs(z+9.4)<-x*.65+24)continue
 coast.push([x,z,23])
 part(pine,0x527490,x,h*.44,z,50,h,45)
 part(pine,white,x,h*.81,z,13,h*.26,12)
}
for(let i=0;i<550;i++){
 const a=i*2.4,l=53+rnd()*15,h=3+rnd()*10,x=l*Math.cos(a),z=l*Math.sin(a)
 if(x<0&&Math.abs(z+9.4)<30)continue
 coast.push([x,z,8])
 part(pine,0x3b5750,x,0,z,17,6,17)
 for(let j=0;j<2;j++)part(pine,j?0x24554a:0x153d38,x,h*(.38+j*.24)+1,z,h*.4,h*.74,h*.4)
}
box(0x514139,7,.3,-34,71,2,9)
for(let i=0;i<9;i++){
 let x=i*8-24,h=3+rnd()*3
 box([0x993929,0x426475,0xe8b86f][i%3],x,1.3+h/2,-34,7,h,7)
 for(let j of [-1,1]){
 part(cube,black,x+j*1.9,h+2.1,-34,4.45,.28,8,-j*.41)
 box(white,x+j*2.4,h+.05,-30.47,1.25,1.3,.12)
 box(black,x+j*2.4,h+.05,-30.38,1.02,1.05,.1)
 }
 box(black,x,2.6,-30.44,2,2.6,.15)
}
// A clear fairway runs west from the finger docks through the breakwater.
for(const side of [-1,1]){
 const color=side<0?0xd63422:0x119465
 for(const x of [-38,-72]){
 const bz=-9.4+side*15
 part(post,black,x,.04,bz,1.7,.45,1.7)
 part(post,color,x,.67,bz,1,1.1,1)
 part(post,white,x,.8,bz,1.03,.24,1.03)
 part(post,color,x,1.65,bz,.22,1,.22)
 part(post,white,x,2.25,bz,.35,.35,.35)
 }
}
let trip=null
const wake=new T.Vector4(),smooth=T.MathUtils.smoothstep
const voyage=document.createElement('div')
voyage.style.cssText='position:fixed;bottom:86px;left:50%;transform:translateX(-50%);background:#082539df;color:#ffcb6d;font:bold 12px monospace;letter-spacing:1px;padding:9px 16px;border-radius:8px;white-space:nowrap;pointer-events:none'
voyage.hidden=true
document.body.append(voyage)

function metersPerPercent(){return (boatType(selected)==='starter'?11:10)+2*perk("diesel")+perk("captain")+2*perk("range")}
function saveFuel(){
 if(!trip)return
 fleet.vitals[selected][3]=Number(trip.fuel.toFixed(3))
 localStorage.setItem(key,JSON.stringify(fleet))
 trip.savedFuel=trip.fuel
}
addEventListener('pagehide',saveFuel)
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveFuel()})
function consumeFuel(x,z){
 const a=trip
 const distance=Math.hypot(x-a.lastX,z-a.lastZ)
 a.lastX=x;a.lastZ=z
 a.fuel=Math.max(0,a.fuel-distance/metersPerPercent())
 fleet.vitals[selected][3]=a.fuel
 if(a.savedFuel-a.fuel>=1||a.fuel===0&&a.savedFuel>0)saveFuel()
}
function chooseDeparture(){
 if(boatHold()-hold().lbs<5){
 clearTimeout(noticeTimer)
 $('#notice').textContent='Hold full. Return to Harbor and sell your catch.'
 return
 }
 if(fleet.vitals[selected][3]<35){
 clearTimeout(noticeTimer)
 $('#notice').textContent='Refuel before departure · 35% minimum'
 return
 }
 if(trip||dialog.open)return
 dialog.innerHTML='<small>PORT ALDER / SLIP 0'+(selected+1)+'</small><h2>Go fishing</h2><p>Take the helm or let the boat follow the channel.</p><div style="display:grid;gap:9px"><button>Steer Myself</button><button>Automatic Departure</button><button>Cancel</button></div>'
 const [manual,auto,cancel]=dialog.querySelectorAll('button')
 manual.onclick=()=>{dialog.close();depart(true)}
 auto.onclick=()=>{dialog.close();depart(false)}
 cancel.onclick=()=>dialog.close()
 dialog.showModal()
}
function depart(playerSteers=false){
 if(trip||!models[selected]?.children.length)return
 storeButton.hidden=true
 trip={start:performance.now()/1000,pots:[],speed:0,yaw:0,playerSteers,outbound:playerSteers}
 const fuel=fleet.vitals[selected][3]
 Object.assign(trip,{fuel,savedFuel:fuel,lastX:0,lastZ:slipZ()})
 if(playerSteers)Object.assign(trip,{x:0,z:slipZ(),t:trip.start,ready:true})
 drop.textContent='Drop Crab Pot'
 $('#slip').hidden=true
 buttons[0].hidden=buttons[1].hidden=true
 buttons[2].textContent='Dock Boat';buttons[2].hidden=true
 voyage.hidden=false
 $('#status').textContent='F/V   /   UNDER WAY'
 A=-.52;E=.28;D=24;Y=2.5
}
function returnHome(){
 saveFuel()
 const frost=models[selected].getObjectByName('DeckFrost');if(frost)frost.visible=false
 models[selected].getObjectByName("DeckPots").children.forEach((o,i)=>o.visible=i<boatPots())
 landCatch()
 markers.forEach(b=>b.visible=false)
 potList.hidden=true
 gear.visible=false;drop.hidden=true;pull.hidden=true
 trip=null
 result.hidden=true
 helm.hidden=true;held.clear();drop.disabled=false;drop.style.opacity=1
 if(perk("dock")){fleet.vitals[selected][0]=100;fleet.vitals[selected][1]=100;localStorage.setItem(key,JSON.stringify(fleet))}
 models[selected].position.set(0,-.48,-9.4*selected)
 wake.w=0
 buttons[0].hidden=buttons[1].hidden=buttons[2].hidden=false
 buttons[2].textContent='Harbor'
 voyage.hidden=true
 view(2)
 angle=A;elev=E;dist=D;target=Y;z=Z
}
// Accelerate gently until clear of the pier, then build speed and coast to a stop.
function sail(t){
 const elapsed=Math.max(0,t-trip.start),m=models[selected]
 const ramp=(a,b)=>smooth(elapsed,a,b)
 function travel(a,b){
 const u=T.MathUtils.clamp((elapsed-a)/(b-a),0,1)
 return (b-a)*u*u*u*(1-u*.5)+Math.max(0,elapsed-b)
 }
 if(trip.playerSteers||elapsed>=26){navigate(t,m);return}
 const d=3*travel(0,3)+7*travel(6,12)-10*travel(21,26)
 const speed=3*ramp(0,3)+7*ramp(6,12)-10*ramp(21,26)
 const u=T.MathUtils.clamp((d-14)/50,0,1),offset=9.4*(selected-1)
 m.position.x=-d
 m.position.z=-9.4*selected+offset*u*u*(3-2*u)
 m.rotation.y=Math.atan(offset*6*u*(1-u)/50)
 ride(m,t,m.rotation.y,speed)
 consumeFuel(-d,m.position.z)
 wake.set(-d,m.position.z,m.rotation.y,speed/10)
 const follow=ramp(2,11)
 if(elapsed<11.2&&!trip.manual){A=-.52+1.83*follow;E=.28+.105*follow}
 cam.position.x-=d;cam.position.z+=m.position.z-Z
 const stern=ramp(21,26)
 if(elapsed>=21&&elapsed<26.5&&!trip.inspected){A=.94;E=.69;D=10;Y=1.1}
 cam.position.x+=2.55*stern;cam.position.z+=2*stern
 cam.lookAt(-d-3*follow+5.55*stern,target,m.position.z+2*stern)
 const label=elapsed>=26?'FISHING GROUNDS':d>75?'OPEN WATER':d>14?'HARBOR CHANNEL':'LEAVING SLIP 0'+(selected+1)
 voyage.textContent=label+'  ·  '+(speed*1.944).toFixed(1)+' KN'
 $('#status').textContent=elapsed>=26?'ON STATION':'UNDER WAY'
 fishing(t,elapsed,m)
}
for(const [shape,list] of batches){
 const mesh=new T.InstancedMesh(shape,new T.MeshStandardMaterial(),list.length)
 list.forEach(([m,col],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,col)})
 mesh.castShadow=mesh.receiveShadow=true
 w.add(mesh)
}
const rt=new T.WebGLRenderTarget(512,512),res=new T.Vector2(),time={value:0}
const swell={value:.3},waveSlider=document.querySelector('#waveHeight')
const waveModes=[[0.23,0.18,1.26,0.27],[-0.12,0.39,1.61,0.16],[0.49,-0.36,2.12,0.07]]
function surface(x,z,t){
 let y=0
 for(const [kx,kz,rate,weight] of waveModes)y+=weight*Math.sin(kx*x+kz*z-rate*t)
 return y*swell.value*(.24+.76*smooth(-x,12,58))
}
function ride(m,t,yaw,speed){
 const {x,z}=m.position,c=Math.cos(yaw),d=Math.sin(yaw)
 const L=4*(m.userData.size||1),W=1.65*(m.userData.size||1);const fore=surface(x-L*c,z+L*d,t),aft=surface(x+L*c,z-L*d,t)
 const left=surface(x-W*d,z-W*c,t),right=surface(x+W*d,z+W*c,t)
 m.position.y=-.48*(m.userData.size||1)+.35*surface(x,z,t)+.175*(fore+aft)+.15*(left+right)
 m.rotation.set(Math.atan2(left-right,2*W),yaw,Math.atan2(aft-fore,2*L)-speed*.002,'YXZ')
}
// Stretch the outer grid to the horizon.
const grid=new T.PlaneGeometry(1600,1600,192,192),vertices=grid.attributes.position
function spread(v){const n=Math.abs(v)*.12;return Math.sign(v)*(.65*n+738*Math.pow(n/96,12))}
for(let i=0;i<vertices.count;i++)vertices.setXY(i,spread(vertices.getX(i)),spread(vertices.getY(i)))
const sea=new T.Mesh(grid,new T.ShaderMaterial({
 uniforms:{daylight:{value:1},haze:{value:0},swell,weather:{value:0},wake:{value:wake},tex:{value:rt.texture},res:{value:res},t:time},
 vertexShader:`varying vec3 p;
 uniform float t,swell;
 void main(){p=(modelMatrix*vec4(position,1.)).xyz;
 float height=0.;
 height+=0.27*sin(dot(p.xz,vec2(0.23,0.18))-1.26*t);
height+=0.16*sin(dot(p.xz,vec2(-0.12,0.39))-1.61*t);
height+=0.07*sin(dot(p.xz,vec2(0.49,-0.36))-2.12*t);
 p.y=height*swell*mix(.24,1.,smoothstep(12.,58.,-p.x));
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec3 p;
 uniform float daylight,haze,swell,weather; uniform vec4 wake;uniform float t;uniform sampler2D tex;uniform vec2 res;
 float hash(vec2 a){vec3 b=fract(a.xyx*.1031);b+=dot(b,b.yzx+33.33);return fract((b.x+b.y)*b.z);}
 float noise(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 vec2 q=p.xz*vec2(1.5,5.);
 float n=noise(q+vec2(t*.45,t))+.42*noise(q*2.8-t)+.23*noise(q*6.+t*2.)-.825;
 vec3 v=normalize(cameraPosition-p);
 vec2 uv=gl_FragCoord.xy/res+vec2(.012,.057)*n;
 vec3 slope=normalize(cross(dFdx(p),dFdy(p)));
 vec3 refl=texture2D(tex,uv+slope.xz*.13).rgb;
 float f=pow(1.-v.y,3.);
 vec3 col=mix(vec3(.009,.148,.185)*(1.+n*.45),refl,.26+.54*f);
 col*=clamp(1.+slope.x*.92-slope.z*.75+p.y*.32,.48,1.65);
 col+=vec3(.65,.85,1.)*smoothstep(.51,.68,n);
 if(wake.w>0.){
 vec2 rel=p.xz-wake.xy;
 vec2 dir=vec2(cos(wake.z),-sin(wake.z));
 float aft=dot(rel,dir),side=abs(dot(rel,vec2(-dir.y,dir.x)));
 float crest=side-(aft+6.5)*.28;
 float foam=exp(-abs(crest)*2.)*smoothstep(-6.5,0.,aft);
 foam+=smoothstep(5.,8.,aft)*exp(-side*side/(3.+max(aft,0.)*.5));
 float fade=1.-smoothstep(7.,15.+wake.w*35.,aft);
 col=mix(col,vec3(.82,.97,1.),clamp(foam*fade*sqrt(wake.w)*(.75+n),0.,1.));
 }
 if(weather>0.5){
  float distanceToEye=length(cameraPosition-p);
  if(weather<1.5){
   col*=vec3(.51,.64,.78);
   vec2 cell=p.xz*2.4;
   float seed=hash(floor(cell));
   float age=fract(t*2.6+seed);
   float radius=length(fract(cell)-.25-.5*vec2(seed,hash(floor(cell)+3.2)));
   float ring=1.-smoothstep(.012,.053,abs(radius-age*.25));
   col+=vec3(.13,.19,.24)*ring*(1.-age)*(1.-smoothstep(15.,48.,distanceToEye));
  }else col=mix(col,vec3(.28,.43,.54),.22);
  col=mix(col,weather<1.5?vec3(.18,.265,.34):vec3(.63,.76,.84),smoothstep(20.,125.,distanceToEye));
 }

 // Broken foam on the upper, windward shoulder of large crests.
 float heightScale=swell*mix(.24,1.,smoothstep(12.,58.,-p.x));
 if(heightScale>.55 && p.y>.12){
  float crest=p.y/heightScale+.28*slope.x+.18*slope.z;
  float flecks=noise(p.xz*3.2-vec2(.8,.45)*t);
  float cap=smoothstep(.24,.37,crest+.17*(flecks-.5)+.095*n);
  cap*=smoothstep(.55,1.25,heightScale)*(1.-smoothstep(48.,135.,length(cameraPosition-p)));
  col=mix(col,vec3(.79,.93,1.),cap*clamp(.62+.54*n+.28*flecks,0.,1.));
 }
 if(haze>0.)col=mix(col,vec3(.53,.63,.67),smoothstep(7.,38.,distance(cameraPosition,p)));
 gl_FragColor=vec4(col*daylight,1.);
 #include <encodings_fragment>
 }`
}))
sea.material.extensions.derivatives=true;sea.rotation.x=-Math.PI/2;s.add(sea)
const $=q=>document.querySelector(q),buttons=[...document.querySelectorAll('nav button')]
const key='crabHunt3.portAlder.v1'+(new URLSearchParams(location.search).has('newFleetPreview')?'.starterPreview':'')
let fleet=JSON.parse(localStorage.getItem(key)||'null')||{cash:10000,ships:['Sea Scout',null,null],types:{0:'starter'}}
fleet.types ||= {}
const boatType=i=>fleet.types?.[i]==='starter'?'starter':'large';
const boatSize=(i=selected)=>boatType(i)==='starter'?.70:1;
const boatPots=(i=selected)=>boatType(i)==='starter'?4:8;
const boatHold=(i=selected)=>boatType(i)==='starter'?160:320;
const models=[boat],dialog=$('dialog'),plates=fleet.ships.map((_,i)=>{
 const b=document.createElement('button')
 b.className='plate';b.onclick=()=>openSlip(i);document.body.append(b);return b
})
function populate(){
 fleet.ships.forEach((name,i)=>{
 if(name&&hullTemplates[boatType(i)]&&(!models[i]||!models[i].children.length)){
 const m=models[i]||new T.Group();models[i]=m;
 m.add(hullTemplates[boatType(i)].clone(),parkedCrane.clone(),rack.clone(),station.clone());
 m.scale.setScalar(boatSize(i));m.userData.size=boatSize(i);
 m.getObjectByName("DeckPots").children.forEach((o,j)=>o.visible=j<boatPots(i));
 m.position.z=-9.4*i;w.add(m);
 }
 if(name&&models[i]?.children.length)paintBoat(i)
 plates[i].innerHTML='<small>SLIP 0'+(i+1)+'</small>'
 plates[i].append(name?'F/V '+name:'+ Buy boat')
 })
}
const money=n=>'$'+n.toLocaleString('en-US')
let selected=0,mode=2,z=-9.4,Z=z,angle,elev,dist,target,A,E,D,Y

const holdLimit=320
const haulDuration=11
// Older saves contain counts only. Keep all existing inventory until sold.
for(const [slot,n] of Object.entries(fleet.cargo||{})){
 if(typeof n==='number')fleet.cargo[slot]={count:n,lbs:n*8,caught:Date.now()}
}
const hold=()=>fleet.cargo?.[selected]||{count:0,lbs:0}
const freshness=(lot,now,slot=selected)=>fleet.outfit?.[slot]?.cold?100:lot.lbs?Math.min(100,Math.max(60,100-Math.floor((now-lot.caught)/15000))):100
// One shared Port Alder quote across boats and reloads, in cents per pound.
const buyers=[
 {name:'Home Dock',code:'H',pct:100,x:0,z:-9.4},
 {name:'Cannery',code:'C',pct:115,x:-202,z:-66},
 {name:'Factory Ship',code:'F',pct:108,x:-188,z:20}
]
function pressure(now){
 const p=fleet.supply
 return p?Math.max(0,p.discount-Math.max(0,now-p.time)/60000*2):0
}
function rate(now,buyer=buyers[0]){
 const step=Math.floor(now/30000)
 const base=1100+Math.round(200*Math.sin(step*.62)+100*Math.cos(step*1.51)+120*Math.cos(step*2*Math.PI/120))
 return Math.round(base*(1-pressure(now)/100)*buyer.pct/100)
}
const price=cents=>'$'+(cents/100).toFixed(2)
const value=(lot,now,slot=selected,buyer=buyers[0])=>Math.round(lot.lbs*rate(now,buyer)*freshness(lot,now,slot)/10000)
function weigh(count,space){
 let lbs=0,kept=0
 for(let i=0;i<count;i++){
 const weight=5+Math.floor(Math.random()*7)
 if(weight+lbs<=space){lbs+=weight;kept++}
 }
 return {lbs,count:kept,released:count-kept}
}
const result=document.createElement('div')
result.id='haulCard'
result.style.cssText='background:#062534f2;color:white;text-align:center;border:1px solid #efbe68;border-radius:10px;padding:10px 18px;font:bold 13px/1.55 monospace;pointer-events:none'
result.hidden=true
const tripPanels=document.createElement('div')
tripPanels.id='tripPanels'
tripPanels.append(result)
document.body.append(tripPanels)
let resultTimer
function landCatch(){
 if(!trip?.count||trip.landed)return
 const now=Date.now(),old=hold(),lot=trip.lot??weigh(trip.count,boatHold()-old.lbs)
 const lbs=old.lbs+lot.lbs
 const cargo={...fleet.cargo}
 if(lot.count){
 const caught=now-Math.min(600000,Math.max(0,now-(old.caught||now)))*old.lbs/lbs
 cargo[selected]={count:old.count+lot.count,lbs,caught}
 localStorage.setItem(key,JSON.stringify({...fleet,cargo}))
 fleet.cargo=cargo
 }
 if(trip.site){logHaul(trip.site,lot,trip.count,now);if(chart.open)records(showPins)}
 trip.kept=lot.count
 trip.landed=true
 const grade=trip.count<=2?'BAD':trip.count<=4?'SMALL':trip.count<=7?'GOOD':'GREAT'
 result.innerHTML='<strong style="font:bold 14px monospace;letter-spacing:1px;color:#ffca59">POT '+(trip.active+1)+' &middot; '+grade+' HAUL</strong><br>'+(trip.site?species[trip.site.id].name+' · ':'')+trip.count+' caught &middot; '+lot.count+' kept &middot; '+lot.lbs+' lb<br>Est. '+money(value({...lot,caught:now},now))+' at '+price(rate(now))+'/lb<br>Hold '+lbs+' / '+boatHold()+' lb'+(lot.released?'<br>Released '+lot.released+' &middot; Limited space':'')
 result.hidden=false
 clearTimeout(resultTimer)
 resultTimer=setTimeout(()=>result.hidden=true,5500)
}
const market=document.createElement('button')
market.className='active'
market.style.cssText='position:fixed;right:3vw;top:72px;z-index:2'
document.body.append(market)
function quantity(){return Object.values(fleet.cargo||{}).reduce((a,b)=>a+b.count,0)}
function showMarket(){
 storeButton.hidden=mode!==2||!!trip
 market.hidden=mode!==2||!!trip||!quantity()
 if(!market.hidden){
 const now=Date.now()
 market.textContent='Home Dock · Sell Crabs · '+money(Object.entries(fleet.cargo).reduce((sum,[slot,l])=>sum+value(l,now,slot),0))+' · '+price(rate(now))+'/lb'
 }
}
setInterval(()=>{if(!trip&&mode===2)showMarket()},1000)
market.onclick=()=>sellTo(buyers[0])
function sellTo(buyer){
 const offshore=buyer!==buyers[0],boatSlot=selected
 const eligible=()=>offshore?trip&&selected===boatSlot&&canTrade(trip)&&distanceTo(buyer)<=20:!trip&&mode===2
 if(!eligible()||dialog.open)return
 const lots=offshore?{[selected]:hold()}:fleet.cargo
 const weight=Object.values(lots||{}).reduce((sum,l)=>sum+l.lbs,0)
 if(!weight)return
 if(offshore){held.clear();trip.speed=0}
 const count=offshore?hold().count:quantity()
 const now=Date.now()
 let total=0
 dialog.innerHTML='<small>'+buyer.name.toUpperCase()+' / '+buyer.pct+'% MARKET</small><h2>Sell your catch</h2><p>Quote locked at '+price(rate(now,buyer))+'/lb before freshness adjustment</p><section></section><button></button> <button id="later">Keep catch</button>'
 for(const [slot,lot] of Object.entries(lots)){
 const row=document.createElement('p')
 total+=value(lot,now,slot,buyer)
 row.textContent='F/V '+fleet.ships[slot]+' · '+lot.count+' caught · '+lot.lbs+' lb · '+freshness(lot,now,slot)+'% fresh · '+money(value(lot,now,slot,buyer))
 dialog.querySelector('section').append(row)
 }
 dialog.querySelector('button').textContent='Sell for '+money(total)
 $('#later').onclick=()=>dialog.close()
 dialog.querySelector('button').onclick=()=>{
 if(!eligible()||(offshore?hold().count:quantity())!==count)return
 const cargo=offshore?{...fleet.cargo}:{}
 if(offshore)delete cargo[boatSlot]
 const time=Date.now(),discount=Math.min(30,pressure(time)+weight/20)
 const updated={...fleet,cash:fleet.cash+total,cargo,supply:{time,discount},playerCareer:recordPlayerSale(total,weight)}
 localStorage.setItem(key,JSON.stringify(updated))
 fleet=updated
 if(offshore)trip.buyer=0
 showMarket()
 $('aside').innerHTML='<small>CASH</small>'+money(fleet.cash)
 dialog.innerHTML='<small>SALE COMPLETE</small><h2>+'+money(total)+'</h2><p>'+count+(count===1?' crab sold':' crabs sold')+' · Cash balance '+money(fleet.cash)+'</p><p>Market down '+discount.toFixed(1)+'% from supply · Recovers 2 points/min</p><button>Done</button>'
 dialog.querySelector('button').onclick=()=>dialog.close()
 }
 dialog.showModal()
}
function view(i){
 mode=i
 showMarket()
 $("#slip").hidden=i!==0
 $("#notice").textContent=""
 if(i===0)showStats()
 const wide=innerWidth/innerHeight>1.18
 const harbor=wide?[-1.46,.89,Math.max(36,54/cam.aspect),0]:[-.27,1.07,Math.max(22,48*Math.min(1,cam.aspect/1.24)),0]
 ;[A,E,D,Y]=[[-.65,.27,innerWidth<=850?29:25,innerWidth<=850?0.3:2.7],[.95,.48,13,2.5],harbor][i]
 Z=i===2?-9.4:-9.4*selected
 buttons.forEach((b,j)=>b.classList.toggle('active',i===j))
 buttons[0].textContent='Slip 0'+(selected+1)
 $('#status').textContent=i===2?'FLEET  /  '+fleet.ships.filter(Boolean).length+' OF 3 SLIPS':'SLIP 0'+(selected+1)+'  /  MOORED'
 $('h1').textContent=i===2?'Port Alder':'F/V '+fleet.ships[selected]
 $('aside').innerHTML='<small>CASH</small>'+money(fleet.cash)
 plates.forEach(b=>b.hidden=i!==2)
}
buttons.forEach((b,i)=>b.onclick=()=>trip?startDocking():view(i))
fleet.vitals ||= {}
let noticeTimer
function showStats(){
 const stats=fleet.vitals[selected] ||= [50,60,85,100]
 const panel=$('#vitals')
 panel.innerHTML='<small>VITAL STATISTICS</small><h2></h2>'
 panel.querySelector('h2').textContent='F/V '+fleet.ships[selected]
 panel.insertAdjacentHTML('beforeend','<small>'+(boatType(selected)==='starter'?'COASTAL CRABBER · 9.8 M':'FULL-SIZE CRABBER · 14 M')+' · '+boatPots()+' POTS · '+boatHold()+' LB HOLD</small>')
 ;['Bait','Preparedness','Hull condition','Fuel'].forEach((label,i)=>{
 panel.insertAdjacentHTML('beforeend','<div class="stat">'+label+'<b>'+Math.floor(stats[i])+'%</b><div class="track"><i style="width:'+stats[i]+'%"></i></div></div>')
 })
 return stats
}

const tankPrice=100
function quoteFuel(stats){
 if(dialog.open||trip)return
 const slot=selected,level=stats[3]
 const cost=Math.ceil((100-level)*tankPrice*(boatType(slot)==='starter'?.65:1)/100)
 const balance=fleet.cash-cost
 clearTimeout(noticeTimer)
 $('#notice').textContent=''
 dialog.innerHTML='<small>PORT ALDER / FUEL DOCK</small><h2></h2><p></p><p id="fuelBalance"></p><button></button> <button>Cancel</button>'
 dialog.querySelector('h2').textContent='Refuel F/V '+fleet.ships[slot]
 dialog.querySelector('p').textContent=cost?'Tank '+Math.floor(level)+'% → 100% · Fill-up cost '+money(cost):'Tank already full · No charge'
 const message=dialog.querySelector('#fuelBalance')
 message.textContent=balance<0?'Insufficient cash · You need '+money(-balance)+' more.':'Cash '+money(fleet.cash)+' → '+money(balance)
 const [confirm,cancel]=dialog.querySelectorAll('button')
 cancel.onclick=()=>dialog.close()
 confirm.hidden=!cost
 if(!cost)cancel.textContent='Close'
 confirm.textContent='Confirm · '+money(cost)
 confirm.disabled=!cost||balance<0
 confirm.style.opacity=confirm.disabled?'.5':'1'
 confirm.onclick=()=>{
 if(!dialog.open||confirm.disabled||trip||slot!==selected||stats[3]!==level||fleet.cash-cost!==balance)return
 const filled=stats.slice()
 filled[3]=100
 const updated={...fleet,cash:balance,vitals:{...fleet.vitals,[slot]:filled}}
 try{localStorage.setItem(key,JSON.stringify(updated))}
 catch{message.textContent='Unable to save. No charge made.';return}
 fleet=updated
 dialog.close()
 $('aside').innerHTML='<small>CASH</small>'+money(fleet.cash)
 showStats()
 $('#notice').textContent='Tank filled · Paid '+money(cost)
 noticeTimer=setTimeout(()=>$('#notice').textContent='',2500)
 }
 dialog.showModal()
}
document.querySelectorAll('#actions button').forEach((button,i)=>button.onclick=()=>{
 const stats=showStats()
 if(i===0){chooseDeparture();return}
 if(i===4){quoteFuel(stats);return}
 const full=stats[i-1]===100
 stats[i-1]=100
 localStorage.setItem(key,JSON.stringify(fleet))
 showStats()
 $('#notice').textContent=full?'Already at 100%':['','Bait loaded','Boat prepared','Hull repaired'][i]
 clearTimeout(noticeTimer)
 noticeTimer=setTimeout(()=>$('#notice').textContent='',2100)
})
function openSlip(i){
 if(fleet.ships[i]){selected=i;view(0);return}
 openStore(i)
}
const pos=new T.Vector3()
function labels(){
 if(mode!==2)return
 cam.updateMatrixWorld()
 plates.forEach((b,i)=>{
 pos.set(cam.aspect>1.18?-6.7:6.6,.8,-9.4*i).project(cam)
 b.style.left=(pos.x+1)*50+'%';b.style.top=(1-pos.y)*50+'%'
 b.style.visibility=pos.z>1?'hidden':'visible'
 })
}
function resize(){
 r.setPixelRatio(Math.min(devicePixelRatio,1.6));r.setSize(innerWidth,innerHeight)
 r.getDrawingBufferSize(res);rt.setSize(Math.round(res.x*.6),Math.round(res.y*.6))
 cam.aspect=innerWidth/innerHeight;cam.fov=36/Math.min(1,cam.aspect/1.24);cam.fov=Math.min(88,cam.fov);cam.updateProjectionMatrix()
}
const storeButton=$('#storeButton'),store=$('#store'),stock=$('#stock'),receipt=$('#receipt')
const categories=['Boats and Additions','Bait and Equipment','Hired Help','Customization']
const catalog=[
 [
 ['starter','Sea Scout',2000,'Starter coastal crabber','Compact 9.8 m boat. Four pots and a 160 lb hold.','#347c82'],
 ['redtide','Red Tide',5000,'Full-size crabber','14 m boat with eight pots and a 320 lb hold.','#de302b'],
 ['standard','King Tide',5000,'Crabber','Standard eight-pot vessel. Same handling as Red Tide.','#de302b'],
 ['swift','Riptide',7500,'Fast crabber','Forward speed rises from 9 to 10 m/s.','#148ad6'],
 ['range','North Star',9500,'Long-range crabber','Cruise 20% farther on a standard tank.','#efa31d'],
 ['cold','Refrigerated hold',8500,'Cold storage','Keep all crabs aboard this boat at 100% freshness until sold.'],
 ['diesel','Diesel conversion',1800,'Engine','Travel 2 more meters per 1% fuel.'],
 ['turbo','Performance propeller',1500,'Propulsion','Add 1 m/s to forward speed.']
 ],[
 ['squid','Squid strips',450,'Bait supply','Boost Dungeness catches. Adds one at full stock unless salmon is installed.'],
 ['salmon','Salmon bellies',1100,'Bait supply','Boost Tanner catches. Adds two at full stock, replacing the base squid bonus.'],
 ['sonar','Precision sonar',3200,'Electronics','See exact radar grounds, plus stock levels and activity on the chart.'],
 ['line','Extended hook',700,'Fishing gear','Reach buoys from 2 meters farther away.'],
 ['vent','Quick-set pots',1400,'Crab pots','Cut 3 seconds from the soak for every pot.'],
 ['pot','Retention gates',1900,'Crab pots','Keep 1 extra crab per haul with new pot gates.']
 ],[
 ['captain','Relief captain',2500,'Wheelhouse','Efficient routing adds 1 meter per 1% fuel.'],
 ['green','Greenhorn',500,'Deck crew','Baits pots faster. Reduce soak time by 2 seconds.'],
 ['sort','Crab sorter',1600,'Sorting crew','Recover 1 extra keeper per haul.'],
 ['deck','Extra deckhand',850,'Deck crew','Extend buoy pickup range by 1 meter.'],
 ['dock','Dock crew',1250,'Shore crew','Refill bait and finish boat prep on every return.']
 ],[
 ['name','Rename boat',150,'Registration','Change the name shown on the slip and boat menus.'],
 ['red','Signal red',0,'Hull paint','Original finish.','#de302b'],
 ['blue','Pacific blue',350,'Hull paint','Deep blue gloss.','#148ad6'],
 ['gold','Sunburst',450,'Hull paint','Golden yellow finish.','#efa31d'],
 ['greenPaint','Sea glass',400,'Hull paint','Bright teal enamel.','#0ab49a'],
 ['violet','Twilight',500,'Hull paint','Violet gloss.','#9652db']
 ]]
function perk(id){return Number(!!fleet.outfit?.[selected]?.[id])}
const hullNames=new Map()
function updateName(i){
 const name=fleet.ships[i].toUpperCase()
 let label=hullNames.get(i)
 if(!label){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=256
  label=new T.CanvasTexture(canvas)
  label.anisotropy=4
  hullNames.set(i,label)
 }
 if(label.name!==name){
  const ctx=label.image.getContext('2d')
  ctx.clearRect(0,0,1024,256)
  ctx.font='900 180px Arial'
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.lineJoin='round';ctx.lineWidth=25;ctx.strokeStyle='#091827';ctx.fillStyle='#fff9e6'
  ctx.strokeText(name,512,140,976);ctx.fillText(name,512,140,976)
  label.name=name;label.needsUpdate=true
 }
 return label
}
function paintBoat(i){
 const lettering=updateName(i)
 const mesh=models[i].children[0],starter=boatType(i)==='starter',color=fleet.outfit?.[i]?.paint||(starter?'#347c82':'#de302b')
 if(!mesh.userData.paintSlot||mesh.userData.paintSlot!==i+1){
   mesh.material=mesh.material.clone()
   mesh.userData.paintSlot=i+1
   const tint=new T.Color()
   mesh.material.onBeforeCompile=shader=>{
    shader.uniforms.hullTint={value:tint};shader.uniforms.customPaint={value:mesh.material.userData.customPaint}
    shader.uniforms.lettering={value:lettering}
    shader.vertexShader='varying vec3 hullPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n hullPoint=position;')
    shader.fragmentShader='varying vec3 hullPoint; uniform sampler2D lettering;\n'+shader.fragmentShader
    shader.fragmentShader='uniform vec3 hullTint; uniform float customPaint;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
     float paintMask=${starter?'smoothstep(.025,.14,max(diffuseColor.g,diffuseColor.b)-diffuseColor.r)*customPaint':'smoothstep(.08,.36,diffuseColor.r-max(diffuseColor.g,diffuseColor.b))'};
     diffuseColor.rgb=mix(diffuseColor.rgb,hullTint*${starter?'max(diffuseColor.g,diffuseColor.b)*2.5':'diffuseColor.r'},paintMask);
     vec3 h=hullPoint;
     bool aft=h.x>6.45;
     float u=aft?-h.z/2.85:sign(h.z)*(h.x+4.38)/2.55;
     float v=aft?(h.y-${starter?'1.4':'1.56'})/.55:(h.y-${starter?'1.6':'1.25'}+.08*(h.x+4.38))/.61;
     if(abs(u)<.5 && abs(v)<.5 && (aft || abs(h.z)>.42)){
       vec4 letters=texture2D(lettering,vec2(u,v)+.5);
       diffuseColor.rgb=mix(diffuseColor.rgb,letters.rgb,letters.a);
     }`)
   }
   mesh.material.customProgramCacheKey=()=>starter?"starterHull":"largeHull";
   mesh.material.userData.customPaint=fleet.outfit?.[i]?.paint?1:0;
   mesh.material.userData.tint=tint
 }
 const custom=fleet.outfit?.[i]?.paint?1:0;
 if(mesh.material.userData.customPaint!==custom){mesh.material.userData.customPaint=custom;mesh.material.needsUpdate=true;}
 mesh.material.userData.tint.set(color)
}
let page=0,slot=0,deliverySlip=-1
storeButton.onclick=()=>openStore(fleet.ships.indexOf(null))
function openStore(i){
 if(trip||!boat.children.length)return
 page=0;slot=selected;deliverySlip=i
 renderStore();store.showModal()
}
function shopButton(parent,title,action,active=false){
 const b=document.createElement('button')
 b.textContent=title;b.onclick=action;b.classList.toggle('active',active);parent.append(b);return b
}
function boatArt(color){
 return `<svg viewBox="0 0 220 90" aria-hidden="true">
 <circle cx="113" cy="46" r="43" fill="#ffffff0b"/>
 <path stroke="#a9d8df" fill="none" stroke-width="2" d="M83 39V6m-12 9h27M80 23L54 39m35-19 39 35m-11 1V27h53v28m-6-27v15"/>
 <path fill="#f6efe1" d="M47 57l9-20h43l6 20z"/><path fill="#092438" d="M55 48l4-8h10v8zm17 0v-8h11v8zm14 0v-8h10l3 8z"/>
 <path fill="${color}" d="M49 34h54v5H49zM17 51l82 5 6 6h88l-7 16H42z"/>
 <path stroke="#081c2c" stroke-width="4" d="M21 56l81 8h89"/>
 <path stroke="#71bbcc" stroke-width="2" d="M14 79h190M59 84h81m4 0h26"/>
 </svg>`
}
function renderStore(message=''){
 store.querySelector('output').textContent=money(fleet.cash)
 const tabs=$('#categories'),targets=$('#targets')
 tabs.replaceChildren();targets.replaceChildren();stock.replaceChildren()
 categories.forEach((title,i)=>shopButton(tabs,title,()=>{page=i;renderStore()},i===page).setAttribute('aria-pressed',i===page))
 function picker(label,occupied,current,change){
  const el=document.createElement('select')
  el.setAttribute('aria-label',label)
  fleet.ships.forEach((name,i)=>{if(!!name===occupied)el.add(new Option('Slip 0'+(i+1)+(name?' · '+name:' · Empty'),i))})
  if(!el.length){targets.append('Harbor full');return}
  el.value=current;el.onchange=()=>{change(+el.value);renderStore()}
  targets.append(label,el)
 }
 picker('Outfit',true,slot,i=>slot=i)
 if(!page)picker('Deliver to',false,deliverySlip,i=>deliverySlip=i)
 const kit=fleet.outfit?.[slot]||{}
 receipt.textContent=message||['Sea Scout and Red Tide have distinct models. Other larger vessels share Red Tide’s hull. Additions apply to the outfitted boat.','Permanent supplies and gear · Maximum 9 crabs per pot.','One-time hires for this boat. Crew bonuses apply automatically.','Owned colors can be reapplied for free.'][page]
 catalog[page].forEach(item=>{
  const [id,title,cost,kind,desc,color]=item
  const vessel=page===0&&!!color,paint=page===3&&!!color
  const owned=paint?kit[color]||!cost:kit[id]
  const price=owned?0:cost
  const disabled=vessel?deliverySlip<0?'No empty slip':'':paint?(kit.paint||'#de302b')===color?'Applied':'':owned?'Installed':''
  const card=document.createElement('article')
  card.innerHTML=(vessel?boatArt(color):paint?'<i style="background:'+color+'"></i>':'')+'<small>'+kind.toUpperCase()+'</small><h3>'+title+'</h3><p>'+desc+'</p>'
  const label=disabled&&page===2?'Hired':disabled||(!price?'Apply':(page===2?'Hire':'Buy')+' · '+money(price))
  const btn=shopButton(card,label,()=>{
   receipt.replaceChildren()
   const info=document.createElement('span')
   info.textContent=title+' → '+(vessel?'Slip 0'+(deliverySlip+1):fleet.ships[slot])+' · '+money(price)+' · Balance '+money(fleet.cash-price)
   receipt.append(info)
   let input
   if(id==='name'){
    input=document.createElement('input');input.maxLength=18;input.placeholder='New boat name';input.setAttribute('aria-label',input.placeholder);receipt.append(input);input.focus()
   }
   shopButton(receipt,'Confirm',()=>{
    if(trip||!store.open||price>fleet.cash||vessel&&(deliverySlip<0||fleet.ships[deliverySlip]))return
    const next=JSON.parse(JSON.stringify(fleet))
    next.outfit ||= {}
    const dest=vessel?deliverySlip:slot
    const gear=next.outfit[dest] ||= {}
    if(id==='name'){
     const name=input.value.trim().replace(/\s+/g,' ')
     if(!name||next.ships.some(n=>n?.toLowerCase()===name.toLowerCase())){info.textContent='Enter a unique boat name.';return}
     next.ships[slot]=name
    }else if(vessel){
     let name=title,n=2
     while(next.ships.some(s=>s?.toLowerCase()===name.toLowerCase()))name=title+' '+n++
     next.ships[dest]=name;next.types ||= {};next.types[dest]=id==='starter'?'starter':'large';gear[id]=true
    }else if(!paint){
     gear[id]=true
     // Salmon replaces the base bonus but previously purchased squid remains available for Dungeness.
    }
    if(color&&id!=='starter'){gear.paint=color;gear[color]=true}
    next.cash-=price
    try{localStorage.setItem(key,JSON.stringify(next))}catch{receipt.textContent='Save failed. No charge made.';return}
    fleet=next;slot=dest;deliverySlip=fleet.ships.indexOf(null)
    populate();view(2);renderStore('Slip 0'+(dest+1)+' · '+fleet.ships[dest]+' · '+title+' confirmed')
   },true)
   shopButton(receipt,'Cancel',()=>renderStore())
   receipt.scrollIntoView({block:'nearest'})
  })
  btn.disabled=!!disabled||price>fleet.cash
  if(!disabled&&price>fleet.cash)btn.textContent='Need '+money(price-fleet.cash)+' more'
  stock.append(card)
 })
 stock.scrollTop=0
}

resize();view(2);angle=A;elev=E;dist=D;target=Y;onresize=()=>{resize();if(!trip)view(mode)}
const pts=new Map(),gap=()=>[...pts.values()][0].distanceTo([...pts.values()][1]),zoom=k=>D=T.MathUtils.clamp(D*k,10,58)
c.onpointerdown=e=>{if(trip){trip.manual=true;trip.inspected=true};c.setPointerCapture(e.pointerId);pts.set(e.pointerId,new T.Vector2(e.clientX,e.clientY))}
c.onpointermove=e=>{
 let p=pts.get(e.pointerId);if(!p)return
 let old=pts.size===2?gap():0
 if(!old){A-=(e.clientX-p.x)*.007;E=T.MathUtils.clamp(E+(e.clientY-p.y)*.005,.04,1.46)}
 p.set(e.clientX,e.clientY)
 if(old)zoom(old/Math.max(1,gap()))
}
c.onlostpointercapture=e=>pts.delete(e.pointerId)
c.onwheel=e=>zoom(Math.exp(e.deltaY*.001))
const clip=[new T.Plane(new T.Vector3(0,-1,0),0)]
// Wrap a world-space field around the camera so drops stay anchored through turns.
const weather=sea.material.uniforms.weather
const particles=new T.BufferGeometry(),seeds=new Float32Array(12000*3)
for(let i=0;i<seeds.length;i++)seeds[i]=Math.random()
particles.setAttribute('position',new T.BufferAttribute(seeds,3))
const precipitation=new T.Points(particles,new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{weather,t:time},
 vertexShader:`
 uniform float weather,t;
 varying float opacity;
 void main(){
  bool rain=weather<1.5;
  float seed=position.x*57.;
  vec3 pt=position*36.;
  pt.y-=t*(rain?15.+position.z*5.:1.2+position.z);
  pt.x+=rain?t*2.6:t*.65+sin(t+seed)*.48;
  pt.z+=rain?t*.7:cos(.8*t+seed)*.55;
  pt=mod(pt-cameraPosition+18.,36.)-18.;
  float d=length(pt);
  vec4 eye=viewMatrix*vec4(pt+cameraPosition,1.);
  opacity=smoothstep(.6,2.8,d)*(1.-smoothstep(12.,18.,d))*smoothstep(0.,.35,pt.y+cameraPosition.y);
  gl_Position=projectionMatrix*eye;
  gl_PointSize=rain?clamp(142./max(d,1.),6.,32.):clamp((20.+position.y*26.)/max(d,1.),1.6,10.);
 }`,
 fragmentShader:`
 varying float opacity;
 uniform float weather;
 void main(){
  vec2 uv=gl_PointCoord-.5;
  bool rain=weather<1.5;
  if(rain)uv.x=(uv.x-.14*uv.y)*min(13.,.85/fwidth(uv.x));
  float a=1.-smoothstep(rain?.04:.21,.5,length(uv));
  gl_FragColor=vec4(rain?vec3(.78,.9,1.):vec3(.98,1.,1.),opacity*a*(rain?.54:.96));
 }`,
 extensions:{derivatives:true}
}))
precipitation.frustumCulled=false
s.add(precipitation)
const cheats=$('#cheats'),light=s.children.find(o=>o.isHemisphereLight)
const forecasts=[...cheats.querySelectorAll('#weather button')]
function showHeight(){$('#waveReadout').textContent=Number(waveSlider.value).toFixed(1)+' m'}
waveSlider.oninput=showHeight

const conditions=[
 // waves, precipitation, sky, fog, density, sun, ambient, haul multiplier, drift, advisory
 [.3,0,0xbde4f4,0xc3dfed,.009,1.35,1.12,1,0,'Normal operations'],
 [1.3,1,0x607989,0x758d9e,.019,.42,.83,1,0,'Low visibility'],
 [1,2,0xcfdeeb,0xd3e2ed,.024,.78,1.25,1.25,0,'Low visibility / slower deck work'],
 [.4,0,0xc0d0d6,0xc0d0d6,.061,.4,1,1,0,'Navigate by radar'],
 [1.5,0,0x91b7cf,0xa7c4d5,.015,1,.96,1,1.55,'Crosswind / drift'],
 [2,0,0x879fb5,0xa6bfd0,.017,.75,.91,1.35,0,'Haul time +35%'],
 [2,1,0x374e62,0x506579,.032,.28,.68,1.5,1,'Haul +50% / gear and pot risk'],
 [.7,0,0xb4cfe5,0xc5dbed,.016,.85,1.1,1,0,'Deck icing']
]
const office=$('#office'), marine=$('#marine'), watch=$('#watch')
office.onclick=()=>{held.clear();marine.showModal()}
const cells=[
 {x:-168,r:31,speed:1.18,pass:93},
 {x:-57,r:24,speed:-1.45,pass:160},
 {x:-268,r:39,speed:.95,pass:55}
]
let simulated=0,manualWeather=false,nextFlash=0,flash=0,lastReport=-1
const thunder=$('#thunder')
const nightSky=new T.Color(0x091933),nightFog=new T.Color(0x132941)
const flood=new T.PointLight(0xffe1a2,0,8)
w.add(flood)
function lamp(color,x,y,z){
 const bulb=new T.Mesh(new T.SphereGeometry(.088,10,8),new T.MeshBasicMaterial({color}))
 bulb.position.set(x,y,z)
 station.add(bulb)
 const glow=new T.Mesh(bulb.geometry,new T.MeshBasicMaterial({color,transparent:true,opacity:.19,depthWrite:false}))
 glow.scale.setScalar(2.4);bulb.add(glow)
 bulb.name='RunningLight'
}
function installLights(){
 lamp(0xff1717,-2.12,3.63,1.55)
 lamp(0x17ff8d,-1.88,3.55,-1.55)
 lamp(0xfff2ce,6.83,1.73,.09)
 lamp(0xffde99,-.53,2.84,.05)
}
// A repeating north/south transit. Forecast, warnings and actual weather share one clock.
function stormAt(cell,t){
 const period=320/Math.abs(cell.speed)
 const offset=t-cell.pass
 return -9.4+(offset-period*Math.round(offset/period))*cell.speed
}
function nextStorm(x,z){
 let eta=Infinity
 for(const cell of cells){
 const dx=x-cell.x
 if(Math.abs(dx)>cell.r)continue
 const half=Math.sqrt(cell.r**2-dx**2)/Math.abs(cell.speed)
 const period=320/Math.abs(cell.speed)
 const center=cell.pass+(z+9.4)/cell.speed-simulated
 const arrival=center+Math.ceil((-half-center)/period)*period-half
 eta=Math.min(eta,Math.max(0,arrival))
 }
 return eta
}
function plotStorms(g){
 if(manualWeather)return
 g.save()
 for(const cell of cells){
 const z=stormAt(cell,simulated),r=cell.r
 g.translate(cell.x,z)
 const gradient=g.createRadialGradient(0,0,0,0,0,r)
 gradient.addColorStop(0,'#fa3544bb');gradient.addColorStop(1,'#ff593a33')
 g.fillStyle=gradient;g.strokeStyle='#ff8065';g.lineWidth=1
 g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();g.stroke()
 g.fillStyle='#fff';g.font='bold 11px Arial';g.textAlign='center'
 g.fillText(cell.speed>0?'⚡ ↓':'⚡ ↑',0,4)
 g.translate(-cell.x,-z)
 }
 g.restore()
}
function shipTime(t){
 const minutes=(420+Math.floor(t*4))%1440
 return [Math.floor(minutes/60),minutes%60].map(n=>String(n).padStart(2,'0')).join(':')
}
function outlook(x,z){
 if(manualWeather)return forecasts[seaMode].textContent+' · Manual'
 const eta=nextStorm(x,z)
 if(eta===0)return 'Severe storm now'
 if(!Number.isFinite(eta))return 'Clear'
 return (cells.some(b=>Math.hypot(x-b.x,z-stormAt(b,simulated))<b.r+13)?'Rain':'Clear')+' · Storm in '+Math.ceil(eta)+'s'
}
function updateMarine(dt,m){
 simulated+=Math.min(.25,dt)
 const {x,z}=m.position
 const eta=nextStorm(x,z)
 if(!manualWeather){
 const mode=eta===0?6:cells.some(b=>Math.hypot(x-b.x,z-stormAt(b,simulated))<b.r+13)?1:0
 if(mode!==seaMode)forecast(mode)
 }
 office.hidden=storeButton.hidden||!!trip
 const hour=(7+simulated/15)%24
 const day=smooth(hour,5,7)*(1-smooth(hour,17,19))
 const dusk=4*day*(1-day)
 if(seaMode===6&&simulated>=nextFlash){
 flash=matchMedia('(prefers-reduced-motion: reduce)').matches?.09:.58
 nextFlash=simulated+7+Math.random()*9
 setTimeout(()=>{thunder.volume=.52;thunder.play().catch(()=>{})},650+Math.random()*1150)
 }
 flash*=Math.exp(-dt*7)
 const [, ,sky,fog,,direct,ambient]=conditions[seaMode]
 s.background.set(sky).lerp(nightSky,1-day).lerp(new T.Color(0xffab82),dusk*.45).addScalar(flash)
 s.fog.color.set(fog).lerp(nightFog,1-day).addScalar(flash)
 sun.intensity=direct*(.12+.88*day)+flash*3
 light.intensity=ambient*(.34+.66*day)+flash
 sea.material.uniforms.daylight.value=.12+.88*day+flash
 const lit=day<.8||[1,2,3,6].includes(seaMode)
 for(const model of models){
 const deck=model?.getObjectByName('SortingStation')
 if(deck)for(const obj of deck.children)if(obj.name==='RunningLight')obj.visible=lit
 }
 flood.intensity=lit?2.6:0
 flood.position.set(.45,3.5,0).applyQuaternion(m.quaternion).add(m.position)
 if(simulated-lastReport<.25)return
 lastReport=simulated
 watch.textContent=shipTime(simulated)+'  ·  '+forecasts[seaMode].textContent+
 (!manualWeather&&eta>0&&eta<=45?'  ⚠ Storm in '+Math.ceil(eta)+'s':seaMode===6?'  ⚠ Gear at risk':'')
 watch.classList.toggle('danger',seaMode===6||!manualWeather&&eta<=45)
 if(marine.open){
 $('#bulletin').innerHTML=[['Home dock',0],['Harbor passage',-57],['Fishing grounds',-168],['Western grounds',-268]].map(([name,pos])=>'<p><b>'+name+'</b><span>'+outlook(pos,-9.4)+'</span></p>').join('')
 }
}

let seaMode=0
const advisory=document.createElement('div')
advisory.style.cssText='color:#ffcf79;font:bold 11px monospace;line-height:1.4;margin-top:7px;border-top:1px solid #ffffff44;padding-top:5px'
function haulTime(a,t){return (t-a.pull)/a.haulScale}
function updateConditions(t,dt){
 const a=trip
 if(!a)return

 const busy=a.pull!=null||(!a.retrieving&&a.drop!=null&&(t-a.drop)/a.setScale<setDuration)
 const ice=a.icing||0
 a.clearing=!!(a.ready&&!busy&&!a.docking&&ice>0&&(ice>=.35||a.clearing||seaMode!==7))
 a.icing=T.MathUtils.clamp(ice+Math.min(dt,.25)*((seaMode===7?.016:0)-(a.clearing?(perk('deck')?.13:.085):0)),0,1)
 const frost=models[selected].getObjectByName('DeckFrost')
 if(frost){
 frost.visible=a.icing>0
 frost.scale.y=.1+a.icing
 frost.children.forEach((patch,i)=>patch.scale.x=Math.min(1,Math.max(0,a.icing*2-i/12)))
 }
 const warning=t<a.warningUntil?a.warning:a.clearing?'Crew clearing ice':conditions[seaMode][9]
 const text=forecasts[seaMode].textContent.toUpperCase()+' / '+warning+(a.icing?' / Ice '+Math.ceil(100*a.icing)+'%':'')
 if(advisory.textContent!==text)advisory.textContent=text
}
function forecast(i){
 seaMode=i
 const [waves,particles,sky,fog,density,direct,ambient]=conditions[i]
 waveSlider.value=waves
 showHeight()
 weather.value=particles
 sea.material.uniforms.haze.value=Number(i===3)
 s.background.set(sky)
 s.fog.color.set(fog)
 s.fog.density=density
 sun.intensity=direct
 sun.color.set(i===0?0xffe1ad:0xd4e6ff)
 light.intensity=ambient
 forecasts.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
}
let taps=0,resetTaps
$('#brand').onclick=()=>{
 clearTimeout(resetTaps)
 resetTaps=setTimeout(()=>taps=0,1500)
 if(++taps!==5)return
 taps=0;held.clear()
 cheats.querySelector('output').textContent=money(fleet.cash)
 cheats.showModal()
}
forecasts.forEach((b,i)=>b.onclick=()=>{manualWeather=true;forecast(i);cheats.close()})
$('#autoSea').onclick=()=>{manualWeather=false;forecast(0);cheats.close()}
$('#done').onclick=()=>cheats.close()
cheats.querySelectorAll('#funds button').forEach((b,i)=>b.onclick=()=>{
 const next={...fleet,cash:fleet.cash+[1000,10000][i]}
 try{localStorage.setItem(key,JSON.stringify(next))}
 catch{cheats.querySelector('output').textContent='Save failed';return}
 fleet=next
 cheats.querySelector('output').textContent=money(fleet.cash)
 $('aside').innerHTML='<small>CASH</small>'+money(fleet.cash)
})
// Sample the incoming wave along the bow's trajectory, independently of frame rate.
function bowHit(m,t,speed){
 if(speed<1.5||swell.value<.55)return 0
 const yaw=m.rotation.y,c=Math.cos(yaw),d=Math.sin(yaw)
 const bow=6.65*(m.userData.size||1),x=m.position.x-bow*c,z=m.position.z+bow*d
 const y=surface(x,z,t)
 const rise=(y-surface(x+.14*speed*c,z-.14*speed*d,t-.14))/.14
 return smooth(y,.13,.36)*smooth(rise,.14,.85)*smooth(speed,1.5,8)
}

// Reuse one particle cloud. Droplets carry forward momentum and fall under gravity.
const mistGeo=new T.BufferGeometry(),spraySeeds=new Float32Array(1000*3)
for(let i=0;i<spraySeeds.length;i++)spraySeeds[i]=Math.random()
mistGeo.setAttribute('position',new T.BufferAttribute(spraySeeds,3))
const mistParams={age:{value:0},power:{value:0},speed:{value:0},pixels:{value:1}}
const mist=new T.Points(mistGeo,new T.ShaderMaterial({
 uniforms:mistParams,transparent:true,depthWrite:false,
 vertexShader:`uniform float age,power,speed,pixels;
 varying float alpha;
 void main(){
  float delay=position.z*.24;
  float a=max(0.,age-delay);
  float side=sign(position.x-.5);
  float spread=abs(position.x-.5)*2.;
  // A high fan of droplets above a broader sheet of foam on each side.
  float lift=(3.5+power*7.2)*(.52+.52*position.y);
  float lateral=(2.1+5.3*spread)*(.6+.4*power);
  float forward=speed*(delay+a*(.48+.42*spread+.23*position.y));
  vec3 pos=vec3(forward,lift*a-4.905*a*a,side*(.32+spread*.45+lateral*a));
  vec4 eye=modelViewMatrix*vec4(pos,1.);
  gl_Position=projectionMatrix*eye;
  gl_PointSize=clamp(pixels*(.07+.29*(1.-position.y)+.16*a)*(.68+.54*power)/max(.1,-eye.z),1.,48.);
  alpha=smoothstep(0.,.065,a)*(1.-smoothstep(.52,1.36,a))*(.32+.57*power);
 }`,
 fragmentShader:`varying float alpha;
 void main(){
  float fade=1.-smoothstep(.08,.5,length(gl_PointCoord-.5));
  gl_FragColor=vec4(.89,.97,1.,alpha*fade);
 }`
}))
mist.frustumCulled=false
mist.visible=false
s.add(mist)
let lastSpray=-Infinity
function updateSpray(m,t){
 if(!trip){lastSpray=-Infinity;mist.visible=false;return}
 const speed=wake.w*10,hit=bowHit(m,t,speed)
 if(hit>.12&&t-lastSpray>1.6){
  lastSpray=t
  mist.rotation.y=m.rotation.y
  mist.position.copy(m.position).addScaledVector(new T.Vector3(-Math.cos(m.rotation.y),0,Math.sin(m.rotation.y)),6.65*(m.userData.size||1))
  mist.position.y=surface(mist.position.x,mist.position.z,t)
  // Estimate the incoming crest so the first spray frame reflects the full impact.
  const ahead=surface(mist.position.x-speed*.1*Math.cos(m.rotation.y),mist.position.z+speed*.1*Math.sin(m.rotation.y),t+.1)
  mistParams.power.value=Math.max(Math.sqrt(hit),smooth(ahead,.14,.52)*smooth(speed,2,9))
  mistParams.speed.value=speed
 }
 mistParams.age.value=t-lastSpray
 mistParams.pixels.value=c.height*1.54
 mist.visible=t-lastSpray<1.6
}
forecast(0)
r.setAnimationLoop(ms=>{
 let t=time.value=ms*.001
 angle+=(A-angle)*.11;elev+=(E-elev)*.11;dist+=(D-dist)*.11;target+=(Y-target)*.11
 cam.position.setFromSphericalCoords(dist,Math.PI/2-elev,angle);cam.position.y+=target;z+=(Z-z)*.11;cam.position.z+=z;cam.lookAt(0,target,z);labels()
 const dt=Math.max(0,t-(swell.last??t))
 swell.last=t
 updateMarine(dt,models[selected]||boat)
 updateRivals(dt,t)
 swell.value+=(Number(waveSlider.value)-swell.value)*(1-Math.exp(-3*dt))
 models.forEach((m,i)=>{if(!trip||selected!==i)ride(m,t,.008*Math.sin(.65*t+i),0)})
 models.forEach((b,i)=>{if(b.children[1])b.children[1].visible=!trip||i!==selected})
 if(trip){updateConditions(t,dt);sail(t)}
 else gear.visible=false
 const anchor=models[selected]||boat
 sea.position.set(Math.round(anchor.position.x),0,Math.round(anchor.position.z))
 scan(t)
 mist.visible=false;precipitation.visible=false;sea.visible=false;w.scale.y=-1;r.clippingPlanes=clip;r.shadowMap.autoUpdate=false
 r.setRenderTarget(rt);r.render(s,cam)
 sea.visible=true;w.scale.y=1;r.clippingPlanes=[];r.shadowMap.autoUpdate=true
 updateSpray(anchor,t)
 precipitation.visible=weather.value!==0;r.setRenderTarget(null);r.render(s,cam)
})





 const drop=document.createElement('button')
drop.textContent='Drop Crab Pot'
drop.className='active'
drop.hidden=true
$('nav').prepend(drop)
const gear=new T.Group(),pot=new T.Group(),float=new T.Group()
w.add(gear);gear.add(pot,float);gear.visible=false
function piece(parent,shape,color,x,y,z){
 const obj=new T.Mesh(shape,new T.MeshStandardMaterial({color}))
 obj.position.set(x,y,z);parent.add(obj);return obj
}
const wire=[]
function bar(x,y,z,a,b,d){wire.push(x,y,z,a,b,d)}
for(let i=0;i<=14;i++){
 const p=i/7-1
 for(const k of [-1,1]){
 bar(k,0,p,k,1,p);bar(p,0,k,p,1,k)
 bar(p,.5+k*.5,-1,p,.5+k*.5,1)
 bar(-1,.5+k*.5,p,1,.5+k*.5,p)
 }
}
for(let i=0;i<=7;i++)for(const k of [-1,1]){
 bar(-1,i/7,k,1,i/7,k);bar(k,i/7,-1,k,i/7,1)
}
const net=new T.BufferGeometry()
net.setAttribute('position',new T.Float32BufferAttribute(wire,3))
const meshNet=new T.LineSegments(net,new T.LineBasicMaterial({color:0x142327}))
pot.add(meshNet)
for(const k of [-1,1]){
 for(const h of [0,1]){
 piece(pot,cube,0xd65b12,0,h,k).scale.set(2.08,.085,.085)
 piece(pot,cube,0xd65b12,k,h,0).scale.set(.085,.085,2.08)
 }
 for(const j of [-1,1])piece(pot,cube,black,j,.5,k).scale.set(.09,1,.09)
}
const baitBox=piece(pot,cube,0xffbf42,0,.34,0)
baitBox.scale.set(.6,.5,.5)
piece(float,new T.SphereGeometry(.44,24,18),0xff4900,0,0,0).scale.y=1.3
piece(float,post,white,0,.19,0).scale.set(.87,.16,.87)
piece(float,post,black,0,.97,0).scale.set(.055,1.1,.055)
piece(float,cube,0xff6900,0,1.33,.32).scale.set(.04,.36,.68)
const splash=new T.Mesh(new T.RingGeometry(.89,1,48),new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}))
splash.rotation.x=-Math.PI/2;gear.add(splash)
// Swivel mounted on the existing port pedestal. Coordinates in boat space.
pot.scale.setScalar(3/8)
float.scale.setScalar(.5)
const crane=new T.Group(),boom=new T.Group()
gear.add(crane);crane.add(boom)
boom.position.set(.96,3.07,1.74)
piece(crane,post,0x38444b,.96,2.66,1.74).scale.set(.41,.85,.41)
const steel=0x38444b,orange=0xeb6717
piece(boom,post,steel,0,.31,0).scale.set(.4,.83,.4)
piece(boom,post,orange,0,.67,0).scale.set(.45,.16,.45)
piece(boom,cube,steel,1.19,1.06,0).scale.set(3,.22,.22)
piece(boom,cube,0x8d989e,1.12,1.18,0).scale.set(2.8,.05,.17)
piece(boom,cube,steel,0,.91,0).scale.set(.32,.54,.29)
piece(boom,cube,orange,.64,.72,0).scale.set(1.5,.12,.14)
boom.children.at(-1).rotation.z=.45
piece(boom,post,black,2.6,1.03,0).scale.set(.32,.26,.32)
boom.children.at(-1).rotation.x=Math.PI/2
const cord=piece(boom,post,black,2.6,0,0)
const hook=piece(boom,post,orange,2.6,0,0)
hook.scale.set(.09,.13,.09)
boom.rotation.y=.52
cord.scale.set(.024,.42,.024);cord.position.y=.82;hook.position.y=.61
const parkedCrane=crane.clone()
parkedCrane.name="ParkedCrane"
const setDuration=6,waterX=1.45,waterZ=4.29
function handleGear(t,m,phase){
 const tilt=new T.Euler(m.rotation.x,0,m.rotation.z)
 const pulling=trip.pull!=null,h=pulling?haulTime(trip,t):0
 const deploying=!trip.retrieving&&trip.drop!=null&&phase<setDuration

 const working=pulling&&h<haulDuration||deploying
 const index=boatPots()-trip.pots.filter(p=>!p.done||p.lost).length
 const slot=berth(Math.max(0,index))
 const rack=m.getObjectByName('DeckPots')
 rack.children.forEach((obj,i)=>obj.visible=i<index||i===index&&pulling&&h>=haulDuration)
 // Pause the normal return swing to unload over the table.
 const u=pulling?Math.max(0,6-h+T.MathUtils.clamp(h-2.2,0,5)):deploying?phase:0
 const swing=smooth(u,1.75,3.8)
 const reset=smooth(u,4.7,6)
 const reach=Math.hypot(slot.x-.96,1.74-slot.z)
 const home=Math.atan2(1.74-slot.z,slot.x-.96)
 let yaw=T.MathUtils.lerp(T.MathUtils.lerp(.52,home,smooth(u,0,.48)),-1.38,swing)
 let length=T.MathUtils.lerp(T.MathUtils.lerp(2.6,reach,smooth(u,0,.48)),2.6,swing)
 const unload=pulling?smooth(h,2.2,3.48)*(1-smooth(h,5.08,6.55)):0
 yaw=T.MathUtils.lerp(yaw,Math.atan2(1.19,.68),unload)
 length=T.MathUtils.lerp(length,Math.hypot(.68,1.19),unload)
 sortDeck(m,h,tilt)
 crane.position.y=m.position.y;crane.rotation.copy(tilt)
 boom.rotation.y=T.MathUtils.lerp(yaw,.52,reset)
 boom.scale.x=length/2.6
 const height=T.MathUtils.lerp(slot.y,2.98,smooth(u,.87,1.75))-.4*unload
 const fall=Math.max(0,u-4)
 const bottom=height-4.9*fall*fall
 const tip=pulling&&u>4?T.MathUtils.lerp(Math.max(.12,bottom+.44),3.68,reset):T.MathUtils.lerp(3.68,height+.44,smooth(u,.4,.87))+.26*smooth(u,4,4.6)
 cord.position.y=(4.1+tip)/2-3.07;cord.scale.set(.024,4.1-tip,.024)
 hook.position.y=tip-3.07
 pot.position.set(.96+length*Math.cos(yaw),bottom,1.74-length*Math.sin(yaw)).applyEuler(tilt)
 pot.position.y+=m.position.y
 pot.rotation.copy(tilt);pot.visible=working&&bottom>-.2
 baitBox.visible=!pulling
 meshNet.material.opacity=pulling?.36:.86
 pot.rotateZ(1.85*smooth(h,3.3,3.95)*(1-smooth(h,4.55,5.05)))
 catchMesh.visible=pulling&&h<3.6
 const toss=pulling?1-smooth(h,.68,1.95):smooth(u,4.05,5.32)
 float.visible=working||!trip.pots.length
 float.position.set(4.48,1.39,.32).applyEuler(tilt)
 float.position.y+=m.position.y
 const size=boatSize(),point=targetPoint(trip),level=(surface(point.x,point.z,t)-gear.position.y)/size
 float.position.lerp(new T.Vector3(waterX,.065/size+level,waterZ),toss)
 if(pulling&&h<.68){
 const p=trip.pots[trip.active]
 const start=new T.Vector3(p.x-trip.x,.065+surface(p.x,p.z,t)-gear.position.y,p.z-trip.z).divideScalar(size)
 start.applyAxisAngle(new T.Vector3(0,1,0),-trip.yaw)
 float.position.lerp(start,1-smooth(h,0,.68))
 }
 float.position.y+=2.1*Math.sin(Math.PI*toss)
 float.rotation.z=.09*Math.sin(2*t)
 const age=pulling?h-1.28:deploying?u-4.72:-1
 splash.visible=age>=0&&age<1.3
 splash.position.set(waterX,.035+level,waterZ)
 splash.scale.setScalar(.22+Math.max(0,age)*1.15)
 splash.material.opacity=.78*(1-smooth(age,0,1.3))
}
function fishing(t,elapsed,m){
 gear.visible=true
 const size=boatSize();gear.scale.setScalar(size);gear.position.copy(m.position);gear.position.y=m.position.y*(1-size)
 trip.ready=elapsed>=26
 if(!trip.pots.length)drop.hidden=!trip.ready||boatHold()-hold().lbs<5
 gear.rotation.y=m.rotation.y
 handleGear(t,m,(t-trip.drop)/trip.setScale)
 if(trip.pots.length)field(t,m)
}
const landedAt=5.32
function readyAt(){return landedAt+15-2*perk("green")-3*perk("vent")}
const pull=document.createElement('button')
pull.className='active'
pull.textContent='Pull Crab Pot'
pull.hidden=true
$('nav').prepend(pull)
const parts=[]
function shell(x,y,z,a,b,d,angle,color){
 dummy.position.set(x,y,z);dummy.scale.set(a,b,d);dummy.rotation.set(0,angle,0)
 dummy.updateMatrix()
 parts.push([dummy.matrix.clone(),new T.Color(color).convertSRGBToLinear()])
}
shell(0,.115,0,.17,.093,.14,0,0xec461b)
for(const side of [-1,1]){
 for(let j=-1;j<=1;j++)shell(side*.186,.082,j*.089,.127,.024,.025,-side*j*.43,0xff7129)
 shell(side*.16,.14,.16,.064,.055,.09,side*.52,0xff7825)
 shell(side*.065,.18,.092,.019,.019,.019,0,black)
}
const piecesPerCrab=parts.length
const catchMesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({emissive:0x220700}),9*piecesPerCrab)

const capacity=8
function berth(i){
 return new T.Vector3(3.18,1.067+.417*Math.floor(i/2),i%2?.46:-.46)
}
const rack=new T.Group()
rack.name='DeckPots'
for(let i=0;i<capacity;i++){
 const cage=pot.clone()
 cage.position.copy(berth(i))
 rack.add(cage)
}
pot.add(catchMesh)
meshNet.material=new T.LineBasicMaterial({color:0x102326,transparent:true,opacity:.42,depthWrite:false})
for(let i=0;i<9;i++){
 const cell=[4,2,0,7,3,5,1,6,8][i]
 dummy.position.set((cell%3-1)*.62,.035+i%3*.015,(Math.floor(cell/3)-1)*.62)
 dummy.scale.setScalar(1.1)
 dummy.rotation.set(0,i*1.37,0);dummy.updateMatrix()
 parts.forEach(([matrix,color],j)=>{
 const idx=i*piecesPerCrab+j
 catchMesh.setMatrixAt(idx,dummy.matrix.clone().multiply(matrix))
 catchMesh.setColorAt(idx,color)
 })
}

const station=new T.Group()
station.name='SortingStation'
installLights()
const frostDeck=new T.Group()
frostDeck.name='DeckFrost'
frostDeck.visible=false
station.add(frostDeck)
const iceSheet=new T.MeshStandardMaterial({color:0xc7ebff,roughness:.25})
for(let i=0;i<12;i++){
 const patch=new T.Mesh(new T.CylinderGeometry(.32,.36,.07,7),iceSheet)
 patch.position.set(1.15+Math.floor(i/2)*.56,1.06,(i%2?1:-1)*(1.13+.07*Math.sin(i)))
 patch.rotation.y=i*1.7
 frostDeck.add(patch)
}
const V=(x,y,z)=>new T.Vector3(x,y,z)
const alloy=0x728890,navy=0x10293b,oilskin=0xff730a
function block(parent,color,x,y,z,a,b,c,shape=cube){
 const o=piece(parent,shape,color,x,y,z)
 o.scale.set(a,b,c)
 return o
}
for(const i of [-1,1]){
 for(const j of [-1,1])block(station,steel,1.64+i*.36,1.42,.55+j*.36,.06,.78,.06)
 block(station,alloy,1.64+i*.47,1.86,.55,.04,.14,.98)
 block(station,alloy,1.64,1.86,.55+i*.47,.94,.14,.04)
 block(station,steel,1.64+i*.45,1.16,-.69,.08,.25,.99)
 block(station,steel,1.64,1.16,-.69+i*.45,.9,.25,.08)
}
block(station,alloy,1.64,1.78,.55,.98,.07,.98)
block(station,0x061116,1.64,1.08,-.69,.86,.03,.86)
const lid=new T.Group()
lid.name='HoldLid'
lid.position.set(1.64,1.3,-1.16)
station.add(lid)
block(lid,alloy,0,0,.47,.96,.06,.94)
block(lid,steel,0,.06,.76,.32,.06,.06)
for(let i=-2;i<=2;i++)block(lid,0xffbf32,i*.17,.035,.16,.09,.01,.22).rotation.y=.42

// The worker and loose crabs share the crane's boat-relative coordinates.
const crew=new T.Group(),torso=new T.Group(),ball=new T.SphereGeometry(.5,12,9)
gear.add(crew)
crew.add(torso)
torso.position.set(.81,1.81,.12)
for(const side of [-1,1]){
 block(crew,navy,.86,1.16,.12+side*.16,.34,.21,.19)
 block(crew,oilskin,.81,1.52,.12+side*.16,.21,.69,.22,post)
 block(torso,navy,.16,.45,.17*side,.06,.39,.06)
}
block(torso,oilskin,0,.31,0,.39,.72,.52,post)
block(torso,0xffdf57,0,.36,0,.41,.09,.54,post)
block(torso,navy,0,.65,0,.37,.13,.39,post)
block(torso,0xc67c50,.04,.84,0,.31,.4,.32,ball)
block(torso,0xffb319,.04,.99,0,.37,.25,.37,ball)
block(torso,0xffb319,.1,.95,0,.48,.05,.4,post)
block(torso,navy,.178,.85,0,.07,.08,.28,ball)
const arms=[-1,1].map(side=>({
 side,upper:block(crew,oilskin,0,0,0,1,1,1,post),
 lower:block(crew,0xffb319,0,0,0,1,1,1,post),
 glove:block(crew,navy,0,0,0,.17,.16,.16,ball)
}))
const upAxis=V(0,1,0)
function sleeve(mesh,a,b,width){
 const dir=b.clone().sub(a)
 mesh.position.lerpVectors(a,b,.5)
 mesh.scale.set(width,dir.length()+.055,width)
 mesh.quaternion.setFromUnitVectors(upAxis,dir.normalize())
}
const scraper=block(crew,alloy,0,0,0,1,1,1,post)
const blade=block(crew,0xb9d7e5,0,0,0,.36,.1,.09)
const loose=catchMesh.clone()
loose.frustumCulled=false
crew.add(loose)

function sortDeck(m,h,tilt){
 crew.position.y=m.position.y
 crew.rotation.copy(tilt)
 const active=trip.pull!=null
 const open=active?smooth(h,3.2,4.2)*(1-smooth(h,10.2,10.94)):0
 m.getObjectByName('HoldLid').rotation.x=-1.76*open
 loose.visible=active&&h>=3.6&&h<10.4
 const groups=active?Math.min(3,trip.lot.count)+Math.min(1,trip.lot.released):0
 const cycle=(h-5)*groups/5
 const group=Math.floor(cycle),u=cycle-group
 const sorting=active&&cycle>=0&&cycle<groups
 const grip=V(1.54,1.94,.47),release=V(1.42,2.38,-.25)
 const hand=grip.clone().lerp(release,smooth(u,.22,.59))
 const reach=sorting?smooth(u,0,.22)*(1-smooth(u,.59,.97)):0
 torso.rotation.y=sorting?-.46+.95*smooth(u,.24,.61)*(1-smooth(u,.65,1)):-.46
 torso.rotation.z=-.11-.42*reach*(1-smooth(u,.25,.6))
 const clearing=trip.clearing&&!active
 scraper.visible=blade.visible=!!clearing
 const stroke=.5+.5*Math.cos(time.value*6)
 if(clearing){
 torso.rotation.y=-1.12
 torso.rotation.z=-.44-.18*stroke
 blade.position.set(1.15,1.13+.08*Math.max(0,Math.sin(time.value*6)),.78+.54*stroke)
 hand.set(.94,1.94,.46+.32*stroke)
 sleeve(scraper,hand,blade.position,.045)
 }
 for(const {side,upper,lower,glove} of arms){
 const shoulder=V(0,.54,side*.24).applyQuaternion(torso.quaternion).add(torso.position)
 const palm=V(1.16,1.95,.28+side*.26).lerp(hand.clone().add(V(0,0,side*.115)),reach)
 if(clearing)palm.copy(hand).lerp(blade.position,side===1?.28:0)
 const elbow=shoulder.clone().lerp(palm,.5).add(V(-.045,-.17,side*.085))
 sleeve(upper,shoulder,elbow,.15);sleeve(lower,elbow,palm,.128)
 glove.position.copy(palm)
 }
 if(!loose.visible)return
 let count=0
 for(let i=0;i<trip.count;i++){
 const reject=i>=trip.lot.count
 const batch=reject?groups-1:Math.floor(i*Math.min(3,trip.lot.count)/trip.lot.count)
 const phase=cycle-batch
 const drop=smooth(h,3.6+i*.055,4.35+i*.055)
 const p=V(1.64+(i%3-1)*.27,1.84,(.55+(Math.floor(i/3)-1)*.265))
 p.lerp(V(1.64,2.58,.55),1-drop*drop)
 if(phase>=0){
 p.lerp(grip,smooth(phase,0,.22)).lerp(release,smooth(phase,.22,.59))
 const f=Math.max(0,(phase-.59)/.41)
 if(f>=1)continue
 p.lerp(reject?V(1.94,.4,-2.95):V(1.64,1.06,-.69),f)
 p.y+=(reject?4.6:2.55)*f*(1-f)
 p.x+=.045*(i%3-1)
 }
 dummy.position.copy(p);dummy.scale.setScalar(.48);dummy.rotation.set(0,i*1.37,0);dummy.updateMatrix()
 for(const [mat] of parts)loose.setMatrixAt(count++,dummy.matrix.clone().multiply(mat))
 }
 loose.count=count;loose.instanceMatrix.needsUpdate=true
}

const markers=Array.from({length:capacity},()=>{
 const buoy=float.clone()
 buoy.visible=false
 w.add(buoy)
 return buoy
})
const potList=document.createElement('div')
potList.style.cssText='max-height:42vh;overflow:auto;pointer-events:auto;background:#082539e8;color:white;padding:10px 14px;border-radius:9px;font: bold 13px/1.55 monospace;white-space:pre'
potList.hidden=true
potList.id='potInfo'
tripPanels.append(potList)
function hideControls(){
 drop.hidden=pull.hidden=true
}
// Port Alder fisheries. Coordinates in chart meters, temperature in Celsius.
const species=[
 ['Red king','#ffbf42',-214,-8,33,20,85,5,'pot','Retention gates'],
 ['Snow','#76daff',-297,-62,26,16,153,1,'vent','Quick-set pots'],
 ['Dungeness','#62eba1',-176,54,21,19,48,8,'squid','Squid strips'],
 ['Tanner','#ff8266',-251,58,29,16,108,5,'salmon','Salmon bellies'],
 ['Blue king','#b899ff',-246,-48,22,18,113,3,'pot','Retention gates'],
 ['Golden king','#ff89c2',-307,16,21,24,160,3,'vent','Quick-set pots']
].map(([name,color,x,z,rx,rz,depth,temp,gear,label],id)=>({name,color,x,z,rx,rz,depth,temp,gear,label,id}))
const logKey=key+'.fishing.v1'
const journal=JSON.parse(localStorage.getItem(logKey)||'null')||{hauls:[],pins:[],stocks:{}}
const saveLog=()=>localStorage.setItem(logKey,JSON.stringify(journal))
const seabed=(x,z)=>Math.max(8,Math.round(30+(-x-145)*.76+9*Math.sin(z/17+x/21)))
function waterTemp(x,z,now){
 return 7.9-.038*seabed(x,z)+z*.024+1.9*Math.sin(now/170000+x*.02+z*.012)
}
function crabStock(id,now){
 const last=journal.stocks[id]
 return last?Math.min(1,last.left+Math.max(0,now-last.time)/600000):1
}
function grounds(now,estimated=false){
 const t=now/60000
 return species.map(b=>{
 const phase=t*.77+b.id*2.4,level=crabStock(b.id,now)
 const error=estimated?6:0
 return {...b,x:b.x+10*Math.sin(phase)+error*Math.cos(phase*.6),
 z:b.z+7*Math.cos(phase*.8)+error*Math.sin(phase*.5),
 rx:b.rx+error,rz:b.rz+error,level}
 })
}
function reading(x,z,now,estimated=false){
 const depth=seabed(x,z),temp=waterTemp(x,z,now)
 let best=null,dist=Infinity
 for(const b of grounds(now,estimated)){
 const d=((x-b.x)/b.rx)**2+((z-b.z)/b.rz)**2
 if(d<dist){best=b;dist=d}
 }
 const activity=Math.max(.2,1-Math.abs(depth-best.depth)/85-Math.abs(temp-best.temp)*.115)
 return {x,z,depth,temp,activity,id:best.id,rich:dist<=1,dist}
}
function rollCatch(site){
 const b=species[site.id],level=crabStock(site.id,Date.now())
 const quality=level*site.activity*(site.rich?1-.24*site.dist:.23)
 const bonus=(perk('salmon')?2:perk('squid'))+perk('pot')+perk('sort')+2*perk(b.gear)
 return Math.min(9,1+Math.floor(Math.random()*(2+4*quality)+5*quality+bonus*level))
}
function logHaul(site,lot,count,now){
 const id=site.id
 journal.stocks[id]={left:Math.max(0,crabStock(id,now)-lot.count/40),time:now}
 journal.hauls.unshift({...site,time:now,count,kept:lot.count,lbs:lot.lbs})
 journal.hauls.length=Math.min(500,journal.hauls.length)
 saveLog()
}
function plotSchools(g,now,detail){
 for(const b of grounds(now,!detail)){
 g.beginPath();g.ellipse(b.x,b.z,b.rx,b.rz,0,0,2*Math.PI)
 g.globalAlpha=detail?.12+.52*b.level:.42
 g.fillStyle=b.color;g.fill();g.globalAlpha=1
 g.lineWidth=.85;g.strokeStyle=b.color;g.setLineDash(detail?[]:[3,2]);g.stroke()
 }
 g.setLineDash([])
}
drop.onclick=()=>{
 if(!trip||drop.hidden||boatHold()-hold().lbs<5)return
 trip.drop=performance.now()/1000
 trip.setScale=(seaMode===2?1.25:1)*(1+.3*(trip.icing||0))
 const point=targetPoint(trip)
 trip.speed=0;trip.manual=false
 const site=reading(point.x,point.z,Date.now())
 trip.pots.push({time:trip.drop,delay:setDuration*(trip.setScale-1),...point,site,rich:site.rich})
 hideControls()
}
function pickupRadius(){return 8+2*perk("line")+perk("deck")-4*(trip.craneDamage||0)}
function distanceTo(p){return Math.hypot(p.x-trip.x,p.z-trip.z)}
function nearestReady(t){
 let best=-1,range=Infinity
 trip.pots.forEach((p,i)=>{
 if(p.done||t-p.time-p.delay<readyAt())return
 const d=distanceTo(p)
 if(d<range){best=i;range=d}
 })
 return best
}
pull.onclick=()=>{
 if(!trip||pull.hidden)return
 const now=performance.now()/1000,n=nearestReady(now)
 if(n<0||distanceTo(trip.pots[n])>pickupRadius()||trip.pull!=null)return
 trip.retrieving=true
 trip.active=n
 trip.speed=0;trip.manual=false
 trip.haulScale=conditions[seaMode][7]*(1+.3*(trip.icing||0))
 if(seaMode===6){
 const stats=fleet.vitals[selected]
 stats[2]=Math.max(0,stats[2]-8)
 saveFuel()
 const lost=Math.random()<.18
 trip.warningUntil=now+9
 trip.warning=lost?'Pot lost / hull and crane damaged':'Hull and crane damaged / reduced reach'
 trip.craneDamage=Math.min(.5,(trip.craneDamage||0)+.1)
 if(lost){
 trip.pots[n].lost=true
 trip.pots[n].done=true
 trip.active=null
 pull.hidden=true
 return
 }
 }
 trip.pull=now
 trip.site=trip.pots[n].site
 trip.count=rollCatch(trip.site)
 trip.lot=weigh(trip.count,boatHold()-hold().lbs)
 catchMesh.count=trip.count*piecesPerCrab
 trip.landed=false
 hideControls()
}
const helm=document.createElement('div'),held=new Set()
helm.hidden=true
helm.style.cssText='position:fixed;bottom:126px;left:50%;transform:translateX(-50%);white-space:nowrap;touch-action:none;user-select:none'
document.body.append(helm)
const keys={ArrowLeft:'A',ArrowRight:'D',ArrowUp:'W',ArrowDown:'S',KeyW:'W',KeyA:'A',KeyS:'S',KeyD:'D'}
for(const [key,label] of [['A','◀'],['W','▲'],['S','▼'],['D','▶']]){
 const b=document.createElement('button')
 b.textContent=label+' '+key
 b.title={A:'Port',W:'Forward',S:'Reverse',D:'Starboard'}[key]
 b.style.cssText='margin:2px;min-width:54px;touch-action:none'
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.add(key)}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>held.delete(key)
 helm.append(b)
}
addEventListener('keydown',e=>{
 if(!chart.open&&!cheats.open&&!helm.hidden&&keys[e.code]&&!e.ctrlKey&&!e.metaKey&&!e.altKey){held.add(keys[e.code]);e.preventDefault()}
})
addEventListener('keyup',e=>held.delete(keys[e.code]))
addEventListener('blur',()=>held.clear())
function targetPoint(a){
 const cos=Math.cos(a.yaw),sin=Math.sin(a.yaw)
 const size=boatSize();return {x:a.x+size*(waterX*cos+waterZ*sin),z:a.z+size*(-waterX*sin+waterZ*cos)}
}

const slipZ=()=>-9.4*selected
const recovered=a=>a.pots.every(p=>p.done)
const inPort=a=>!a.outbound&&a.ready&&recovered(a)&&a.x>=-38
function startDocking(){
 const a=trip
 if(!inPort(a)||a.docking)return
 held.clear()
 a.speed=0;a.manual=false;a.buyer=0
 buttons[2].hidden=true
 // Line up outside the finger piers, then back into the assigned berth.
 const turn=Math.atan2(Math.sin(a.yaw),Math.cos(a.yaw))
 a.docking={x:a.x,z:a.z,turn,start:performance.now()/1000,
 approach:a.x>-11?0:Math.max(2,Math.hypot(a.x+11,a.z-slipZ())/4,Math.abs(turn))}
}
function dockStep(a,t){
 const d=a.docking,elapsed=t-d.start
 const approach=d.approach?smooth(elapsed,0,d.approach):0
 const entry=smooth(elapsed-d.approach,0,4)
 a.x=T.MathUtils.lerp(d.x,-11,approach)*(1-entry)
 a.z=T.MathUtils.lerp(d.z,slipZ(),d.approach?approach:entry)
 a.yaw=d.turn*(1-(d.approach?approach:entry))
 return entry===1
}
function clearWater(x,z,yaw=trip.yaw){
 if(x>-145){
 if(!recovered(trip))return false
 if(x<=-38)return Math.abs(z+9.4)<=11
 if(x<=-11)return Math.abs(z+9.4)<=12
 return x<=1.6&&Math.abs(z-slipZ())+4*Math.abs(Math.sin(yaw))<=1.9
 }
 return x>=-340&&Math.abs(z)<=90&&
 Math.hypot(x-buyers[1].x,z-buyers[1].z)>13&&
 !ice.some(([i,j,r])=>Math.hypot(i-x,j-z)<r+7)&&
 !traffic.some(b=>b.visible&&Math.hypot(b.position.x-x,b.position.z-z)<10)&&
 !coast.some(([i,j,r])=>Math.hypot(i-x,j-z)<r+7)
}
function navigate(t,m){
 const a=trip
 if(!a.ready)Object.assign(a,{x:-167.5,z:-9.4,t,manual:false})
 const dt=Math.min(.15,Math.max(0,t-a.t))
 a.t=t
 const setting=!a.retrieving&&(t-a.drop)/a.setScale<setDuration
 helm.hidden=setting||a.pull!=null||!!a.docking
 if(a.docking&&dockStep(a,t)){returnHome();return}
 let blocked=false
 if(!helm.hidden&&!dialog.open&&!chart.open){
 const turn=Number(held.has('A'))-Number(held.has('D'))
 const throttle=(held.has('W')?9+perk('turbo')+perk('swift'):held.has('S')?-5:0)*Math.min(a.x>=-38?.32:1,a.fuel<=0?.27:1)
 a.speed=T.MathUtils.lerp(a.speed,throttle,1-Math.exp(-dt*(throttle?3:6)))
 if(Math.abs(a.speed)<.025)a.speed=0
 const yaw=a.yaw+turn*dt*.95
 if(a.x<=-11||clearWater(a.x,a.z,yaw))a.yaw=yaw
 const drift=conditions[seaMode][8]*smooth(-a.x,38,72)*(.85+.15*Math.sin(t*.8))
 const x=a.x-Math.cos(a.yaw)*a.speed*dt,z=a.z+(Math.sin(a.yaw)*a.speed+drift)*dt
 if(clearWater(x,z)){a.x=x;a.z=z}
 else if(drift&&clearWater(x,z-drift*dt)){a.x=x;a.z=z-drift*dt}
 else{blocked=true;a.speed=0}
 for(const b of helm.children)b.classList.toggle('active',held.has(b.textContent.at(-1)))
 }else held.clear()
 if(!a.docking&&inPort(a)&&Math.abs(a.x)<1.25&&Math.abs(a.z-slipZ())<=1.9){
 returnHome();return
 }
 consumeFuel(a.x,a.z)
 m.position.set(a.x,m.position.y,a.z)
 m.rotation.order='YXZ';m.rotation.y=a.yaw
 ride(m,t,a.yaw,a.speed)
 wake.set(a.x,a.z,a.yaw,Math.max(0,a.speed)/10)
 const working=setting||(a.pull!=null&&haulTime(a,t)<haulDuration)
 const blend=1-Math.exp(-dt*5)
 if(a.x>=-38&&!a.manual){A=Math.PI/2;E=1.16;D=29;Y=0}
 else if(!a.manual){
 A=working?.94:Math.PI/2;E=working?.69:.54;D=working?10:24;Y=working?1.1:1.7
 }
 a.focus=T.MathUtils.lerp(a.focus??1,working?1:0,blend)
 const focus=new T.Vector3(2.55*a.focus,0,2*a.focus)
 cam.position.z-=z
 cam.position.add(focus).applyAxisAngle(new T.Vector3(0,1,0),a.yaw)
 cam.position.x+=a.x;cam.position.z+=a.z
 focus.applyAxisAngle(new T.Vector3(0,1,0),a.yaw)
 cam.lookAt(a.x+focus.x,target,a.z+focus.z)
 if(a.outbound&&a.x<=-145)a.outbound=false
 fishing(t,26,m)
 if(a.outbound){
 drop.hidden=pull.hidden=buttons[2].hidden=true
 voyage.style.color='#ffcb6d'
 const guide=blocked?'TURN OR REVERSE':a.x>-11?'FORWARD · CLEAR THE SLIP':a.x>-72?'FOLLOW THE CHANNEL':'FISHING GROUNDS'
 voyage.textContent=guide+' · '+Math.ceil(145+a.x)+'m · '+(a.speed*1.944).toFixed(1)+' KN'
 return
 }
 buttons[2].hidden=!inPort(a)||!!a.docking
 if(a.docking||recovered(a)&&(a.pots.length||a.buyer||a.x>-145||boatHold()-hold().lbs<5)){
 drop.hidden=pull.hidden=true
 const total=hold().count
 potList.hidden=false
 potList.textContent='PORT ALDER  /  SLIP 0'+(selected+1)+'\n'+total+' CRABS ON BOARD'
 voyage.style.color='#ffcb6d'
 const destination=buyers[a.buyer||0]
 const home=a.buyer?offshoreTarget(a):homeTarget(a)
 const bearing=Math.atan2(home.z-a.z,a.x-home.x)-a.yaw
 const delta=Math.atan2(Math.sin(bearing),Math.cos(bearing))
 const steer=Math.abs(delta)<.12?'AHEAD':delta>0?'TURN LEFT':'TURN RIGHT'
 const range=a.buyer?Math.ceil(distanceTo(home)):Math.ceil(Math.hypot(a.x, a.z-slipZ()))
 if(a.buyer){
 potList.textContent=destination.name.toUpperCase()+' · '+total+' CRABS'
 voyage.textContent=destination.name.toUpperCase()+' · '+range+'m · '+(range<=20?'IN RANGE':blocked?'TURN OR REVERSE':steer)
 return
 }
 voyage.textContent=a.docking?'DOCKING IN SLIP 0'+(selected+1):inPort(a)?
 'SLIP 0'+(selected+1)+' · '+range+'m · '+(blocked?'ALIGN WITH SLIP':'STEER IN OR AUTO-DOCK'):
 'PORT ALDER · '+range+'m · '+(blocked?'TURN OR REVERSE':steer)
 return
 }
 if(!helm.hidden){
 const point=targetPoint(a),site=reading(point.x,point.z,Date.now(),!perk("sonar")),school=species[site.id]
 const close=a.pots.some(p=>Math.hypot(point.x-p.x,point.z-p.z)<6)
 drop.disabled=close
 drop.style.opacity=close?'.55':'1'
 voyage.style.color=site.rich?school.color:'white'
 const nearest=nearestReady(t)

 const guide=nearest<0?'SOAKING':('POT '+(nearest+1)+' · '+(pull.hidden?Math.ceil(distanceTo(a.pots[nearest]))+'m':'IN RANGE'))
 const message=blocked?'TURN OR REVERSE':a.retrieving||a.pots.length>=boatPots()||!pull.hidden?guide:close?'MOVE CLEAR OF BUOY':site.rich?school.name.toUpperCase()+(perk('sonar')?' '+Math.round(crabStock(site.id,Date.now())*100)+'%':' ~'):'STANDARD WATER'
 voyage.textContent=message+' · '+(a.speed*1.944).toFixed(1)+' KN'
 }else voyage.style.color='#ffcb6d'
}

function showHaul(a,h){
 const mix=smooth(h,1.45,2.65)*(1-smooth(h,9.85,10.96))
 if(!mix)return
 const center=pot.position.clone().add(new T.Vector3(0,.16,0))
 const focus=smooth(h,2.25,3.58)
 center.lerp(V(1.49,1.96,.08).applyQuaternion(crew.quaternion).add(crew.position),focus)
 center.multiplyScalar(boatSize()).applyAxisAngle(gear.up,a.yaw).add(gear.position)
 const offset=new T.Vector3(.35,2.05,.84).lerp(V(2.12,3.45,2.26),focus).multiplyScalar(Math.max(1,.85/cam.aspect)).applyAxisAngle(gear.up,a.yaw)
 const aim=cam.getWorldDirection(new T.Vector3()).multiplyScalar(10).add(cam.position)
 cam.position.lerp(center.clone().add(offset),mix)
 cam.lookAt(aim.lerp(center,mix))
}
function field(t,m){
 const a=trip,n=a.pots.length,last=a.pots[n-1]
 const phase=(t-last.time)/a.setScale
 const hauling=a.pull!=null
 if(hauling&&!a.manual)showHaul(a,haulTime(a,t))
 const setting=!a.retrieving&&phase<setDuration

 const busy=setting||(hauling&&haulTime(a,t)<haulDuration)
 if(hauling&&haulTime(a,t)>=haulDuration&&!a.landed){
 landCatch()
 a.pots[a.active].done=a.count
 a.pots[a.active].kept=a.kept
 a.pull=null;a.active=null
 }
 const lines=a.pots.map((p,i)=>{
 const remaining=Math.ceil(readyAt()-(t-p.time-p.delay)),active=i===a.active
 const buoy=markers[i]
 buoy.visible=!p.done&&!(active&&hauling)&&t-p.time-p.delay>=setDuration
 buoy.position.set(p.x,.065+surface(p.x,p.z,t),p.z)
 buoy.rotation.z=.09*Math.sin(t*2+i)
 const state=p.lost?'LOST':p.done?p.done+' caught':active?'Hauling':t-p.time-p.delay<landedAt?'Setting':remaining>0?remaining+'s':'Ready '+Math.ceil(distanceTo(p))+'m'
 return 'Pot '+(i+1)+' · '+state
 })
 potList.hidden=false
 potList.textContent=(boatPots()-n+a.pots.filter(p=>p.done&&!p.lost).length)+" / "+boatPots()+" ON DECK\n"+lines.join('\n')
 const next=nearestReady(t)
 drop.hidden=busy||a.retrieving||n>=boatPots()||boatHold()-hold().lbs<5
 drop.textContent='Drop Crab Pot '+(n+1)
 pull.hidden=busy||next<0||distanceTo(a.pots[next])>pickupRadius()
 pull.textContent='Pull Crab Pot '+(next+1)
 if(!setting&&!hauling){
 pot.visible=false;float.visible=!a.retrieving&&n<boatPots()
 splash.visible=catchMesh.visible=false
 }
 const total=a.pots.reduce((sum,p)=>sum+(p.kept||0),0)
 voyage.textContent=setting?'SETTING POT '+n:busy?(haulTime(a,t)>=10?'CLOSING HOLD':haulTime(a,t)>=5?'SORTING CATCH':haulTime(a,t)>=3.3?'EMPTYING POT':haulTime(a,t)<1.8?'HAULING POT '+(a.active+1):(a.count<=2?'BAD':a.count<=4?'SMALL':a.count<=7?'GOOD':'GREAT')+' HAUL · '+a.count+(a.count===1?' CRAB':' CRABS')):a.retrieving?'TRIP CATCH · '+total+(total===1?' CRAB':' CRABS'):n+' / '+boatPots()+' POTS SET'
}





const berthGuide=new T.Mesh(new T.RingGeometry(1.5,1.68,48),new T.MeshBasicMaterial({color:0xffcb49,side:T.DoubleSide}))
berthGuide.rotation.x=-Math.PI/2
berthGuide.scale.x=2.8
berthGuide.visible=false;w.add(berthGuide)
const scope=document.createElement('canvas')
scope.width=scope.height=480
scope.style.cssText='position:fixed;right:3vw;top:14px;width:var(--scope);height:var(--scope);border-radius:50%;box-shadow:0 4px 18px #001d2faa;pointer-events:none'
document.body.style.setProperty('--scope','min(17vw,15.5vh,115px)')
document.body.append(scope)
const ctx=scope.getContext('2d')
const ice=[[-117,20,6],[-157,-52,9],[-232,26,7],[-296,-37,11]]

async function loadIcebergs(){
 const [data,map,normalMap,roughnessMap,metalnessMap]=await Promise.all([
  fetch('ice.bin').then(response=>{
   if(!response.ok)throw Error('Iceberg mesh unavailable')
   return response.arrayBuffer()
  }),
  ...['icecolor.webp','icenormal.webp','icerough.png','icemetal.png'].map(file=>loader.loadAsync(file))
 ])
 map.encoding=T.sRGBEncoding
 map.anisotropy=4
 const material=new T.MeshStandardMaterial({map,normalMap,roughnessMap,metalnessMap,metalness:1,normalScale:new T.Vector2(.65,.65)})
 // The atlas has an uneven snow edge. Keep the blue band below the
 // calm trough (-0.15 m) but expose the original texture in deeper troughs.
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying float iceHeight;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\niceHeight = position.y;')
  shader.fragmentShader='varying float iceHeight;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   float snow = smoothstep(-0.48,-0.16,iceHeight) * (1.0-smoothstep(0.12,0.48,diffuseColor.r));
   diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.60,.79,.89)*(.78+.35*diffuseColor.g),snow);
  `)
 }
 // Width, vertical stretch, depth, summit lean and ridge amplitude.
 const profiles=[
  [1.04,.62,.78,-.12,.035],
  [.82,1.36,.91,.15,.075],
  [.86,.81,.79,.24,-.09],
  [1.05,1.08,.95,-.20,.12]
 ]
 ice.forEach(([x,z,size],i)=>{
  const [width,height,depth,lean,ridge]=profiles[i]
  const geometry=geometryFrom(data.slice(0)),p=geometry.attributes.position
  const scale=size/.57
  for(let j=0;j<p.count;j++){
   const u=p.getX(j),v=p.getY(j)-.31,d=p.getZ(j)
   const h=Math.max(0,v)
   const ripple=Math.sin(8*u+4*d+i)
   p.setXYZ(j,scale*(width*u+lean*h*h),scale*(height*v+ridge*h*ripple*2),scale*(depth*d+.08*h*Math.cos(7*u+i)))
  }
  // Average face normals across duplicated UV seam vertices.
  geometry.computeVertexNormals()
  const normals=new Map(),n=geometry.attributes.normal
  const key=j=>[p.getX(j),p.getY(j),p.getZ(j)].join(',')
  for(let j=0;j<p.count;j++){
   const k=key(j)
   if(!normals.has(k))normals.set(k,new T.Vector3())
   normals.get(k).add(new T.Vector3().fromBufferAttribute(n,j))
  }
  for(const normal of normals.values())normal.normalize()
  for(let j=0;j<p.count;j++){
   const normal=normals.get(key(j))
   n.setXYZ(j,normal.x,normal.y,normal.z)
  }
  const berg=new T.Mesh(geometry,material)
  berg.position.set(x,0,z)
  berg.rotation.y=i*2.4
  berg.castShadow=berg.receiveShadow=true
  w.add(berg)
 })
}
loadIcebergs().catch(error=>{
 console.error(error)
 // Keep obstacles visible if the asset download fails.
 for(const [x,z,size] of ice)piece(w,new T.DodecahedronGeometry(size),0xb1e4ef,x,-size*.3,z)
})
const traffic=[[-100,-29],[buyers[2].x,buyers[2].z],[-260,-40]].map(([x,z],i)=>{
 const ship=new T.Group()
 w.add(ship)
 piece(ship,cube,[0x26567a,0x138469,0xe09533][i],0,.34,0).scale.set(7,1.25,2.5)
 piece(ship,cube,white,-1.4,1.5,0).scale.set(2.6,1.45,2)
 piece(ship,cube,black,-1.4,1.84,0).scale.set(2.64,.5,2.04)
 piece(ship,post,steel,0,2,0).scale.set(.12,4,.12)
 ship.position.set(x,0,z)
 return ship
})
// Cannery pier and the offshore processor
const pier=new T.Group()
pier.position.set(buyers[1].x,0,buyers[1].z);w.add(pier)
block(pier,0x75503b,0,.7,0,15,1.4,11)
block(pier,0xac4235,0,3,-1,12,4,7)
for(const side of [-1,1]){
 block(pier,0x354754,0,5.55,-1+side*1.9,13, .32,4.3).rotation.x=side*.36
 block(pier,steel,side*6,1,5,.6,4,.6,post)
}
for(let i=-4;i<=4;i+=4)block(pier,0xf4ca81,i,3,2.55,2.7,2.8,.16)
block(pier,steel,4,6,-2,.85,7,.85,post)
block(pier,0xff7436,4,9,-2,.9,.8,.9,post)
const processor=traffic[1]
processor.scale.set(1.9,1.5,1.9)
for(let i=0;i<3;i++)block(processor,0xf49a39,.4+i,1.4,0,.89,.95,2)
block(processor,white,-1.4,2.55,0,2,.65,1.7)
function offshoreTarget(a){
 if(a.x>-145)return {x:-149,z:-9.4}
 return buyers[a.buyer]
}
function canTrade(a){
 return a.ready&&!a.outbound&&!a.docking&&a.pull==null&&recovered(a)&&hold().lbs>0
}
const offers=document.createElement('div')
offers.style.cssText='pointer-events:auto;width:min(218px,100%);background:#082539ed;border-radius:9px;padding:8px;box-sizing:border-box;color:white;font:bold 11px monospace'
offers.hidden=true
tripPanels.append(offers)
const heading=document.createElement('div')
offers.append(heading)
const routes=buyers.map((b,i)=>{
 const btn=document.createElement('button')
 btn.style.cssText='display:block;width:100%;padding:7px 5px;margin-top:4px;text-align:left;font:bold 12px monospace'
 btn.onclick=()=>{if(trip&&canTrade(trip)){trip.buyer=i;if(!trip.pots.length&&!i)potList.hidden=true}}
 offers.append(btn)
 return btn
})
const unload=document.createElement('button')
unload.className='active';unload.style.cssText='width:100%;margin-top:5px;padding:8px'
offers.append(unload)
unload.onclick=()=>{if(trip?.buyer)sellTo(buyers[trip.buyer])}
function updateOffers(){
 offers.hidden=!trip||!canTrade(trip)
 if(offers.hidden)return
 const now=Date.now(),idx=trip.buyer||0,b=buyers[idx]
 heading.textContent='ROUTE · $/LB'+(pressure(now)>0?' · DOWN '+pressure(now).toFixed(1)+'%':'')
 routes.forEach((btn,i)=>{
 const label=buyers[i].name+' '+price(rate(now,buyers[i]))
 if(btn.textContent!==label)btn.textContent=label
 btn.classList.toggle('active',idx===i)
 })
 unload.hidden=!idx||distanceTo(b)>20
 if(!unload.hidden)unload.textContent='Sell Crabs · '+money(value(hold(),now,selected,b))
}
let lastScan=-1
function homeTarget(a){
 if(a.x<-145&&Math.abs(a.z+9.4)>10)return {x:Math.min(a.x,-155),z:-9.4}
 if(a.x<-38)return {x:-35,z:-9.4}
 if(a.x<-22)return {x:-18,z:slipZ()}
 return {x:0,z:slipZ()}
}

const gauge=document.createElement('div')
gauge.style.cssText='position:fixed;right:3vw;top:calc(var(--scope) + 21px);width:max(110px,var(--scope));box-sizing:border-box;background:#062534ed;border:1px solid #ffffff40;border-radius:8px;padding:8px 9px;pointer-events:none;font:bold 12px monospace;color:white'
gauge.innerHTML='<span style="float:right"></span>FUEL<div style="background:#315266;height:7px;border-radius:5px;margin-top:5px;overflow:hidden"><div style="height:100%"></div></div><div style="font-size:10px;text-align:center;margin-top:4px"></div>'
gauge.insertAdjacentHTML('beforeend','<div id="cargoStats"></div>')
gauge.hidden=true
gauge.append(advisory)
document.body.append(gauge)
function updateGauge(){
 const a=trip
 // Budget for reaching the channel, then following it home, plus maneuvering room.
 const now=Date.now(),lot=hold(),fresh=freshness(lot,now,selected),full=boatHold()-lot.lbs<5
 const buyer=buyers[a.buyer||0],quote=rate(now,buyer),trend=quote-rate(now-30000,buyer)
 const info=gauge.children[3]
 const html='<div>HOLD <b>'+Math.round(100*lot.lbs/boatHold())+'%</b></div><div class="fill"><i style="width:'+Math.min(100,lot.lbs/boatHold()*100)+'%;background:'+(full?'#ff816c':'#ffca59')+'"></i></div>'+lot.lbs+' / '+boatHold()+' lb'+(full?' · FULL':'')+'<div>FRESH <b>'+fresh+'%</b></div><div class="fill"><i style="width:'+fresh+'%;background:#60dbe7"></i></div><div>MARKET <b style="color:'+(trend<0?'#ff957f':'#63edb0')+'">'+(trend<0?'▼':trend>0?'▲':'–')+'</b></div>'+price(quote)+'/lb<div>EST. <b>'+money(value(lot,now,selected,buyer))+'</b></div>'
 if(info.last!==html){info.innerHTML=html;info.last=html}
 
 const home=Math.abs(a.lastX)+Math.abs(a.lastZ+9.4)
 const reserve=Math.ceil(home/metersPerPercent())+8
 const low=a.fuel<=Math.max(25,reserve)
 const color=a.fuel<=reserve?'#ff816c':low?'#ffca59':'#63edb0'
 gauge.firstElementChild.textContent=Math.ceil(a.fuel)+'%'
 const bar=gauge.children[1].firstElementChild
 bar.style.width=a.fuel+'%';bar.style.background=color
 const alert=gauge.children[2]
 alert.hidden=!low
 alert.style.color=color
 alert.textContent=a.fuel<=0?'AUX POWER':!recovered(a)?'LOW · HAUL POTS':'LOW · HEAD HOME'
 $('aside').style.transform='translateY(calc(var(--scope) + '+(gauge.offsetHeight+12)+'px))'
}
function scan(t){
 chartButton.hidden=!trip
 if(!trip&&chart.open)chart.close()
 updateOffers()
 berthGuide.visible=!!trip&&inPort(trip)
 berthGuide.position.set(0,.14,slipZ())
 scope.style.display=trip?'block':'none'
 gauge.hidden=!trip
 if(!trip)$('aside').style.transform=''
 if(!trip||t-lastScan<.05)return
 lastScan=t
 updateGauge()
 const g=ctx,m=models[selected],tau=2*Math.PI
 const dot=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 g.setTransform(2,0,0,2,240,240)
 dot(0,0,120,'#062534')
 g.save()
 g.beginPath();g.arc(0,0,108,0,tau);g.clip()
 const homeward=!trip.outbound&&trip.ready&&recovered(trip)&&(trip.pots.length>0||trip.buyer||trip.x>-145||boatHold()-hold().lbs<5)
 const scale=trip.ready&&trip.x>=-38?2.45:trip.ready?1.25:.5
 g.save();g.scale(scale,scale);g.translate(-m.position.x,-m.position.z)
 for(const [x,z,r] of coast)dot(x,z,r,'#386d66')
 g.fillStyle='#679887';g.fillRect(-28,-39,71,10)
 for(const [x,z,size] of ice){
 g.fillStyle='#a4ebff';g.beginPath();g.moveTo(x,z-size-5);g.lineTo(x+11,z+8);g.lineTo(x-11,z+8);g.fill()
 }
 plotStorms(g)
 plotSchools(g,Date.now(),!!perk('sonar'))
 g.restore()
 g.strokeStyle='#91fada42';g.lineWidth=.8
 for(const rad of [36,72,107]){g.beginPath();g.arc(0,0,rad,0,tau);g.stroke()}
 g.beginPath();g.moveTo(-108,0);g.lineTo(108,0);g.moveTo(0,-108);g.lineTo(0,108);g.stroke()
 for(let i=0;i<30;i++){g.fillStyle='rgba(65,255,188,'+(.16-i*.005)+')';g.beginPath();g.moveTo(0,0);g.arc(0,0,108,t-i*.02,t-i*.02+.021);g.fill()}
 function mark(x,z,label,color){
 g.font='bold 13px monospace';g.textAlign='center';g.fillStyle=color
 g.fillText(label,(x-m.position.x)*scale,(z-m.position.z)*scale+4)
 }
 if(homeward||trip.outbound){
 const goal=trip.outbound?(trip.x>-11?{x:-14,z:slipZ()}:{x:-148,z:-9.4}):trip.buyer?offshoreTarget(trip):homeTarget(trip)
 const dx=(goal.x-trip.x)*scale,dz=(goal.z-trip.z)*scale
 const k=Math.min(1,95/Math.hypot(dx,dz))
 g.beginPath();g.strokeStyle='#ffd260';g.lineWidth=2;g.moveTo(0,0);g.lineTo(dx*k,dz*k);g.stroke()
 dot(dx*k,dz*k,8,'#ffc25a')
 g.fillStyle='#062534';g.font='bold 13px monospace';g.textAlign='center';g.fillText(trip.outbound?'F':buyers[trip.buyer||0].code,dx*k,dz*k+4)
 }else mark(0,slipZ(),'⚓','#fff')
 for(const b of [...traffic,...models])if(b&&b.visible&&b!==m)mark(b.position.x,b.position.z,'▰','#66ffba')
 plotRivalRadar(mark,dot,m,scale)
 for(const b of buyers.slice(1)){
 const x=(b.x-m.position.x)*scale,y=(b.z-m.position.z)*scale
 dot(x,y,10,'#82ffff');mark(b.x,b.z,b.code,'#062534')
 }
 markers.forEach((b,i)=>{
 if(!b.visible)return
 const dx=(b.position.x-m.position.x)*scale,dz=(b.position.z-m.position.z)*scale
 const k=Math.min(1,99/Math.hypot(dx,dz))
 const ready=t-trip.pots[i].time-trip.pots[i].delay>=readyAt()
 dot(dx*k,dz*k,7,ready?'#ff9c39':'#bcd6e4')
 g.fillStyle='#062534';g.font='bold 12px monospace';g.textAlign='center'
 g.fillText(String(i+1),dx*k,dz*k+4)
 })
 if(!trip.outbound&&!homeward&&trip.ready&&!trip.retrieving&&trip.pots.length<boatPots()){
 const p=targetPoint(trip)
 const ping=reading(p.x,p.z,Date.now(),!perk('sonar'))
 g.strokeStyle=ping.rich?species[ping.id].color:'#fff';g.lineWidth=2
 g.beginPath();g.arc((p.x-m.position.x)*scale,(p.z-m.position.z)*scale,4,0,tau);g.stroke()
 }
 if(waypoint&&!homeward&&!trip.outbound){
 const dx=(waypoint.x-m.position.x)*scale,dz=(waypoint.z-m.position.z)*scale
 const k=Math.min(1,94/Math.max(1,Math.hypot(dx,dz)))
 g.beginPath();g.moveTo(0,0);g.lineTo(k*dx,k*dz);g.strokeStyle='#ffdf72';g.lineWidth=2;g.stroke()
 dot(k*dx,k*dz,6,'#ffdf72')
 }
 g.save();g.rotate(-m.rotation.y)
 g.fillStyle='white';g.strokeStyle='#062534';g.lineWidth=1.6
 g.beginPath();g.moveTo(-10,0);g.lineTo(5,-4);g.lineTo(2,0);g.lineTo(5,4);g.closePath();g.fill();g.stroke()
 g.restore();g.restore()
 g.textAlign='center';g.font='bold 11px monospace'
 ;['N','E','S','W'].forEach((label,i)=>{g.fillStyle=i?'#aed6db':'white';g.fillText(label,113*Math.sin(i*Math.PI/2),4-113*Math.cos(i*Math.PI/2))})
 g.fillStyle='#062534ef';g.fillRect(-48,70,96,18)
 g.fillStyle='#ffcb6d';g.fillText(trip.outbound?'F · FISHING':homeward?buyers[trip.buyer||0].name.toUpperCase():waypoint?Math.round(Math.hypot(waypoint.x-m.position.x,waypoint.z-m.position.z))+'m MARK':'GROUNDS',0,83)
}







const chartButton=document.createElement('button')
chartButton.textContent='Chart  [M]'
chartButton.style.cssText='position:fixed;top:18px;left:54%;transform:translateX(-50%);z-index:4;font:bold 12px monospace;padding:9px;background:#10384b;color:#9fedff'
chartButton.hidden=true
document.body.append(chartButton)
const chart=document.createElement('dialog')
chart.id='nautical'
chart.innerHTML=`<style>
#nautical{box-sizing:border-box;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;border:0;border-radius:0;padding:clamp(10px,2vh,24px);background:#061e2c;color:#e4f6fe;overflow:auto;font:14px/1.45 Arial}
#nautical .bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#nautical strong{font:bold 18px Georgia;margin-right:auto}
#nautical small{font:bold 11px monospace;letter-spacing:1px;color:#83dfdc}
#nautical button{background:#113749;color:#eaf8ff;padding:8px 11px;border:1px solid #386073}
#nautical button:hover,#nautical button.on{background:#ffd070;color:#082332}
#nautical .layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(255px,23vw);gap:20px;margin-top:16px}
#nautical canvas{width:100%;max-width:max(55vw,calc((100dvh - 235px)*1.89));border:1px solid #437282;cursor:crosshair;border-radius:6px}
#nautical .read{padding:10px 0;font:13px/1.6 monospace;color:#bddeea}
#nautical .spec{display:grid;grid-template-columns:repeat(2,1fr);gap:5px}
#nautical .spec div{padding:8px;background:#0e3041;border-radius:6px;font-size:12px}
#nautical .records{max-height:30vh;overflow:auto}
#nautical .records button{display:block;width:100%;text-align:left;margin:4px 0;font:12px monospace}
#nautical p{color:#add0db;margin:8px 0;font-size:13px}
@media(max-width:850px){#nautical canvas{max-width:100%}#nautical .layout{display:block}#nautical .side{margin-top:14px}#nautical .records{max-height:190px}}
@media(max-width:520px){body #brand{font-size:16px}body #brand strong{font-size:16px}}
</style>
<div class="bar"><strong>Port Alder &nbsp; / &nbsp; Nautical Chart</strong><button id="chartClose">Back to boat ×</button></div>
<div class="layout"><div>
<div class="bar" style="margin-bottom:10px"><small id="ping"></small><label><input type="checkbox" checked id="schools"> Grounds</label><label><input type="checkbox" checked id="past"> Hauls</label><label><input type="checkbox" checked id="pins"> Marks</label></div>
<canvas width="1440" height="760" aria-label="Fishing grounds, boat, buyers and previous hauls"></canvas>
<p>▲ Vessel &nbsp; ◆ Buyer &nbsp; ○ Haul &nbsp; ⚑ Mark &nbsp; • Buoy &nbsp; / &nbsp; Darker water is deeper</p>
<p>Tap a fishing location or pick a haul from the log. Marks stay fixed as crab populations move.</p>
<div class="read" id="soundings"></div>
<div class="bar"><button id="locate">My position</button><button id="pin">Mark spot</button><button id="route">Set waypoint</button><button id="clearRoute">Clear route</button></div>
</div><div class="side"><small>SPECIES / PREFERRED CONDITIONS</small><div class="spec"></div>
<p>Matching gear improves yield. Heavy fishing reduces stock. Stocks recover over time.</p>
<div class="bar"><button id="hauls">Catch history</button><button id="marks">Saved marks</button></div><div class="records"></div>
</div></div>`
document.body.append(chart)
const q=sel=>chart.querySelector(sel),mapCanvas=q('canvas'),ink=mapCanvas.getContext('2d')
let focusSite=null,showPins=false,waypoint=null
const xy=p=>Math.round(p.x)+', '+Math.round(p.z)
const sameSpot=(a,b)=>a&&b&&Math.hypot(a.x-b.x,a.z-b.z)<1
const vesselPoint=()=>models[selected].position
const fishingWater=p=>p.x>=-340&&p.x<=-145&&Math.abs(p.z)<=90
function records(pins){
 showPins=pins
 q('#hauls').classList.toggle('on',!pins);q('#marks').classList.toggle('on',pins)
 const list=q('.records')
 list.replaceChildren()
 const rows=pins?journal.pins:journal.hauls
 if(!rows.length)list.textContent=pins?'No saved marks yet.':'Pull a pot to record a haul.'
 rows.forEach((p,i)=>{
 const button=document.createElement('button')
 button.textContent=pins?'⚑ '+xy(p)+' · '+species[p.id].name: new Date(p.time).toLocaleString([],{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})+' · '+species[p.id].name+' · '+p.count+' caught / '+p.lbs+' lb'
 button.onclick=()=>{focusSite=p;paintChart()}
 list.append(button)
 })
}
q('#hauls').onclick=()=>records(false)
q('#marks').onclick=()=>records(true)
q('#locate').onclick=()=>{focusSite=null;paintChart()}
q('#pin').onclick=()=>{
 const p=focusSite||vesselPoint()
 if(!fishingWater(p))return
 const i=journal.pins.findIndex(b=>sameSpot(p,b))
 if(i>=0)journal.pins.splice(i,1)
 else journal.pins.unshift({x:p.x,z:p.z,id:p.id??reading(p.x,p.z,Date.now(),!perk('sonar')).id})
 saveLog();records(true);paintChart()
}
q('#route').onclick=()=>{
 const p=focusSite||vesselPoint()
 if(!fishingWater(p))return
 waypoint={x:p.x,z:p.z};chart.close()
}
q('#clearRoute').onclick=()=>{waypoint=null;paintChart()}
mapCanvas.onclick=e=>{
 const rect=mapCanvas.getBoundingClientRect()
 const x=(e.clientX-rect.left)*360/rect.width-345,z=(e.clientY-rect.top)*190/rect.height-95
 const near=[...(q('#pins').checked?journal.pins:[]),...(q('#past').checked?journal.hauls:[])].find(p=>Math.hypot(x-p.x,z-p.z)<3)
 focusSite=near||{x,z};paintChart()
}
chart.onchange=()=>paintChart()
chartButton.onclick=()=>{
 if(!trip||chart.open)return
 held.clear();focusSite=null;chart.showModal();records(false);paintChart()
}
q('#chartClose').onclick=()=>chart.close()
chart.onclose=()=>held.clear()
addEventListener('keydown',e=>{
 if(e.code==='KeyM'&&!e.repeat&&trip&&!document.querySelector('dialog[open]:not(#nautical)')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
 if(chart.open)chart.close();else chartButton.click()
 }
})
const relief=document.createElement('canvas')
relief.width=720;relief.height=380
const bath=relief.getContext('2d')
for(let i=0;i<720;i++)for(let j=0;j<380;j++){
 const d=seabed(i/2-345,j/2-95)
 bath.fillStyle=d%25===0?'#295467':['#225b70','#1b516a','#154660','#113b55','#0d334e','#0a2b45','#09273e','#082239'][Math.min(7,Math.floor(d/25))]
 bath.fillRect(i,j,1,1)
}
function paintChart(){
 if(!chart.open||!trip)return
 const now=Date.now(),detail=!!perk('sonar'),pos=vesselPoint(),pt=focusSite||pos,g=ink
 g.setTransform(4,0,0,4,1380,380)
 g.drawImage(relief,-345,-95,360,190)
 function circle(p,r,c,outline=false){
 g.beginPath();g.arc(p.x,p.z,r,0,Math.PI*2)
 if(outline){g.strokeStyle=c;g.lineWidth=.65;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 function textAt(label,x,z,color='#ffffff',size=4){
 g.font='bold '+size+'px monospace';g.textAlign='center';g.lineWidth=1;g.strokeStyle='#062131';g.strokeText(label,x,z);g.fillStyle=color;g.fillText(label,x,z)
 }
 g.fillStyle='#527c72'
 for(const [x,z,r] of coast)circle({x,z},r,'#507870')
 g.fillRect(-28,-39,71,10)
 g.fillStyle='#21556a';g.fillRect(-145,-20.4,134,22);g.fillRect(-11,-22,14,25)
 g.fillStyle='#aedbea28'
 for(let x=-325;x<=0;x+=25)g.fillRect(x,-95,.25,190)
 for(let z=-75;z<=75;z+=25)g.fillRect(-345,z,360,.25)
 for(const [x,z,r] of ice)circle({x,z},r,'#b1e4ef')
 plotStorms(g)
 if(q('#schools').checked){
 plotSchools(g,now,detail)
 for(const b of grounds(now,!detail)){
 textAt(b.name,b.x,b.z)
 if(detail)textAt(Math.round(b.level*100)+'%',b.x,b.z+5,b.color)
 }
 }
 for(const b of buyers)textAt('◆ '+b.name,Math.min(-4,b.x),b.z,'#ffe097',3.8)
 plotRivalChart(circle,textAt)
 if(q('#past').checked)for(const p of journal.hauls)circle(p,1+p.count*.21,species[p.id].color,true)
 if(q('#pins').checked)for(const p of journal.pins)textAt('⚑',p.x,p.z,'#ffde62',8)
 for(const p of trip.pots)if(!p.done)circle(p,1.8,'#ff802e')
 if(waypoint){
 g.beginPath();g.moveTo(pos.x,pos.z);g.lineTo(waypoint.x,waypoint.z);g.setLineDash([2,2]);g.lineWidth=.65;g.strokeStyle='#ffdd72';g.stroke();g.setLineDash([]);circle(waypoint,3,'#ffdd72',true)
 }
 g.save();g.translate(pos.x,pos.z);g.rotate(-models[selected].rotation.y)
 g.beginPath();g.moveTo(-4,0);g.lineTo(3,-2.5);g.lineTo(2,0);g.lineTo(3,2.5);g.closePath();g.fillStyle='white';g.fill();g.restore()
 circle(pt,5,'white',true)
 textAt('↑ N',3,-84,'white',5);textAt('25 m',-324,89);g.fillStyle='white';g.fillRect(-336,82,25,.6)
 q('#ping').textContent=detail?'PRECISION SONAR':'ESTIMATED GROUNDS'
 const site=reading(pt.x,pt.z,now,!detail),b=species[site.id]
 q('#soundings').textContent=xy(pt)+' · '+Math.round(Math.hypot(pt.x-pos.x,pt.z-pos.z))+' m away · '+site.depth+' m deep · '+site.temp.toFixed(1)+'°C · '+(!fishingWater(pt)?'Outside fishing grounds':!site.rich?'Scattered crab':b.name+(detail?' · '+Math.round(site.activity*100)+'% activity':' estimate'))+(pt.count?' | Past haul: '+pt.count+' '+species[pt.id].name+' · '+pt.lbs+' lb':'')
 q('#pin').textContent=journal.pins.some(p=>sameSpot(p,pt))?'Remove mark':'Mark spot'
 q('#pin').disabled=q('#route').disabled=!fishingWater(pt)
 q('#clearRoute').hidden=!waypoint
 const html=species.map(b=>'<div><b style="color:'+b.color+'">'+b.name+'</b><br>'+b.depth+' m · '+b.temp+'°C<br>'+b.label+(perk(b.gear)?' ✓':'')+(detail?'<br>'+Math.round(crabStock(b.id,now)*100)+'% stock':'')+'</div>').join('')
 if(q('.spec').innerHTML!==html)q('.spec').innerHTML=html
}
setInterval(paintChart,500)

/* Independent rival fleet: simulated captains use shared stocks and dockside market. */
const rivalKey=key+'.rivals.v1'
const RIVAL_SEASON=1800
const rivalProfiles=[
 ['Mara Quinn','North Star',0x387f9b,'Red king',0,10],
 ['Cal Mercer','Iron Mariner',0xd29137,'Snow',1,19.4],
 ['Nina Cole','Sea Lantern',0x74934c,'Dungeness',2,28.8],
 ['Elias Reed','Kodiak Dawn',0x9b6db5,'Golden king',5,38.2]
]
let rivalSave
try{rivalSave=JSON.parse(localStorage.getItem(rivalKey)||'null')}catch{}
rivalSave=rivalSave||{elapsed:0,records:{},radio:[]}
rivalSave.records=rivalSave.records||{};rivalSave.radio=rivalSave.radio||[]
const rivalSeason=()=>1+Math.floor(rivalSave.elapsed/RIVAL_SEASON)
function seasonRecord(record){
 if(record.season!==rivalSeason()){record.season=rivalSeason();record.seasonEarnings=0}
 return record
}
function recordPlayerSale(total,lbs){
 const p=seasonRecord({...fleet.playerCareer})
 return {...p,earnings:(p.earnings||0)+total,lbs:(p.lbs||0)+lbs,sales:(p.sales||0)+1,seasonEarnings:(p.seasonEarnings||0)+total}
}
function saveRivals(){localStorage.setItem(rivalKey,JSON.stringify(rivalSave))}
const rivalDock=new T.Group();w.add(rivalDock)
block(rivalDock,0x72513d,9,.48,24,5.1,1,40)
for(let j=0;j<5;j++){
 const zz=5.3+j*9.4
 block(rivalDock,0x99734e,1.5,.55,zz,13,1,.95)
 for(let x=-4;x<=8;x+=4)block(rivalDock,0x69523f,x,.1,zz,.38,2.6,.38,post)
}
function rivalVessel(color){
 const g=new T.Group();w.add(g)
 // Tapered steel hull, wheelhouse, open working deck and compact crane.
 const outline=new T.Shape()
 outline.moveTo(-4.8,0);outline.lineTo(-2.8,-1.5);outline.lineTo(3.8,-1.45);outline.lineTo(4.2,-1.1);outline.lineTo(4.2,1.1);outline.lineTo(3.8,1.45);outline.lineTo(-2.8,1.5);outline.closePath()
 const hull=new T.Mesh(new T.ExtrudeGeometry(outline,{depth:1.2,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.12,bevelThickness:.08}),new T.MeshStandardMaterial({color,roughness:.69}))
 hull.rotation.x=-Math.PI/2;hull.position.y=-.25;g.add(hull)
 block(g,0x323a3c,.6,1.04,0,6.2,.17,2.65)
 block(g,0xe0e6e4,-1.95,1.85,0,2.7,1.65,2.2)
 block(g,0x162c39,-2.2,2.25,0,2.45,.55,2.24)
 block(g,color,-1.95,2.75,0,2.9,.23,2.4)
 block(g,steel,-1.2,3.53,.65,.13,1.5,.13,post)
 block(g,white,-1.2,4.2,.65,1.3,.12,.12)
 block(g,black,.3,1.72,-.94,.26,1.4,.26,post)
 const crane=new T.Group();crane.position.set(.3,2.42,-.94);g.add(crane)
 block(crane,0xd4a44d,.94,0,0,1.88,.19,.19)
 const cable=new T.Group();cable.position.set(1.88,0,0);crane.add(cable)
 const line=block(cable,0x353d41,0,-.55,0,.045,1.1,.045)
 const makePot=()=>{
  const p=new T.Group()
  for(const x of [-.44,.44])for(const z of [-.4,.4])block(p,steel,x,0,z,.06,.56,.06)
  for(const y of [-.26,.26]){
   for(const z of [-.4,.4])block(p,steel,0,y,z,.94,.055,.055)
   for(const x of [-.44,.44])block(p,steel,x,y,0,.055,.055,.86)
  }
  const net=new T.Mesh(new T.BoxGeometry(.88,.52,.8),new T.MeshBasicMaterial({color:0x99968b,wireframe:true,transparent:true,opacity:.6}))
  p.add(net);return p
 }
 const payload=makePot();cable.add(payload);payload.position.y=-1.05;payload.visible=false
 const deckPots=Array.from({length:3},(_,i)=>{const p=makePot();p.position.set(2.5,1.36+i*.56,.45);g.add(p);return p})
 function cranePose(kind,p){
  const a=kind==='setting'?p:1-p
  crane.rotation.y=-Math.sin(Math.PI*a*.5)*1.75
  const len=kind?(1.04+Math.max(0,a-.38)*4.3):1.04
  if(line){line.scale.y=len;line.position.y=-len/2}
  payload.position.y=-len;payload.visible=!!kind&&a<.98
 }
 return {g,cranePose,deckPots}
}
const rivals=rivalProfiles.map(([name,ship,color,preference,preferred,berth],i)=>{
 const record=rivalSave.records[ship]||(rivalSave.records[ship]={earnings:0,lbs:0,trips:0,pots:0,best:0,discoveries:0})
 const visual=rivalVessel(color)
 visual.g.position.set(0,0,berth)
 return {id:i+1,name,ship,color,preference,preferred,berth,record,...visual,x:0,z:berth,yaw:0,phase:'berthed',wait:4+i*9,pots:[],lbs:0,count:0,route:[],site:null,known:[]}
})
traffic.forEach((b,i)=>{if(i!==1)b.visible=false})
function rivalSpeak(a,message){
 const entry={at:Math.floor(rivalSave.elapsed),name:a.name,ship:a.ship,message}
 rivalSave.radio.unshift(entry);rivalSave.radio.length=Math.min(24,rivalSave.radio.length)
}
function rivalSafe(x,z){
 return x>=-335&&x<=-145&&Math.abs(z)<=85&&Math.hypot(x-buyers[1].x,z-buyers[1].z)>16&&Math.hypot(x-buyers[2].x,z-buyers[2].z)>13&&
 !ice.some(([i,j,r])=>Math.hypot(i-x,j-z)<r+7)&&!coast.some(([i,j,r])=>Math.hypot(i-x,j-z)<r+7)
}
function rivalLine(a,b){
 const d=Math.hypot(b.x-a.x,b.z-a.z)
 for(let n=1;n<=Math.ceil(d/3);n++){const u=n/Math.ceil(d/3);if(!rivalSafe(a.x+(b.x-a.x)*u,a.z+(b.z-a.z)*u))return false}
 return true
}
function rivalRoute(a,b){
 if(rivalLine(a,b))return [b]
 // Small visibility graph in offshore waters; obstacle-safe detours.
 const nodes=[{x:a.x,z:a.z},b]
 for(let x=-330;x<=-150;x+=15)for(let z=-75;z<=75;z+=15)if(rivalSafe(x,z))nodes.push({x,z})
 const costs=nodes.map(()=>Infinity),prev=nodes.map(()=>-1),seen=new Set();costs[0]=0
 while(true){
  let u=-1,score=Infinity
  for(let i=0;i<nodes.length;i++)if(!seen.has(i)&&costs[i]<Infinity){
   const s=costs[i]+Math.hypot(nodes[i].x-b.x,nodes[i].z-b.z);if(s<score){score=s;u=i}
  }
  if(u<0)break
  if(u===1){const path=[];for(let i=1;i>0;i=prev[i])path.unshift(nodes[i]);return path}
  seen.add(u)
  for(let v=1;v<nodes.length;v++){
   if(seen.has(v))continue
   const dist=Math.hypot(nodes[u].x-nodes[v].x,nodes[u].z-nodes[v].z)
   if(dist>42&&v!==1)continue
   if(costs[u]+dist<costs[v]&&rivalLine(nodes[u],nodes[v])){costs[v]=costs[u]+dist;prev[v]=u}
  }
 }
 return []
}
function rivalFind(a){
 const now=Date.now(),options=[]
 for(const school of grounds(now)){
  for(let k=0;k<9;k++){
   const th=k*2.4+a.id*1.1,x=school.x+Math.cos(th)*school.rx*.55,z=school.z+Math.sin(th)*school.rz*.55
   if(!rivalSafe(x,z)||rivals.some(b=>b!==a&&b.site&&Math.hypot(x-b.site.x,z-b.site.z)<13))continue
   const site=reading(x,z,now)
   if(!site.rich)continue
   const score=school.level*site.activity+(school.id===a.preferred?.16:0)+Math.random()*.23-Math.hypot(x-a.x,z-a.z)*.0006
   options.push({x,z,score,id:site.id})
  }
 }
 options.sort((a,b)=>b.score-a.score)
 for(const choice of options){const route=rivalRoute(a,choice);if(route.length){a.site=choice;a.route=route;return true}}
 return false
}
function rivalBuoy(a,p){
 const g=new T.Group();w.add(g)
 block(g,a.color,0,.05,0,.44,.42,.44,post)
 block(g,white,0,.34,0,.27,.2,.27,post)
 block(g,0xf0dca5,0,.65,0,.045,.53,.045,post)
 g.position.set(p.x,0,p.z);return g
}
function rivalTravel(a,dt,speed=8.5){
 if(!a.route.length)return true
 const p=a.route[0],dx=p.x-a.x,dz=p.z-a.z,d=Math.hypot(dx,dz)
 if(d<.3){a.x=p.x;a.z=p.z;a.route.shift();return !a.route.length}
 const target=Math.atan2(dz,-dx),delta=Math.atan2(Math.sin(target-a.yaw),Math.cos(target-a.yaw))
 a.yaw+=Math.max(-1.6*dt,Math.min(1.6*dt,delta))
 const step=Math.min(d,speed*dt)
 a.x+=dx/d*step;a.z+=dz/d*step
 return false
}
function rivalPhase(a,phase,wait=0){a.phase=phase;a.wait=wait}
function rivalReturn(a){
 a.site=null
 const entry={x:-150,z:-9.4}
 a.route=rivalRoute(a,entry)
 if(!a.route.length){rivalPhase(a,'waiting route',4);return}
 a.route.push({x:-30,z:-9.4},{x:-14,z:a.berth},{x:0,z:a.berth})
 rivalPhase(a,'returning');rivalSpeak(a,'Heading back to our berth with '+a.lbs+' lb in the hold.')
}
function rivalSale(a){
 const record=seasonRecord(a.record),now=Date.now()
 const total=Math.round(a.lbs*rate(now)/100*.96)
 record.earnings+=total;record.lbs+=a.lbs;record.trips++;record.seasonEarnings+=total;record.best=Math.max(record.best,a.lbs)
 if(a.lbs){
  fleet.supply={time:now,discount:Math.min(30,pressure(now)+a.lbs/45)}
  localStorage.setItem(key,JSON.stringify(fleet));showMarket()
 }
 rivalSpeak(a,'Unloaded '+a.lbs+' lb for '+money(total)+'. Home Dock is quoting '+price(rate(now))+'/lb.')
 a.lbs=0;a.count=0;a.pots=[];a.site=null;a.yaw=0;saveRivals()
 rivalPhase(a,'berthed',22+a.id*6)
}
function rivalRetrieve(a){
 const p=a.pots.find(p=>!p.done)
 if(!p){rivalReturn(a);return}
 a.route=rivalRoute(a,p)
 if(!a.route.length){rivalPhase(a,'soaking',3);return}
 rivalPhase(a,'to pot')
}
function updateRivals(dt,t){
 if(document.hidden)return
 dt=Math.min(.2,dt)
 rivalSave.elapsed+=dt
 for(const a of rivals){
  seasonRecord(a.record);a.wait-=dt
  let speed=0,action='',progress=0
  switch(a.phase){
   case 'berthed':
    if(a.wait<=0){a.route=[{x:-14,z:a.berth},{x:-30,z:-9.4},{x:-150,z:-9.4}];rivalPhase(a,'departing');rivalSpeak(a,'Leaving slip '+(a.id+3)+'. Good fishing, captains.')}
    break
   case 'departing':
    speed=8;if(rivalTravel(a,dt,speed)){if(rivalFind(a))rivalPhase(a,'searching');else rivalReturn(a)}break
   case 'searching':
    speed=10;if(rivalTravel(a,dt,speed)){rivalPhase(a,'setting',4);rivalSpeak(a,'Found signs of '+species[a.site.id].name+' crab. Setting gear.');a.record.discoveries++;const other=rivals.find(b=>b!==a&&b.phase!=='berthed');if(other&&Math.random()<.65)rivalSpeak(other,'Copy that, '+a.ship+'. Good luck out there.')}break
   case 'setting':
    action='setting';progress=1-a.wait/4
    if(a.wait<=0){
     const p={x:a.x,z:a.z,time:rivalSave.elapsed,done:false,id:reading(a.x,a.z,Date.now()).id}
     p.buoy=rivalBuoy(a,p);a.pots.push(p)
     if(a.pots.length<3){
      const candidates=[{x:a.x-8,z:a.z+3},{x:a.x+8,z:a.z+4},{x:a.x-5,z:a.z-8},{x:a.x+5,z:a.z-8}]
      const next=candidates.find(p=>rivalSafe(p.x,p.z)&&a.pots.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>5)&&rivalLine(a,p))
      if(next){a.route=[next];rivalPhase(a,'spacing');break}
     }
     rivalPhase(a,'soaking',16)
    }break
   case 'spacing':
    speed=4;if(rivalTravel(a,dt,speed))rivalPhase(a,'setting',4);break
   case 'soaking':
    if(a.wait<=0)rivalRetrieve(a);break
   case 'to pot':
    speed=5;if(rivalTravel(a,dt,speed))rivalPhase(a,'hauling',5);break
   case 'hauling':
    action='hauling';progress=1-a.wait/5
    if(a.wait<=0){
     const p=a.pots.find(p=>!p.done)
     if(p){
      const now=Date.now(),site=reading(p.x,p.z,now),quality=crabStock(site.id,now)*site.activity*(site.rich?1-.25*site.dist:.2)
      const n=Math.max(0,Math.min(9,Math.floor(Math.random()*(2+quality*4)+quality*5)))
      const lot=weigh(n,Math.max(0,holdLimit-a.lbs))
      a.lbs+=lot.lbs;a.count+=lot.count;a.record.pots++
      journal.stocks[site.id]={left:Math.max(0,crabStock(site.id,now)-lot.count/40),time:now};saveLog()
      p.done=true;p.buoy.visible=false;w.remove(p.buoy)
      rivalSpeak(a,lot.lbs>=35?'Good haul! '+lot.count+' crab, '+lot.lbs+' lb.':lot.lbs?'A light pot: '+lot.lbs+' lb.':'Empty gear. Moving on.')
     }
     rivalRetrieve(a)
    }break
   case 'waiting route':if(a.wait<=0)rivalReturn(a);break
   case 'returning':
    speed=9;if(rivalTravel(a,dt,speed))rivalSale(a);break
  }
  a.g.position.x=a.x;a.g.position.z=a.z;ride(a.g,t,a.yaw,speed)
  a.cranePose(action,Math.max(0,Math.min(1,progress)))
  const deployed=a.pots.filter(p=>!p.done).length
  a.deckPots.forEach((p,i)=>p.visible=i<3-deployed-(action==='setting'?1:0))
  for(const p of a.pots)if(!p.done&&p.buoy)p.buoy.position.y=surface(p.x,p.z,t)+.1
 }
 if(Math.floor(rivalSave.elapsed/8)!==rivalTick){rivalTick=Math.floor(rivalSave.elapsed/8);saveRivals()}
}
let rivalTick=-1
function plotRivalRadar(mark,dot,m,scale){
 for(const a of rivals){
  mark(a.x,a.z,String(a.id),'#edb9ff')
  for(const p of a.pots)if(!p.done)dot((p.x-m.position.x)*scale,(p.z-m.position.z)*scale,3,'#dca3ff')
 }
}
function plotRivalChart(circle,textAt){
 for(const a of rivals){
  circle(a,1.7,'#edb9ff');textAt('R'+a.id,a.x,a.z-3,'#edb9ff',3.5)
  for(const p of a.pots)if(!p.done)circle(p,1.4,'#dca3ff',true)
 }
}
const rivalDialog=document.createElement('dialog');rivalDialog.id='rivalDialog';document.body.append(rivalDialog)
rivalDialog.style.cssText='width:min(850px,94vw);max-width:94vw;max-height:85vh;overflow:auto;color:#e9f6ff;background:#092c40;border:1px solid #74bace;border-radius:12px;padding:20px;box-sizing:border-box'
const rivalOffice=document.createElement('button');rivalOffice.textContent='Rival captains & leaderboard';marine.append(rivalOffice)
const radio=document.createElement('button');radio.id='rivalRadio';radio.style.cssText='position:fixed;bottom:68px;left:50%;transform:translateX(-50%);z-index:4;width:min(440px,70vw);text-align:center;background:#092b40ed;color:#e6d5ff;border:1px solid #ad8ecf;font-size:11px;padding:8px 12px;line-height:1.3;white-space:normal'
radio.hidden=true;document.body.append(radio)
function openRivals(){held.clear();if(marine.open)marine.close();renderRivals();rivalDialog.showModal()}
radio.onclick=rivalOffice.onclick=openRivals
function renderRivals(){
 const r=seasonRecord({...fleet.playerCareer}),player={name:'You',ship:fleet.ships[selected]||fleet.ships[0]||'Your fleet',phase:trip?'At sea':'In harbor',record:r,lbs:hold().lbs,id:0}
 const rows=[player,...rivals].sort((a,b)=>(b.record.seasonEarnings||0)-(a.record.seasonEarnings||0)||(b.record.earnings||0)-(a.record.earnings||0))
 const mins=Math.ceil((RIVAL_SEASON-rivalSave.elapsed%RIVAL_SEASON)/60)
 const scroll=rivalDialog.scrollTop, tableScroll=rivalDialog.querySelector('.rivalTable')?.scrollLeft||0
 rivalDialog.innerHTML='<button id="closeRival" style="position:sticky;top:0;float:right;z-index:2;padding:7px 12px">Close</button><small style="color:#a6d8e7">PORT ALDER FISHING FLEET</small><h2 style="margin:8px 0">Season '+rivalSeason()+' leaderboard</h2><p style="font-size:12px">Ranked by landed catch revenue • Season ends in '+mins+' min of active play • Shared market '+price(rate(Date.now()))+'/lb</p><div class="rivalTable" style="overflow:auto"><table style="width:100%;min-width:650px;border-collapse:collapse;text-align:left;font-size:12px"><thead><tr style="color:#a5d8e7"><th style="min-width:140px">Rank / Captain</th><th>Status</th><th>Hold</th><th>Season earnings</th><th>Lifetime earnings</th><th>Lifetime lb</th><th>Trips*</th></tr></thead><tbody>'+rows.map((a,i)=>'<tr style="border-top:1px solid #386076;'+(a.id===0?'color:#ffda77':'')+'"><td style="padding:9px 4px"><b>'+ (i+1)+'. '+a.name+'</b><br>'+ (a.id===0?'Your fleet':a.ship+' · R'+a.id)+'</td><td>'+a.phase+'</td><td>'+a.lbs+' lb</td><td>'+money(a.record.seasonEarnings||0)+'</td><td>'+money(a.record.earnings||0)+'</td><td>'+(a.record.lbs||0)+'</td><td>'+(a.record.trips||a.record.sales||0)+'</td></tr>').join('')+'</tbody></table></div><p style="font-size:11px;color:#a6d8e7">*Rival completed trips; your completed sales. Career records begin with this update.</p><h3>Captain profiles</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px">'+rivals.map(a=>'<article style="border:1px solid #486578;border-radius:7px;padding:9px"><b>'+a.name+'</b><br><span style="color:#dcbafa">F/V '+a.ship+'</span><br>Preferred species: '+a.preference+'<br>Pots hauled: '+a.record.pots+'<br>Best trip: '+a.record.best+' lb<br>Grounds located: '+a.record.discoveries+'</article>').join('')+'</div><h3>VHF channel 16</h3><div style="max-height:160px;overflow:auto;font-size:12px;line-height:1.5">'+(rivalSave.radio.map(e=>'<div style="padding:4px;border-bottom:1px solid #28495b"><b style="color:#dcbafa">'+e.ship+' · '+e.name+'</b> — '+e.message+'</div>').join('')||'Listening for captains…')+'</div>'
 rivalDialog.scrollTop=scroll;rivalDialog.querySelector('.rivalTable').scrollLeft=tableScroll
 rivalDialog.querySelector('#closeRival').onclick=()=>rivalDialog.close()
}
setInterval(()=>{
 radio.hidden=!trip
 if(trip){const e=rivalSave.radio[0];radio.textContent=e?'VHF · '+e.ship+': '+e.message:'VHF · Listening to rival captains';}
 if(rivalDialog.open)renderRivals()
},1500)
