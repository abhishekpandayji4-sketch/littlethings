'use strict'
const el=id=>document.getElementById(id),app=el('app'),dlg=el('dlg'),key='littleJournalV2'
const emptyGuide=()=>({answers:{},cursor:0,seen:[],positions:{},oldStickers:[]})
const blank=()=>({guide:emptyGuide(),entries:[],active:null,dark:false,still:matchMedia('(prefers-reduced-motion: reduce)').matches,shareMode:null,liveId:'',editKey:''})
let state=blank(),persist=false,old=false,screen='',draft=null,month,slot='start',cur=0,editing=false,chosen=[],noticeTimer,reading=null
try{old=!!localStorage.getItem('littleThings1');const saved=localStorage.getItem(key);if(saved){state=JSON.parse(saved);persist=true}}catch{}
state.guide??=emptyGuide();state.shareMode??=null;state.liveId??='';state.editKey??=''
for(const e of state.entries){
 if(e.version===6)continue
 const source=e.version===5?friendQuestions:e.version===4?priorQuestions:e.version===3?previousPhases:earlier
 e.previous??=[]
 for(const [i,a] of Object.entries(e.answers||{})){
  if(!a.picks.length&&!Object.values(a).some(x=>typeof x==='string'&&x.trim()))continue
  const old=source[i]
  e.previous.push({title:Array.isArray(old)?old[0]:old?.title||old||'Earlier answer',answer:a})
 }
 const earned=(e.seen||[]).map(i=>e.version===5?friendQuestions[i]?.[1]:e.version===3?previousPhases[i]?.art:[1,2,29,3,4,5,6,28,8,9,10,11,7,12,13,14,15,26,25,20,16,17,18,21,19,22,23][i])
 state.guide.oldStickers=[...new Set([...state.guide.oldStickers,...(e.oldStickers||[]),...earned.filter(Number.isInteger)])]
 for(const k of ['answers','seen','oldStickers','positions','cursor'])delete e[k]
 e.version=6
}
const record=()=>state.entries.find(e=>e.id===state.active)
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(label,act,cl='',extra='')=>'<button type="button" data-act="'+act+'" class="'+cl+'" '+extra+'>'+label+'</button>'
const main=(s,a)=>btn(s,a,'primary'),link=(s,a)=>btn(s,a,'link'),title=(h,p='')=>'<h1 tabindex="-1">'+h+'</h1>'+(p?'<p>'+p+'</p>':'')
const art=i=>'<div class="art"><img id="face" src="art/'+i+'.webp" alt=""><span class="spark">✦</span><span class="spark">✦</span></div>'
const input=(label,k,v='',rows=2)=>'<label>'+label+'<textarea rows="'+rows+'" maxlength="1800" data-field="'+k+'" placeholder="In my own words…">'+escapeText(v)+'</textarea></label>'
const check=(s,k,on)=>'<label class="check"><input type="checkbox" data-check="'+k+'" '+(on?'checked':'')+'>'+s+'</label>'
function notify(t){el('notice').textContent=t;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el('notice').textContent='',3200)}
function save(){try{if(persist)localStorage.setItem(key,JSON.stringify(state))}catch{persist=false;notify('Saving failed. Keep this tab open.')}}
function theme(){document.body.classList.toggle('dark',state.dark);document.body.classList.toggle('still',state.still)}
function stop(){if(reading){reading=null;window.speechSynthesis?.cancel()}if(el('listen'))el('listen').textContent='▷ Read aloud'}
function ambiance(i){
 const box=app.querySelector('.art')
 if(!box)return
 const layer=document.createElement('div');layer.className='drops'+([8,9,10].includes(i)?' rain':'');layer.ariaHidden='true'
 for(let j=0;j<12;j++){
  const node=document.createElement('span')
  node.textContent=[8,9,10].includes(i)?'':i>=16?'♡':'✦'
  node.style.cssText='left:'+(j%2?82+Math.random()*14:Math.random()*14)+'%;top:'+(15+Math.random()*74)+'%;animation-delay:-'+Math.random()*4+'s'
  layer.append(node)
 }
 box.append(layer)
}
function show(page,html,i=null){
 document.querySelector('.crossing')?.remove();stopWorld();stop();screen=page;document.body.dataset.page=page;document.body.dataset.phase=page==='question'?prompts[cur].section:'';theme();if(dlg.open)dlg.close()
 const p='<section class="paper">'+html+'</section>'
 app.innerHTML=i===null?p:'<div class="frame '+(page==='home'?'welcome':'')+'">'+art(i)+p+'</div>'
 if(i!==null)ambiance(i)
 scrollTo(0,0);app.querySelector('h1')?.focus({preventScroll:true})
}
function popup(h,html){stop();dlg.innerHTML='<h2>'+h+'</h2>'+html+'<div>'+link('Close','close')+'</div>';if(!dlg.open)dlg.showModal()}
function animateSticker(i){
 let f=el('face');if(!f)return
 if(i!=null){f.src='art/'+i+'.webp';wheel?.expression?.(i)}
 if(!state.still)f.animate([{transform:'rotate(0)'},{transform:'translateY(-6px) rotate(-5deg)'},{transform:'rotate(3deg)'},{transform:'rotate(0)'}],{duration:540,easing:'ease-out'})
}
function speak(){
 if(reading)return stop()
 const synth=window.speechSynthesis
 if(!synth||!window.SpeechSynthesisUtterance)return notify('Read aloud is unavailable on this device.')
 const u=new SpeechSynthesisUtterance((app.querySelector('.phasehint')?.textContent||'')+' '+app.querySelector('h1').textContent+' '+app.querySelector('p').textContent)
 u.lang='en';u.rate=.94
 const local=synth.getVoices().find(v=>v.localService&&v.lang.startsWith('en'))
 if(local)u.voice=local
 reading=u;el('listen').textContent='Stop reading'
 u.onend=()=>{if(reading===u)stop()};u.onerror=()=>{if(reading===u){stop();notify('Voice unavailable. Check your device speech settings.')}};synth.speak(u);animateSticker()
}
const listen=()=>window.speechSynthesis&&window.SpeechSynthesisUtterance?btn('▷ Read aloud','listen','speak','id="listen"'):''
const fbConfig={projectId:'littlethings-8f545',apiKey:'AIzaSyBUXAxwYHOT8kT21qjooB-X7tQfV60mZYw'}
let includeDatesInSubmit=true,sendingFirebase=false,liveTimer=null,liveInFlight=false,liveQueued=false,liveSynced=false,liveDirty=false,liveBadgeText='● Live'
function genId(){
 if(globalThis.crypto?.randomUUID)return crypto.randomUUID().replaceAll('-','')
 return Date.now().toString(36)+Math.random().toString(36).slice(2,12)
}
function setLiveBadge(text){
 if(text)liveBadgeText=text
 const b=el('livePill')
 if(!b)return
 const on=state.shareMode==='live'
 b.hidden=!on
 if(on)b.textContent=liveBadgeText
}
function hasAnyData(){return answeredIds().length>0||state.entries.some(x=>x.start||Object.keys(x.days||{}).length)}
function markLiveDirty(immediate=false){
 if(state.shareMode!=='live')return
 liveDirty=true
 clearTimeout(liveTimer)
 if(immediate)flushLiveSync()
 else liveTimer=setTimeout(()=>flushLiveSync(),800)
}
async function flushLiveSync(useKeepalive=false){
 if(state.shareMode!=='live')return
 clearTimeout(liveTimer)
 const data=submissionData(true)
 if(!data.entries.length&&!data.answers.length&&!liveSynced){liveDirty=false;return}
 state.liveId||='live_'+genId()
 state.editKey||=genId()
 save()
 const payload={submittedAt:new Date().toISOString(),editKey:state.editKey,entries:data.entries,answers:data.answers,summaryText:data.summaryText,counts:data.counts}
 const body=JSON.stringify({fields:toFirestoreFields(payload)})
 const url='https://firestore.googleapis.com/v1/projects/'+fbConfig.projectId+'/databases/(default)/documents/responses/'+encodeURIComponent(state.liveId)+'?key='+encodeURIComponent(fbConfig.apiKey)
 if(useKeepalive){
  if(body.length<60000){
   liveDirty=false
   try{fetch(url,{method:'PATCH',headers:{'Content-Type':'application/json'},body,keepalive:true})}catch{}
  }
  return
 }
 if(liveInFlight){liveQueued=true;return}
 liveInFlight=true
 liveDirty=false
 setLiveBadge('● Syncing…')
 try{
  const res=await fetch(url,{method:'PATCH',headers:{'Content-Type':'application/json'},body})
  if(!res.ok){
   let detail=''
   try{detail=(await res.text()).slice(0,120)}catch{}
   throw new Error('HTTP '+res.status+(detail?' — '+detail:''))
  }
  liveSynced=true
  setLiveBadge('● Synced')
 }catch(err){
  liveDirty=true
  setLiveBadge('● Sync retry')
  notify('Live sync failed ('+(err?.message||'offline')+'). Saved on device.')
 }finally{
  liveInFlight=false
  if(liveQueued){liveQueued=false;flushLiveSync()}
 }
}
function setShareMode(mode){
 state.shareMode=mode
 if(mode==='live'){
  state.liveId||='live_'+genId()
  state.editKey||=genId()
  liveBadgeText='● Live'
 }else{
  clearTimeout(liveTimer);liveDirty=false
 }
 save();setLiveBadge()
 if(mode==='live'&&hasAnyData())markLiveDirty(true)
}
function askConsent(nextAct){
 stop()
 const html='<p>Before you begin: all period dates, day notes, and answers you enter can be sent to my side (saved in my Firebase database as you fill them in) so I can see and understand them—or kept private on your phone until you tap <b>Send now</b>.</p><p>You can turn live sharing off anytime in Settings.</p><div class="row" style="margin-top:12px">'+main('Allow live sharing as I answer','consentLive:'+nextAct)+btn('Keep private until I send','consentManual:'+nextAct)+'</div>'
 dlg.innerHTML='<h2>Before we start</h2>'+html+'<div>'+link('Close','close')+'</div>'
 if(!dlg.open)dlg.showModal()
}
function toFirestoreValue(v){
 if(v===null||v===undefined)return {nullValue:null}
 if(typeof v==='boolean')return {booleanValue:v}
 if(typeof v==='number')return Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v}
 if(typeof v==='string')return {stringValue:v}
 if(Array.isArray(v))return {arrayValue:v.length?{values:v.map(toFirestoreValue)}:{}}
 return {mapValue:Object.keys(v).length?{fields:toFirestoreFields(v)}:{}}
}
function toFirestoreFields(obj){
 const out={}
 for(const [k,v] of Object.entries(obj))out[k]=toFirestoreValue(v)
 return out
}
const privacy='<p>I made this to understand what your periods feel like and how to support you.</p><p>If you choose <b>Allow live sharing</b>, your saved period dates, day notes, and answers update my Firebase database as you enter them. If you choose <b>Keep private</b>, nothing leaves your device unless you tap <b>Review &amp; send</b> → <b>Send now</b>. You can switch modes anytime in Settings.</p>'
const storageInfo=()=>check('Save on this browser','save',persist)+'<small>'+(persist?'Anyone with access to this browser profile may read your journal. Turning this off removes its saved copy.':'Only in this tab. Refreshing or closing it clears unsaved entries.')+'</small>'
function settings(){popup('Your settings',check('Share answers live to Firebase as I fill them in','liveShare',state.shareMode==='live')+'<small>When on, your saved period dates, day notes, and answers sync automatically to my Firebase database. Turn off anytime to keep changes local.</small>'+storageInfo()+check('Reduce movement','motion',state.still)+check('Night colours','night',state.dark)+privacy+(old?'<p>A saved copy from the old questionnaire is still on this browser.</p>'+btn('Download old answers','legacy'):'')+link('Delete everything','erase'))}
function consentStatusBox(){
 if(state.shareMode==='live')return '<div class="soft" id="consentBox"><b>● Sharing live with me</b><small>Your saved dates, day notes, and answers update my Firebase database automatically as you fill them in. '+link('Turn off','setShare:manual')+'</small></div>'
 if(state.shareMode==='manual')return '<div class="soft" id="consentBox"><b>Private until you send</b><small>Nothing is sent automatically. Only what you submit via <b>Review &amp; send</b> goes to Firebase. '+link('Allow live sharing','setShare:live')+'</small></div>'
 return '<div class="soft" id="consentBox"><b>Before you begin</b><small>All dates, day notes, and answers you enter can update my Firebase database automatically so I can see them—or stay private on your phone until you tap Send now.</small><div class="row" style="margin-top:8px">'+btn('Allow live sharing','setShare:live','primary')+btn('Keep private for now','setShare:manual')+'</div></div>'
}
function home(){
 setLiveBadge()
 show('home','<div class="tag">MY PERIOD JOURNAL</div>'+title('Your period,<br><em>in your words.</em>','I’m glad we’re friends. Since we only talk online, I can’t always tell when you’d like to chat or when you need space. This is a place to put that into words.')+'<p>Add any periods you remember. You only answer once, no matter how many dates you add.</p>'+consentStatusBox()+'<div class="row">'+main(record()?'Continue questions':'Add a period',record()?'resume':'new')+btn(record()?'Add periods':'Skip dates',record()?'new':'undated')+'</div><div class="actions">'+link('How to add periods','new')+link('Who sees this?','privacy')+listen()+'</div>'+storageInfo(),0)
}
function pause(){popup('Take your time','<img style="display:block;width:130px;margin:auto" src="art/24.webp" alt="">'+storageInfo()+'<p>Finish saving any open date changes before leaving.</p>'+main('Resume','close'))}
const pad=n=>String(n).padStart(2,'0')
const iso=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
const today=()=>iso(new Date()),date=s=>new Date(s+'T12:00:00')
const pretty=s=>date(s).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
const label=e=>e.start?(e.approx?'Around ':'')+pretty(e.start)+' – '+(e.ongoing?'ongoing':e.end?pretty(e.end):'end unknown'):'Undated reflection '+e.number
function newEntry(){return {version:6,id:Date.now(),number:Math.max(0,...state.entries.map(e=>e.number))+1,start:'',end:'',ongoing:false,unknown:false,approx:false}}
function tutorial(){
 show('guide','<div class="tag">ADDING PAST PERIODS</div>'+title('Start with one period.','Try to add your last 4 or 5 periods. If you only remember one, that’s enough.')+
 '<ol class="steps"><li><b>Pick the first day you bled.</b><small>Start with your most recent period. Choose the month and year, then tap the day.</small></li><li><b>Pick the last day you bled.</b><small>Choose “Still bleeding” or “I don’t remember” if needed.</small></li><li><b>Save it. Then go back one period.</b><small>Tap “Add an earlier period” and repeat. Skip any months you don’t remember.</small></li></ol>'+
 '<div class="sample"><b>Example</b><p>If you bled from 6 May to 10 May, tap 6 May first, then 10 May. Save it. Now add the period before that, if you remember it.</p></div>'+
 '<div class="row">'+main('Pick my first date','beginDates')+link('I don’t remember any dates','undated')+'</div>'+storageInfo(),0)
}
function calendar(e=null,older=false){
 draft=e?structuredClone(e):newEntry();slot='start'
 const earliest=state.entries.map(x=>x.start).filter(Boolean).sort()[0]
 month=date((draft.start||(older&&earliest)||today()).slice(0,7)+'-01')
 if(older&&earliest)month.setMonth(month.getMonth()-1)
 drawDates()
}
function last(e){return e.ongoing?today():e.end||e.start}
function conflict(d){return state.entries.some(e=>e.start&&draft.id!==e.id&&d>=e.start&&d<=last(e))}
function drawDates(){
 const d=draft,now=today(),y=month.getFullYear(),m=month.getMonth(),first=slot==='start'
 const count=state.entries.filter(x=>x.start&&x.id!==d.id).length
 let h='<div class="tag">'+(state.entries.some(x=>x.id===d.id)?'EDIT PERIOD':count+' PERIOD'+(count===1?'':'S')+' SAVED')+' · STEP '+(first?1:2)+' OF 2</div>'
 h+=first?title('When did your period start?','Tap the first day you bled. If you’re unsure, choose your best guess.'):title('When did it end?','Tap the last day you bled, even if it was in the next month.')
 if(!first)h+='<div class="spread"><b>Started '+pretty(d.start)+'</b>'+link('Change start','changeStart')+'</div>'
 const options=(list,val)=>list.map((label,i)=>'<option value="'+i+'" '+(i===val?'selected':'')+'>'+label+'</option>').join('')
 const maxYear=Number(now.slice(0,4)),years=Array.from({length:Math.max(80,maxYear-y+1)},(_,i)=>maxYear-i)
 h+='<div class="months">'+btn('Prev','prevMonth','','aria-label="Previous month" '+(!first&&iso(month).slice(0,7)<=d.start.slice(0,7)?'disabled':''))+'<select id="month" aria-label="Month">'+options(Array.from({length:12},(_,i)=>new Date(2020,i,1).toLocaleDateString('en-GB',{month:'long'})),m)+'</select><select id="year" aria-label="Year">'+options(years,maxYear-y)+'</select>'+btn('Next','nextMonth','','aria-label="Next month" '+(iso(month).slice(0,7)>=now.slice(0,7)?'disabled':''))+'</div>'
 h+='<div class="cal">'+['M','T','W','T','F','S','S'].map(x=>'<small>'+x+'</small>').join('')+'<span></span>'.repeat((month.getDay()+6)%7)
 for(let n=1;n<=new Date(y,m+1,0).getDate();n++){
  const day=iso(new Date(y,m,n)),prev=conflict(day),locked=day>now||prev||(!first&&day<d.start)
  h+=btn(n,'day:'+day,[(day===d.start||day===d.end)?'edge':prev?'logged':'',day===now?'today':''].join(' '),'aria-label="'+pretty(day)+(prev?' already logged':'')+'" '+(locked?'disabled':''))
 }
 h+='</div>'
 if(first)h+=check('These dates are a guess','approx',d.approx)+(state.entries.some(x=>x.id===d.id)?'':link('Skip dates','undated'))
 else h+='<div class="row">'+btn('Still bleeding','ongoing')+btn('I don’t remember','unknown')+'</div>'
 h+='<div class="actions">'+link('How to add periods','helpDates')+link('Cancel','journal')+'</div>'
 show('dates',h,0)
}
function selectDay(day){
 if(slot==='start'){
  draft.start=day;draft.end='';draft.ongoing=draft.unknown=false;slot='end';drawDates()
 }else{draft.end=day;draft.unknown=draft.ongoing=false;confirmDates()}
}
function changeSlot(k){slot=k;month=date((draft[k]||draft.start).slice(0,7)+'-01');drawDates()}
function confirmDates(){
 const err=validate(draft)
 show('confirm','<div class="tag">CHECK YOUR DATES</div>'+title('Does this look right?')+
 '<div class="spread item">First day<b>'+pretty(draft.start)+'</b>'+link('Edit start','changeStart')+'</div><div class="spread item">Last day<b>'+(draft.ongoing?'Still bleeding':draft.unknown?'Not sure':pretty(draft.end))+'</b>'+link('Edit end','changeEnd')+'</div>'+
 check('These dates are a guess','approx',draft.approx)+(err?'<p role="alert" id="error">'+err+'</p>':'')+'<div class="row">'+(err?btn('Choose new dates','changeStart'):main('Save period','dates'))+link('Cancel','journal')+'</div>',0)
}
function savedPeriods(){
 const list=state.entries.filter(x=>x.start).sort((a,b)=>b.start.localeCompare(a.start))
 const n=list.length
 show('saved','<div class="tag">PERIOD HISTORY</div>'+title(n+' period'+(n===1?'':'s')+' saved',n<4?'Remember another one? Add the one before it. You can stop here, too.':'You can finish now or add any others you remember.')+
 '<div class="periodlist">'+list.map(x=>btn(label(x)+'<small>Edit</small>','datesOf:'+x.id,'wide')).join('')+'</div><div class="actions">'+btn('Add an earlier period','older')+main('Done adding dates','chooseEntry')+'</div>'+storageInfo(),30)
}
function chooseEntry(){
 const list=state.entries.filter(x=>x.start).sort((a,b)=>b.start.localeCompare(a.start))
 if(list.length===1){state.active=list[0].id;save();overview();return}
 chooser('choose','Your periods','Every date opens the same questions and keeps your place.',list.map((e,i)=>({title:label(e),sub:i===0?'Most recent period':'Earlier period',go:'Open questions',action:'open:'+e.id,art:[32,37,40,46,38][i%5]})),link('Add another period','older'))
}
function validate(d){
 if(!d.start)return 'Choose a first day or continue without dates.'
 if(d.start<'1000-01-01'||d.end&&d.end<'1000-01-01')return 'Check the year you entered.'
 if(d.start>today()||d.end>today())return 'Dates must be today or earlier.'
 if(!d.end&&!d.ongoing&&!d.unknown)return 'Add the last day or choose one of the end options.'
 if(d.end&&d.end<d.start)return 'The end can’t come before the start.'
 if(state.entries.some(e=>e.start&&e.id!==d.id&&d.start<=last(e)&&last(d)>=e.start))return 'These dates overlap another entry. Edit that entry or choose a different range.'
 return ''
}
function commit(d){
 let previous=state.entries.findIndex(e=>e.id===d.id);state.active=d.id
 if(previous>=0)state.entries[previous]=d;else state.entries.unshift(d)
 draft=null;save();if(d.start)markLiveDirty(true);if(d.start)savedPeriods();else overview()
}
let noteKey=''
function daynotes(e,controls=true){
 return Object.keys(e.days||{}).sort().map(day=>'<div class="daynote"><b>'+pretty(day)+'</b><p>'+escapeText(e.days[day])+'</p>'+(controls?btn('Edit note','note:'+day)+link('Remove note','forget:'+day):'')+'</div>').join('')
}
function dayEditor(day=''){
 const e=record();noteKey=day
 show('note','<div class="tag">'+(state.shareMode==='live'?'DAY NOTE · SHARED LIVE':'DAY NOTE')+'</div>'+title('How did you feel that day?','Write about your mood, any pain or what helped.')+'<label>Day<input type="date" id="dayDate" max="'+today()+'" value="'+(day||e.start||today())+'"></label>'+input('How I felt','daily',e.days?.[day]||'',5)+'<div role="alert" class="error" id="error"></div><div class="actions">'+btn('Cancel','overview')+main('Save note','saveNote')+'</div>',27)
}
function saveNote(){
 const e=record(),day=el('dayDate').value,body=app.querySelector('textarea').value.trim()
 if(!day||day>today())return el('error').textContent='Choose today or an earlier day.'
 if(!body)return el('error').textContent='Write a note first, or choose Cancel.'
 e.days??={}
 if(noteKey!==day&&e.days[day])return el('error').textContent='There’s a note for this date. Edit it from the entry instead.'
 if(noteKey)delete e.days[noteKey]
 e.days[day]=body;save();markLiveDirty(true);overview()
}
function chooser(page,h,sub,items,extra,start=0){
 show(page,'<div class="carousel">'+title(h,sub)+'<div class="viewport"><div id="stage" aria-hidden="true"></div>'+btn('‹','prevWorld','navWorld','aria-label="Previous choice"')+btn('›','nextWorld','navWorld','aria-label="Next choice"')+'</div><div id="dots"></div><div id="selection" aria-live="polite"></div><div class="jumpLinks">'+items.map((x,i)=>btn(x.short||x.title,x.action)).join('')+'</div>'+extra+'</div>')
 mountWorld(items,start)
}
function overview(){
 const e=record(),g=state.guide;if(!e)return journal()
 const items=sections.map((title,i)=>{
  const ids=path().filter(j=>prompts[j].section===i)
  const at=prompts[g.cursor]?.section===i
  return {title,short:['Luteal','Period','Follicular','Ovulation','Daily life','Friendship','Your words'][i],sub:short[i]+' · '+ids.filter(j=>answered(g.answers[j])).length+' of '+ids.length+' answered',art:[43,32,37,40,60,17,23][i],go:at&&g.seen.length?'Continue here':i===0?'Start here':'Open section',action:'section:'+i}
 })
 const hasAny=answeredIds().length||state.entries.some(x=>x.start||Object.keys(x.days||{}).length)
 let extra=(g.cursor===-1||hasAny)?'<div class="row" style="justify-content:center;margin:12px 0">'+main('Review & send answers','submitPreview')+btn('Edit answers','review')+'</div>':''
 extra+='<div class="dateTools"><small>'+label(e)+'</small>'+link('Edit dates','calendar')+link('Add a day note','note')+'</div>'+daynotes(e)
 chooser('overview','Your cycle, in your words','Answer once for all your periods. Think about how you usually feel.',items,extra,prompts[g.cursor]?.section??0)
}
function journal(){
 state.entries.sort((a,b)=>b.start.localeCompare(a.start)||b.id-a.id)
 let h=title('My journal',state.entries.length?'All dates open the same answers. Your day notes stay with their own dates.':'No entries yet. Dates are optional.')+'<div class="row">'+main('Add a period','new')+btn('Without dates','undated')+'</div>'
 for(let e of state.entries)h+='<div class="item"><b>'+label(e)+'</b><small>'+Object.keys(e.days||{}).length+' day notes</small><div class="row">'+btn('Open','open:'+e.id)+btn('Edit dates','datesOf:'+e.id)+link('Delete','remove:'+e.id)+'</div></div>'
 if(state.entries.length||answeredIds().length)h+='<div class="row" style="margin:10px 0">'+main('Review & send answers','submitPreview')+btn('Edit answers','review')+'</div>'
 if(!state.entries.length&&state.guide.seen.length)h+=btn('Return to my answers','undated')
 h+=storageInfo()+'<div class="row">'+link('Privacy','privacy')+link('Delete everything','erase')+'</div>'
 show('journal',h,22)
}
const fields={before:'Before bleeding',during:'During bleeding',after:'After bleeding',pain:'Pain out of 10',note:'In my words'}
const answered=a=>!!a&&(a.picks.length>0||Object.keys(fields).some(k=>a[k]?.trim()))
function path(){
 const a=state.guide.answers
 const has=(n,...choices)=>a[n]?.picks.some(x=>choices.includes(x))
 return prompts.map((p,i)=>i).filter(i=>{
  if(i>=3&&i<=6&&has(2,'No change'))return false
  if((i===16||i===17||i===20||i===21)&&has(15,'No symptoms'))return false
  if(i===17&&a[16]?.pain==='0')return false
  if(i>=33&&i<=35&&has(32,'No','Not sure'))return false
  return true
 })
}
let navigationReady=0
function question(i,edit=false){
 const sameStage=screen==='question'&&prompts[cur]?.section===prompts[i].section&&el('toyStage')
 const e=state.guide,p=prompts[i],ids=path(),j=ids.indexOf(i)
 cur=i;editing=edit
 e.cursor=i
 if(!e.seen.includes(i))e.seen.push(i)
 let a=e.answers[i]??={picks:[]};save()
 const local=ids.filter(x=>prompts[x].section===p.section)
 let h='<div class="top"><div class="tag">'+(p.section+1)+' / 7 · '+sections[p.section]+(edit?' · Edit':' · '+(local.indexOf(i)+1)+' of '+local.length)+'</div>'+listen()+'</div><div class="progress"><div style="width:'+100*(j+1)/ids.length+'%"></div></div>'+'<div class="phasehint">'+(local[0]===i?explain[p.section]:short[p.section])+'</div>'+title(p.title,p.hint)
 if(p.options.length)h+='<small>'+(p.when==='one'?'Pick one or write your own.':'Pick any that fit or write your own.')+'</small><div class="row choices">'+p.options.map((s,k)=>btn(s,'pick:'+k,a.picks.includes(s)?'on':'','aria-pressed="'+a.picks.includes(s)+'"')).join('')+'</div>'
 if(p.when==='pain')h+='<label>Pain intensity<select data-field="pain"><option value="">Leave blank</option>'+Array.from({length:11},(_,x)=>'<option value="'+x+'" '+(String(x)===a.pain?'selected':'')+'>'+x+(x===0?' · None':x===10?' · Worst imaginable':'')+'</option>').join('')+'</select></label>'
 h+=input('Write in your own words (optional)','note',a.note,p.options.length?2:4)
 h+='<div class="actions">'+btn(j>0?'Back':'Sections',j>0?'back':'overview')+link('Skip','skip')+main('Next','next')+'</div>'
 h+='<div id="reaction" role="status"></div>'
 const hasAny=answeredIds().length||state.entries.some(x=>x.start||Object.keys(x.days||{}).length)
 h='<div class="sectionLinks">'+link('All sections','overview')+(hasAny?link('Review & send','submitPreview'):'')+(p.section<6?link(p.section<4?'Skip this phase':'Skip section','skipPhase'):'')+'</div>'+h
 // Keep the canvas mounted within a phase. Only the card and sticker change.
 if(sameStage){
  stop()
  if(dlg.open)dlg.close()
  const card=app.querySelector('.paper')
  card.innerHTML=h
  el('face').src='art/'+p.art+'.webp'
  app.querySelector('.drops')?.remove()
  ambiance(p.art)
  scrollTo(0,0)
  card.querySelector('h1').focus({preventScroll:true})
 }else{
  show('question',h,p.art)
  app.querySelector('.art').insertAdjacentHTML('afterbegin','<div id="toyStage" aria-hidden="true"></div>')
 }
 refreshNext()
 try{
  if(sameStage)wheel?.expression?.(p.art)
  else mountWorld([{art:p.art}],0,true)
 }catch{
  el('toyStage').classList.remove('loaded')
  stopWorld()
 }
 navigationReady=performance.now()+420
}
function pick(k,b){
 const p=prompts[cur],a=state.guide.answers[cur],s=p.options[k]
 const exclusive=['Nothing in particular','Nothing comes to mind','I felt like usual','Not sure','No change','Like usual','I slept fine','No warning','No difficult stretch','No disruption','No symptoms','Nothing changed','Steady energy','I wasn’t working','Nothing','Sleep was fine','Nothing helped','Wait for me to reach out','Let me reach out','Time alone','Don’t keep a copy']
 if(p.when==='one'&&!a.picks.includes(s))a.picks=[s]
 else if(a.picks.includes(s))a.picks=a.picks.filter(x=>x!==s)
 else if(exclusive.includes(s))a.picks=[s]
 else a.picks=[...a.picks.filter(x=>!exclusive.includes(x)),s]
 save()
 document.querySelectorAll('.choices button').forEach((v,j)=>{const on=a.picks.includes(p.options[j]);v.classList.toggle('on',on);v.setAttribute('aria-pressed',String(on))})
 refreshNext();react(s,p,a.picks.includes(s));markLiveDirty(true)
}
let crossing=false
const scenes=[
 [43,'#c7b8fa','#e9e5ff','✦','☽'],
 [32,'#f6a6c0','#fff1dc','♡','✦'],
 [37,'#98dfd0','#fff6e5','✿','❀'],
 [40,'#baa8f4','#fff3d1','✦','☾'],
 [60,'#ffa989','#ffe8c3','☀','✦'],
 [17,'#a6cdff','#f7e8ff','♡','✧'],
 [23,'#f7badc','#fff4df','✧','♡']
]
function adjacent(delta){
 const ids=path()
 return delta>0?ids.find(i=>i>cur):ids.reverse().find(i=>i<cur)
}
function refreshNext(){
 const next=adjacent(1),p=prompts[next],control=app.querySelector('[data-act="next"]')
 if(!control)return
 const boundary=p&&p.section!==prompts[cur].section
 control.textContent=!p?'Finish':boundary?'Next · '+['Luteal','Period','Follicular','Ovulation','Daily life','Friendship','Your words'][p.section]:'Next'
 if(boundary){const image=new Image();image.src='art/'+scenes[p.section][0]+'.webp'}
}
function goToQuestion(n){
 if(crossing)return
 if(n===undefined){state.guide.cursor=-1;save();finish();return}
 const before=prompts[cur].section,after=prompts[n].section
 if(after<=before){question(n);return}
 // Commit the destination first so a reload during the animation resumes there.
 state.guide.cursor=n;save()
 if(dlg.open)dlg.close()
 stop();stopWorld()
 crossing=true
 const ribbon=document.createElement('div')
 const [art,sky,shine,one,two]=scenes[after]
 ribbon.className='crossing scene'+after
 ribbon.setAttribute('role','status')
 ribbon.style.setProperty('--sky',sky);ribbon.style.setProperty('--shine',shine)
 ribbon.innerHTML='<div class="puff leftPuff"></div><div class="puff rightPuff"></div><div class="badge"><div class="halo"></div><img src="art/'+art+'.webp" alt=""><b>'+sections[after]+'</b><small>'+short[after]+'</small></div>'
 for(let i=0;i<24;i++){
  const s=document.createElement('span');s.textContent=i%2?one:two;s.setAttribute('aria-hidden','true')
  const angle=i*Math.PI/12,radius=34+(i*7%18)
  s.style.cssText='--x:'+Math.cos(angle)*radius+'vmin;--y:'+Math.sin(angle)*radius+'vmin;--delay:'+(i%6)*.045+'s;--twist:'+(i%2?65:-65)+'deg'
  ribbon.append(s)
 }
 document.body.append(ribbon)
 const header=document.querySelector('header')
 header.inert=true;app.inert=true
 let fallbackTimer
 const done=()=>{
  clearTimeout(fallbackTimer)
  if(!crossing)return
  crossing=false;header.inert=false;app.inert=false;ribbon.remove()
  question(n)
 }
 ribbon.addEventListener('animationend',event=>{if(event.target===ribbon)done()})
 fallbackTimer=setTimeout(done,state.still?450:2150)
 chime(['soft','rest','joy','turn','food','joy','soft'][after])
}
function move(delta){const n=adjacent(delta);if(delta<0&&n===undefined)return;if(liveDirty)flushLiveSync();goToQuestion(n)}
function finish(){
 chime('end');show('finish',title('Thank you for giving me the chance to understand you better.','I’m glad we became friends online. When you’re ready, you can review your dates and answers and choose whether to send them to me.')+listen()+'<div class="row">'+main('Review & send answers','submitPreview')+btn('Edit answers','review')+btn('Keep private','journal')+btn('My stickers','stickers')+'</div>'+storageInfo(),23)
}
function answerText(a){
 return [a.picks.join(' · '),...Object.keys(fields).filter(k=>a[k]?.trim()).map(k=>fields[k]+' — '+a[k])].filter(Boolean).join('\n')
}
function answeredIds(){return prompts.map((p,i)=>i).filter(i=>answered(state.guide.answers[i]))}
function submissionData(includeDates=true){
 const entries=includeDates?[...state.entries].sort((a,b)=>a.start.localeCompare(b.start)||a.id-b.id).filter(x=>x.start||Object.keys(x.days||{}).length).map(x=>({
  label:label(x),start:x.start||'',end:x.end||'',ongoing:!!x.ongoing,unknown:!!x.unknown,approx:!!x.approx,
  days:Object.keys(x.days||{}).sort().map(d=>({date:d,pretty:pretty(d),note:x.days[d]}))
 })):[]
 const answers=answeredIds().map(i=>{
  const p=prompts[i],a=state.guide.answers[i]
  return {section:sections[p.section],title:p.title,picks:[...(a.picks||[])],pain:a.pain||'',note:a.note||'',answer:answerText(a)}
 })
 const parts=[]
 if(entries.length){
  parts.push('PERIOD DATES & DAY NOTES\n'+entries.map(x=>[x.label,...x.days.map(d=>d.pretty+' — '+d.note)].join('\n')).join('\n\n'))
 }
 if(answers.length){
  parts.push('QUESTIONNAIRE ANSWERS\n'+answers.map(x=>x.section+' — '+x.title+'\n'+x.answer).join('\n\n'))
 }
 return {
  entries,
  answers,
  summaryText:parts.join('\n\n')||'(No entries or answers yet.)',
  counts:{entries:entries.length,dayNotes:entries.reduce((n,x)=>n+x.days.length,0),answered:answers.length}
 }
}
function submitPreview(){
 const data=submissionData(includeDatesInSubmit),hasContent=data.entries.length||data.answers.length
 const counts=data.counts
 let h=title('Check what you’re sending','Nothing is sent until you tap Send now. Once sent, these dates and answers are saved to my Firebase database.')
 h+='<div class="soft"><small>Included: '+counts.answered+' answered question'+(counts.answered===1?'':'s')+(includeDatesInSubmit?', '+counts.entries+' period entr'+(counts.entries===1?'y':'ies')+', '+counts.dayNotes+' day note'+(counts.dayNotes===1?'':'s'):' (period dates & day notes excluded)')+'.</small></div>'
 h+=check('Include my saved period dates & day notes','includeDates',includeDatesInSubmit)
 h+='<div role="alert" class="error" id="sendError"></div>'
 h+='<div class="row" style="margin:10px 0 14px">'+(hasContent?btn(sendingFirebase?'Sending…':'Send now','sendFirebase','primary','id="sendBtn" '+(sendingFirebase?'disabled':'')):'')+btn('Edit answers','review')+link('Download copy','download')+'</div>'
 h+='<div class="soft" style="max-height:42svh;overflow:auto"><pre id="submitCopy">'+escapeText(data.summaryText)+'</pre></div>'
 show('preview',h)
}
async function sendFirebase(){
 if(sendingFirebase)return
 const data=submissionData(includeDatesInSubmit)
 if(!data.entries.length&&!data.answers.length)return notify('Add at least one date, note, or answer before sending.')
 sendingFirebase=true
 const btnEl=el('sendBtn'),errEl=el('sendError')
 if(btnEl){btnEl.disabled=true;btnEl.textContent='Sending…'}
 if(errEl)errEl.textContent=''
 const useLive=state.shareMode==='live'&&includeDatesInSubmit
 if(useLive){
  state.liveId||='live_'+genId()
  state.editKey||=genId()
  save()
 }
 const payload={submittedAt:new Date().toISOString(),...(useLive?{editKey:state.editKey}:{}),entries:data.entries,answers:data.answers,summaryText:data.summaryText,counts:data.counts}
 const url='https://firestore.googleapis.com/v1/projects/'+fbConfig.projectId+'/databases/(default)/documents/responses'+(useLive?'/'+encodeURIComponent(state.liveId):'')+'?key='+encodeURIComponent(fbConfig.apiKey)
 try{
  const res=await fetch(url,{
   method:useLive?'PATCH':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:toFirestoreFields(payload)})
  })
  if(!res.ok){
   let detail=''
   try{detail=(await res.text()).slice(0,140)}catch{}
   throw new Error('HTTP '+res.status+(detail?' — '+detail:''))
  }
  if(useLive){liveSynced=true;liveDirty=false;setLiveBadge('● Synced')}
  sendingFirebase=false
  chime('end')
  show('sent',title('Sent—thank you!','Your reviewed dates and answers have been saved.')+'<p>Everything also remains saved on this browser unless you clear it.</p><div class="row">'+main('Back to home','home')+btn('My journal','journal')+btn('My stickers','stickers')+'</div>',23)
 }catch(err){
  sendingFirebase=false
  if(btnEl){btnEl.disabled=false;btnEl.textContent='Send now'}
  if(errEl)errEl.textContent='Could not send right now ('+(err?.message||'network error')+'). Check your connection and try again, or download a copy.'
 }
}
function review(){
 const e=record(),ids=answeredIds();chosen=[]
 let h=(state.guide.cursor>=0?main('Continue questions','resume'):'')+title('My answers',ids.length||state.entries.length?'Nothing is sent automatically. Review your dates and answers below, then tap Review & send answers to submit them to me—or keep them on your device.':'No answers yet.')
 h+='<div class="row">'+main('Review & send answers','submitPreview')+btn('Sections','overview')+btn('Edit dates','calendar')+btn('My stickers','stickers')+'</div>'
 if(ids.some(i=>prompts[i].section===5))h+='<div class="actions">'+btn('Choose friendship message only','share')+'</div>'
 h+=link('Download my private journal','download')
 for(const e of state.entries){
 if(e.previous?.length||Object.keys(e.days||{}).length)h+='<h2>'+label(e)+'</h2>'+daynotes(e,false)
 if(e.previous?.length)h+='<details class="item"><summary>My earlier answers</summary>'+e.previous.map(x=>'<p>'+escapeText(x.title)+'<br>'+escapeText(answerText(x.answer))+'</p>').join('')+'</details>'
 }
 for(let i of ids)h+='<div class="item"><img src="art/'+prompts[i].art+'.webp" alt=""><small>'+sections[prompts[i].section]+'</small><div>'+prompts[i].title+'</div><p>'+escapeText(answerText(state.guide.answers[i]))+'</p>'+btn('Edit','edit:'+i)+link('Remove','clear:'+i)+'</div>'
 h+='<div class="actions">'+btn('My journal','journal')+link('Clear questionnaire','clearGuide')+'</div>'
 show('review',h)
}
function share(){
 let h=title('What do you want to share?','Pick only what you want to send. Check for dates or private details in your notes.')
 for(let i of answeredIds().filter(i=>prompts[i].section===5))h+='<div class="item">'+check(prompts[i].title,'choose:'+i,chosen.includes(i))+'<p>'+escapeText(answerText(state.guide.answers[i]))+'</p></div>'
 show('share',h+'<div class="actions">'+btn('Cancel','review')+main('Preview copy','preview')+'</div>')
}
function message(ids){return ids.map(i=>sections[prompts[i].section]+' — '+prompts[i].title+'\n'+answerText(state.guide.answers[i])).join('\n\n')}
function preview(){
 if(!chosen.length)return notify('Choose a friendship answer first.')
 show('preview',title('Check your message','You choose the recipient. Once shared, the copy can’t be recalled here.')+'<pre id="copy">'+escapeText(message(chosen))+'</pre><div class="row">'+btn('Change selection','share')+(navigator.share?main('Share…','send'):'')+btn('Download message','copy')+link('Cancel','review')+'</div>')
}
function download(name,content){
 const a=document.createElement('a');a.download=name;const url=URL.createObjectURL(content instanceof Blob?content:new Blob([content],{type:'text/plain;charset=utf-8'}));a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function stickers(){
 let e=state.guide,ids=[...new Set([0,...e.oldStickers,...e.seen.map(i=>prompts[i].art)])]
 show('stickers',title('My sticker sheet','Each question you visit adds a sticker, even when you skip it. Drag to arrange. Only the artwork goes into the image.')+'<canvas id="album" width="960" height="'+Math.max(600,Math.ceil(ids.length/4)*240)+'"></canvas><div class="row">'+btn('Review','review')+btn('Reset layout','reset')+btn('Download PNG','png','primary','disabled id="png"')+'</div>')
 const c=el('album'),ctx=c.getContext('2d')
 e.positions??={}
 const stickers=ids.map((i,n)=>{let im=new Image;im.src='art/'+i+'.webp';let pos=e.positions[i]??=[120+n%4*240,120+Math.floor(n/4)*240];return {im,pos}})
 function draw(){let bg=ctx.createLinearGradient(0,0,960,c.height);bg.addColorStop(0,'#d4c0ff');bg.addColorStop(1,'#ffd3e5');ctx.fillStyle=bg;ctx.fillRect(0,0,960,c.height);for(const {im,pos:[x,y]} of stickers)if(im.naturalWidth)ctx.drawImage(im,x-110,y-110,220,220)}
 let hit;const point=ev=>{let b=c.getBoundingClientRect();return [(ev.clientX-b.left)*960/b.width,(ev.clientY-b.top)*c.height/b.height]}
 Promise.all(stickers.map(s=>s.im.decode())).then(()=>{if(el('album')===c){draw();el('png').disabled=false}}).catch(()=>notify('Artwork unavailable. Try reopening the sheet.'))
 c.onpointerdown=ev=>{let [x,y]=point(ev);hit=stickers.findLast(s=>Math.hypot(x-s.pos[0],y-s.pos[1])<114);if(hit){c.setPointerCapture(ev.pointerId);stickers.splice(stickers.indexOf(hit),1);stickers.push(hit)}}
 c.onpointermove=ev=>{if(hit){let [x,y]=point(ev);hit.pos[0]=Math.max(110,Math.min(850,x));hit.pos[1]=Math.max(110,Math.min(c.height-110,y));draw()}}
 c.onlostpointercapture=()=>{hit=null;save()}
}
function storage(on){
 try{if(!on)localStorage.removeItem(key);persist=on;save()}catch{notify('Could not change browser storage.')}
 document.querySelectorAll('[data-check="save"]').forEach(b=>{b.checked=persist;b.closest('label').nextElementSibling.textContent=persist?'Saved here. Anyone who uses this browser profile may read it.':'Only in this tab. Refreshing or closing clears unsaved entries.'})
}
document.addEventListener('input',ev=>{
 const f=ev.target.dataset.field
 if(f&&screen==='question'){state.guide.answers[cur][f]=ev.target.value;save();if(f==='pain')refreshNext();markLiveDirty(false)}
})
document.addEventListener('change',ev=>{
 const t=ev.target,on=t.checked
 if(t.id==='month'||t.id==='year'){
  month=new Date(new Date().getFullYear()-Number(el('year').value),Number(el('month').value),1)
  if(iso(month).slice(0,7)>today().slice(0,7))month=date(today().slice(0,7)+'-01')
  if(slot==='end'&&iso(month).slice(0,7)<draft.start.slice(0,7))month=date(draft.start.slice(0,7)+'-01')
  drawDates();return
 }
 const [k,j]=(t.dataset.check||'').split(':')
 switch(k){
 case 'save':storage(on);break
 case 'liveShare':setShareMode(on?'live':'manual');if(screen==='home')home();notify(on?'Live sharing turned on':'Live sharing turned off');break
 case 'motion':state.still=on;theme();save();wheel?.turn(0);break
 case 'night':state.dark=on;theme();save();break
 case 'approx':draft.approx=on;break
 case 'choose':chosen=on?[...chosen,+j]:chosen.filter(x=>x!==+j);break
 case 'includeDates':includeDatesInSubmit=on;submitPreview();break
 }
 if(t.dataset.field==='pain'&&screen==='question'){state.guide.answers[cur].pain=t.value;save();refreshNext();markLiveDirty(true)}
})
function resume(){const e=state.guide;if(!record())return journal();if(e.cursor===-1)return finish();question(path().find(i=>i>=e.cursor)??0)}
document.addEventListener('click',async ev=>{
 if(crossing)return
 const b=ev.target.closest('button[data-act]');if(!b||b.disabled)return
 const [k,v]=b.dataset.act.split(':'),j=Number(v),e=record()
 // Ignore a second physical tap that lands on a newly displayed navigation control.
 if(screen==='question'&&ev.detail>0&&performance.now()<navigationReady&&
    ['back','next','overview','skipPhase','skip','home','journal'].includes(k))return
 if(['next','dates','section','open'].includes(k))chime('tap')
 switch(k){

 case 'sound':toggleSound();break
 case 'prevWorld':wheel?.turn(-1);break
 case 'nextWorld':wheel?.turn(1);break
 case 'jump':wheel?.jump(j);break
 case 'note':dayEditor(v);break
 case 'saveNote':saveNote();break
 case 'forget':popup('Delete this day note?',main('Delete note','deleteNote:'+v));break
 case 'deleteNote':delete e.days[v];save();markLiveDirty(true);overview();break
 case 'home':if(liveDirty)flushLiveSync();home();break
 case 'setShare':setShareMode(v);if(screen==='home')home();notify(v==='live'?'Live sharing enabled':'Private mode selected');break
 case 'consentLive':setShareMode('live');dlg.close();runConsentNext(v);break
 case 'consentManual':setShareMode('manual');dlg.close();runConsentNext(v);break
 case 'settings':settings();break
 case 'privacy':popup('Your words stay yours',privacy);break
 case 'close':dlg.close();break
 case 'pause':pause();break
 case 'listen':speak();break
 case 'legacy':download('previous-answers.json',localStorage.getItem('littleThings1'));break
 case 'journal':if(liveDirty)flushLiveSync();journal();break
 case 'new':if(state.shareMode===null){askConsent('new');break}tutorial();break
 case 'beginDates':if(state.shareMode===null){askConsent('beginDates');break}calendar();break
 case 'older':calendar(null,true);break
 case 'chooseEntry':chooseEntry();break
 case 'helpDates':popup('One period at a time','<p>Choose the month and year. Tap the first day you bled, then the last. Check the dates and tap Save period.</p><p>Tap Add an earlier period to repeat. Four or five is enough, but even one is useful. Tap Done adding dates whenever you want.</p>');break
 case 'skipPhase':{if(liveDirty)flushLiveSync();const n=path().find(i=>prompts[i].section>prompts[cur].section);goToQuestion(n);break}
 case 'calendar':calendar(e);break
 case 'datesOf':calendar(state.entries.find(r=>r.id===j));break
 case 'prevMonth':case 'nextMonth':month.setMonth(month.getMonth()+(k==='prevMonth'?-1:1));drawDates();break
 case 'day':selectDay(v);break
 case 'changeStart':changeSlot('start');break
 case 'changeEnd':changeSlot('end');break
 case 'ongoing':case 'unknown':draft.end='';draft.ongoing=k==='ongoing';draft.unknown=k==='unknown';confirmDates();break
 case 'dates':if(!validate(draft))commit(draft);break
 case 'undated':{if(state.shareMode===null){askConsent('undated');break}const found=state.entries.find(x=>!x.start);commit(found||newEntry());break}
 case 'resume':if(state.shareMode===null){askConsent('resume');break}resume();break
 case 'overview':if(liveDirty)flushLiveSync();overview();break
 case 'open':state.active=j;save();overview();break
 case 'section':{const cursor=state.guide.cursor;question(prompts[cursor]?.section===j&&path().includes(cursor)?cursor:path().find(i=>prompts[i].section===j));break}
 case 'next':move(1);break
 case 'skip':if(answered(state.guide.answers[cur]))popup('Skip this question?',btn('Keep answer and continue','next')+btn('Clear and continue','discard'));else move(1);break
 case 'discard':delete state.guide.answers[cur];save();markLiveDirty(true);move(1);break
 case 'back':move(-1);break
 case 'pick':pick(j,b);break
 case 'review':if(liveDirty)flushLiveSync();review();break
 case 'edit':question(j,true);break
 case 'clear':popup('Remove this answer?',main('Remove answer','confirmed:'+j));break
 case 'confirmed':delete state.guide.answers[j];save();markLiveDirty(true);review();break
 case 'share':share();break
 case 'preview':preview();break
 case 'submitPreview':if(liveDirty)flushLiveSync();submitPreview();break
 case 'sendFirebase':sendFirebase();break
 case 'copy':download('care-message.txt',el('copy').textContent);break
 case 'send':try{await navigator.share({text:el('copy').textContent})}catch(err){if(err.name!=='AbortError')notify('Use Download message on this device.')};break
 case 'download':{
 const history=state.entries.map(x=>[label(x),...Object.entries(x.days||{}).sort().map(([d,t])=>pretty(d)+'\n'+t),...(x.previous||[]).map(a=>a.title+'\n'+answerText(a.answer))].join('\n\n')).join('\n\n')
 download('private-journal.txt',history+'\n\nMy answers for all periods\n\n'+message(answeredIds()));break}
 case 'clearGuide':popup('Clear answers for all dates?','<p>Your dates, day notes and earlier answers will stay.</p>'+main('Clear answers','clearAll'));break
 case 'clearAll':state.guide=emptyGuide();save();markLiveDirty(true);overview();break
 case 'stickers':stickers();break
 case 'reset':state.guide.positions={};save();stickers();break
 case 'png':el('album').toBlob(blob=>blob?download('my-stickers.png',blob):notify('Image unavailable. Try again.'));break
 case 'remove':popup('Delete this date and its notes?','<p>Your questionnaire answers will stay.</p>'+main('Delete entry','delete:'+j));break
 case 'delete':state.entries=state.entries.filter(r=>r.id!==j);if(state.active===j)state.active=state.entries[0]?.id??null;draft=null;chosen=[];save();markLiveDirty(true);journal();break
 case 'erase':popup('Delete all journal data?','<p>This clears this browser’s entries, stickers and earlier questionnaire. Downloads and sent copies remain.</p>'+main('Delete everything','wipe'));break
 case 'wipe':clearTimeout(liveTimer);liveDirty=false;liveSynced=false;try{localStorage.removeItem(key);localStorage.removeItem('littleThings1');old=false}catch{notify('Check your browser storage to confirm removal.')};state=blank();persist=false;draft=null;chosen=[];home();break
 }
})
function runConsentNext(act){
 if(act==='new')tutorial()
 else if(act==='beginDates')calendar()
 else if(act==='resume')resume()
 else if(act==='undated'){const found=state.entries.find(x=>!x.start);commit(found||newEntry())}
 else home()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.shareMode==='live'&&liveDirty)flushLiveSync(true)})
addEventListener('pagehide',()=>{if(state.shareMode==='live'&&liveDirty)flushLiveSync(true)})
for(let i=0;i<35;i++)el('stars').insertAdjacentHTML('beforeend','<i style="left:'+Math.random()*95+'%;top:'+Math.random()*96+'%;animation-delay:-'+Math.random()*3+'s">✦</i>')
home()
