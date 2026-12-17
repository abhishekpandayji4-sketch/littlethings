let audioCtx,fx=false,renderer,stopWorld=()=>{},wheel=null
function chime(kind='tap'){
 try{soundNotes(kind)}catch{fx=false}
}
function soundNotes(kind){
 if(!fx||!audioCtx)return
 const notes={soft:[392,493.88],joy:[659,830,988],tap:[880],rest:[523,392],food:[587,784],turn:[523,659],end:[523,659,784,988,1046]}
 const t=audioCtx.currentTime
 for(const [i,n] of (notes[kind]||notes.tap).entries()){
  let o=audioCtx.createOscillator(),g=audioCtx.createGain(),start=t+i*.112
  o.type='sine';o.frequency.setValueAtTime(n*1.035,start);o.frequency.exponentialRampToValueAtTime(n,start+.052)
  g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(.054,start+.016);g.gain.exponentialRampToValueAtTime(.0001,start+.46)
  o.connect(g);g.connect(audioCtx.destination);o.start(start);o.stop(start+.5)
 }
}
function toggleSound(){
 try{
  audioCtx??=new (window.AudioContext||window.webkitAudioContext)()
  fx=!fx;audioCtx.resume();chime('joy')
  const button=el('sound');button.setAttribute('aria-pressed',String(fx));button.setAttribute('aria-label',fx?'Mute sounds':'Turn on sounds');notify(fx?'Sounds on':'Sounds off')
 }catch{notify('Sound is unavailable here.')}
}
function react(s,p,active){
 const tray=el('reaction')
 let kind='soft',face=p.art,msg=''
 if(active){
  if(/nothing|no change|not sure|usual|depends/.test(s.toLowerCase())){face=43;msg='That’s okay.'}
  else if(/avoid|rather I|too much|slowly/.test(p.title)){kind='rest';face=47;msg='I’ll respect that.'}
  else if(/i’d like a few ideas/i.test(s)){kind='food';face=34;msg='Maybe soup, fruit or a familiar meal you enjoy?'}
  else if(/give me space|wait for me|time offline|quiet room|myself/i.test(s)){kind='rest';face=42;msg='A little room to breathe.'}
  else if(/pain|cramp|low energy|little low|sore|sick|headache|heavy|bloat|irritat|temper|worry|feeling low/i.test(s)){face=21;msg='That sounds hard.'}
  else if(/sleep|nap|quiet|alone|tired|blanket|space|rest up|lying down/i.test(s)){kind='rest';face=24;msg='Time to rest.'}
  else if(/drink|meal|rice|soup|fruit|snack|food|sweet|tea or|salty|dinner/i.test(s)){kind='food';face=/tea or|drink/.test(s)?27:20;msg='Good to know.'}
  else if(/let me vent|no pressure|listen|check in the next day/i.test(s)){face=17;msg='I hear you.'}
  else if(/not sure|changes|depends|nothing|usual|no change/i.test(s)){face=43;msg='That’s okay.'}
  else if(/happy|lighter|cheerful|calmer|less pain|energy|funny|active|relieved/i.test(s)){kind='joy';face=37;msg='A little bright spot.'}
  else {face=26;msg='Thanks for telling me.'}
 }
 if(tray)tray.textContent=msg
 animateSticker(face);chime(active?kind:'tap')
}
function mountWorld(items,start=0,single=false){
 const host=el(single?'toyStage':'stage'),box=el('selection'),dots=el('dots'),T=window.THREE
 let pos=start,target=start,drag=null,frame,dead=false,scene,camera,groups=[],meshes=[],mats=[],fallback=false
 const count=items.length,wrap=x=>(x%count+count)%count
 function update(){
  if(single)return
  const item=items[wrap(target)]
  box.innerHTML='<h2>'+item.title+'</h2><p>'+item.sub+'</p>'+main(item.go,item.action)
  dots.innerHTML=items.map((v,i)=>btn('<span></span>','jump:'+i,'pip','aria-label="'+escapeText(v.title)+'" aria-pressed="'+(i===wrap(target))+'"')).join('')
  if(fallback)host.innerHTML='<img alt="" src="art/'+item.art+'.webp">'
 }
 function turn(n){target+=n;update();chime('turn');if(state.still||fallback)pos=target;if(!fallback)render(performance.now())}
 wheel={turn,jump(i){let n=i-wrap(target);if(Math.abs(n)>count/2)n-=Math.sign(n)*count;turn(n)}}
 if(!single)host.onpointerdown=e=>{drag=e.clientX;host.setPointerCapture(e.pointerId)}
 if(!single)host.onpointerup=e=>{if(drag===null)return;const diff=e.clientX-drag;drag=null
  if(Math.abs(diff)>28)turn(diff<0?1:-1)
  else{const b=host.getBoundingClientRect(),x=(e.clientX-b.left)/b.width;if(x<.27)turn(-1);else if(x>.73)turn(1);else box.querySelector('button').click()}}
 host.onpointercancel=()=>drag=null
 function keys(e){if(dlg.open||e.target.tagName==='SELECT')return;if(e.key==='ArrowLeft')turn(-1);if(e.key==='ArrowRight')turn(1)}
 if(!single)document.addEventListener('keydown',keys)
 stopWorld=()=>{dead=true;wheel=null;document.removeEventListener('keydown',keys);if(frame)cancelAnimationFrame(frame);for(const m of [...meshes,...mats])m.dispose();stopWorld=()=>{}}
 try{renderer??=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'})}
 catch{fallback=true;update();return}
 const r=renderer
 function useSticker(){
  if(dead)return
  stopWorld()
  host.classList.remove('loaded')
  if(!single){
   host.replaceChildren()
   fallback=true
   update()
  }
 }
 if(single){
  r.domElement.addEventListener('webglcontextlost',useSticker,{once:true})
  const clearScene=stopWorld
  stopWorld=()=>{r.domElement.removeEventListener('webglcontextlost',useSticker);clearScene()}
 }
 host.replaceChildren(r.domElement);scene=new T.Scene();camera=new T.PerspectiveCamera(34,1,.1,60);camera.position.set(0,1.9,8);camera.lookAt(0,0,0)
 scene.add(new T.HemisphereLight(0xfff6ff,0xf1b1d7,2.1))
 for(const [x,y,z,c,w] of [[4,7,4,0xffefd5,2.1],[-4,3,-4,0xf1d5ff,2.6]]){const l=new T.DirectionalLight(c,w);l.position.set(x,y,z);scene.add(l)}
 function geo(g){meshes.push(g);return g}
 const sphere=geo(new T.SphereGeometry(1,22,14)),disk=geo(new T.CylinderGeometry(1,1,.24,64)),ring=geo(new T.TorusGeometry(1,.048,10,64))
 const materials=new Map()
 function obj(parent,g,c,x,y,z,a,b=a,d=a){
  if(!materials.has(c)){const mat=new T.MeshStandardMaterial({color:c,roughness:.29});materials.set(c,mat);mats.push(mat)}
  const m=new T.Mesh(g,materials.get(c));m.position.set(x,y,z);m.scale.set(a,b,d);parent.add(m);return m
 }
 const cache=new Map();let portrait,tilt=0,popAt=-10000;const plane=geo(new T.PlaneGeometry(1,1)),tex=new T.TextureLoader()
 const colors=[0xb799ff,0xff8fb4,0x87ddbb,0xffca64,0xfa9a83,0x89c9ff,0xe88dc3]
 function texture(art){
  if(cache.has(art))return cache.get(art)
  const map=tex.load('art/'+art+'.webp',()=>{
   if(dead||single&&portrait?.material.map!==map)return
   if(single)host.classList.add('loaded')
   render(performance.now())
  },undefined,()=>{if(single&&!dead&&portrait?.material.map===map)host.classList.remove('loaded')})
  map.colorSpace=T.SRGBColorSpace
  if(single&&cache.size>=3){
   const oldest=cache.keys().next().value
   cache.get(oldest).dispose()
   cache.delete(oldest)
  }
  cache.set(art,map);return map
 }
 function make(i){
  let root=new T.Group(),c=colors[single?prompts[cur].section:i%7],white=0xfff6fa,gold=0xffcc74
  scene.add(root)
  const ball=(...args)=>obj(root,sphere,...args)
  obj(root,disk,c,0,-1.22,0,1.65,1.55,1.65)
  obj(root,disk,white,0,-1.01,0,1.57,.43,1.57)
  obj(root,ring,gold,0,-1.27,0,1.64).rotation.x=Math.PI/2
  for(let k=0;k<16;k++){let a=k*Math.PI/8;ball(k%2?white:c,Math.sin(a)*1.33,-1.44,Math.cos(a)*1.33,.33,.23,.33)}
  for(let j=0;j<3;j++)obj(root,ring,[c,white,gold][j],0,.09,-.54,1.49-j*.105).rotation.x=-.05
  for(let s of [-1,1]){
   for(let j=0;j<4;j++)ball(white,s*(1.26-.21*j),-.76,-.5+j*.12,.31,.27+(j%2)*.14,.32)
   for(let j=0;j<5;j++){let a=j*Math.PI*.4;ball(c,s*1.21+.17*Math.sin(a),-.68+.17*Math.cos(a),.52,.127)}
   ball(gold,s*1.21,-.68,.64,.12)
  }
  const t=texture(items[i].art)
  const mat=new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.06,side:T.DoubleSide});mats.push(mat)
  const m=new T.Mesh(plane,mat);if(single)portrait=m;m.scale.setScalar(single?2.44:2.22);m.position.set(0,.17,.18);m.rotation.x=-.14;root.add(m)
  for(let j=0;j<8;j++){let a=j*2.4;ball(j%2?gold:white,Math.cos(a)*1.68,.42+Math.sin(a)*1.36,Math.cos(j)*.42,.055+j%3*.024)}
  return root
 }
 let width=0,height=0
 function render(t){
  if(dead)return
  if(frame)cancelAnimationFrame(frame)
  if(width!==host.clientWidth||height!==host.clientHeight){width=host.clientWidth;height=host.clientHeight;if(!width||!height)return;r.setPixelRatio(Math.min(1.7,devicePixelRatio));r.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix()}
  pos+=state.still?target-pos:(target-pos)*.105
  if(Math.abs(target-pos)<.001)pos=target
  let seconds=state.still?0:t*.001
  if(single){
   const f=Math.max(0,1-(t-popAt)/640)
   portrait.rotation.z=state.still?0:Math.sin(f*Math.PI*2)*f*.17
   portrait.scale.setScalar(2.44+(state.still?0:Math.sin(f*Math.PI)*.24))
  }
  for(const [j,g] of groups.entries()){
   let d=(j-pos)%count;if(d>count/2)d-=count;if(d< -count/2)d+=count
   let a=Math.abs(d),step=Math.min(4.45,camera.aspect*2.15)
   g.visible=a<2.7
   g.position.set(d*step,.05+.082*Math.sin(seconds*1.85+j),-a*2.85)
   g.rotation.y=-Math.sign(d)*Math.min(.83,a*.65)+.12*Math.sin(seconds*1.35+j)
   if(single)g.rotation.y+=state.still?0:tilt
   g.scale.setScalar(Math.max(.32,1-a*.225)*Math.min(1.12,camera.aspect*.93))
  }
  try{r.render(scene,camera)}catch(error){
   if(!single)throw error
   useSticker();return
  }
  if(!state.still)frame=requestAnimationFrame(render)
 }
 groups=items.map((_,i)=>make(i))
 if(single){
  wheel.expression=i=>{
   if(dead)return
   try{
    const map=texture(i)
    host.classList.toggle('loaded',!!map.image)
    portrait.material.map=map;portrait.material.needsUpdate=true;popAt=performance.now();render(popAt)
   }catch{useSticker()}
  }
  host.onpointermove=e=>{let b=host.getBoundingClientRect();tilt=((e.clientX-b.left)/b.width-.5)*.5}
  host.onpointerleave=()=>tilt=0
 }
 const resize=()=>render(performance.now());window.addEventListener('resize',resize)
 const cleanup=stopWorld;stopWorld=()=>{window.removeEventListener('resize',resize);cleanup();for(const map of cache.values())map.dispose();cache.clear()}
 update();render(performance.now())
}
