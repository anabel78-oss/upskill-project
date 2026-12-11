(()=>{'use strict';
/* ===== mini renderer (no dependencies) ===== */
const SVGNS='http://www.w3.org/2000/svg';
const norm=k=>{const o=[];(function f(a){for(const x of a){if(Array.isArray(x))f(x);else if(x===null||x===undefined||x===false||x===true)o.push('');else if(typeof x==='object')o.push(x);else o.push(String(x))}})(k);return o};
const h=(tag,props,...kids)=>({tag,props:props||{},kids:norm(kids)});
const E=new Proxy({},{get:(_,t)=>(p,...k)=>((p&&typeof p==='object'&&!Array.isArray(p)&&p.tag===undefined)||p===null||p===undefined)?h(t,p,...k):h(t,null,p,...k)});
const {div,span,p,h1,h2,h3,h4,button,input,select,option,textarea,label,table,thead,tbody,tr,th,td,form,ul,li,a,nav,aside,header,main,section,svg,path,circle,rect,line,g,text,strong,dl,dt,dd,hr,i,small}=E;
function setProp(el,k,v,sv){
  if(k==='key'||k==='ref'||k==='value')return;
  if(k==='class'){sv?el.setAttribute('class',v||''):(el.className=v||'');return}
  if(k==='style'){el.style.cssText=v||'';return}
  if(k.length>2&&k[0]==='o'&&k[1]==='n'){const t=k.slice(2).toLowerCase();el._ev[t]=v;if(!el._ls)el._ls={};if(!el._ls[t]){el._ls[t]=1;el.addEventListener(t,e=>{const f=el._ev[t];if(f){f(e);sched()}})}return}
  if(k==='checked'||k==='disabled'||k==='selected'){el[k]=!!v;return}
  if(v===false||v===null||v===undefined)el.removeAttribute(k);else el.setAttribute(k,v===true?'':v);
}
function setProps(el,o,n,sv){for(const k in o)if(!(k in n))setProp(el,k,null,sv);for(const k in n)if(o[k]!==n[k]||k==='checked'||k==='disabled')setProp(el,k,n[k],sv)}
function applyValue(d,pr){if('value' in pr&&pr.value!==undefined){const v=pr.value==null?'':String(pr.value);if(d.value!==v)d.value=v}}
function create(v,sv){
  if(typeof v==='string')return document.createTextNode(v);
  const s=sv||v.tag==='svg';const el=s?document.createElementNS(SVGNS,v.tag):document.createElement(v.tag);el._ev={};
  setProps(el,{},v.props,s);for(const k of v.kids)el.appendChild(create(k,s));applyValue(el,v.props);return el}
function patchNode(par,d,o,n,sv){
  if(typeof n==='string'){if(typeof o==='string'){if(d.nodeValue!==n)d.nodeValue=n}else par.replaceChild(create(n),d);return}
  if(typeof o==='string'||o.tag!==n.tag){par.replaceChild(create(n,sv),d);return}
  const s=sv||n.tag==='svg';setProps(d,o.props,n.props,s);patchKids(d,o.kids,n.kids,s);applyValue(d,n.props)}
function patchKids(el,ok,nk,sv){
  const doms=Array.from(el.childNodes);
  for(let x=0;x<nk.length;x++){if(ok[x]===undefined||!doms[x])el.appendChild(create(nk[x],sv));else patchNode(el,doms[x],ok[x],nk[x],sv)}
  for(let x=doms.length-1;x>=nk.length;x--)el.removeChild(doms[x])}
let pending=false;function sched(){if(pending)return;pending=true;queueMicrotask(()=>{pending=false;render()})}

/* ===== utils ===== */
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const pYMD=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(s,n)=>{const d=pYMD(s);d.setDate(d.getDate()+n);return ymd(d)};
const diffD=(a,b)=>Math.round((pYMD(b)-pYMD(a))/864e5);
const msAt=(date,t)=>{const [hh,mm]=t.split(':').map(Number);const d=pYMD(date);d.setHours(hh,mm,0,0);return d.getTime()};
const T0=Date.now();const BASE=(()=>{const d=new Date();d.setHours(10,40,0,0);return d.getTime()})();
const now=()=>BASE+(Date.now()-T0)+S.skip;
const today=()=>ymd(new Date(BASE));
const NGN=n=>'₦'+Math.round(n).toLocaleString('en-NG');
const t12=t=>{const [hh,mm]=t.split(':').map(Number);return `${hh%12||12}:${pad(mm)} ${hh<12?'AM':'PM'}`};
const clk=ms=>{const d=new Date(ms);return t12(`${pad(d.getHours())}:${pad(d.getMinutes())}`)};
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const fd=(s,y)=>{const d=pYMD(s);return `${DOW[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}${y?' '+d.getFullYear():''}`};
const mins=ms=>Math.max(0,Math.round(ms/60000));
const ago=ms=>{const m=mins(now()-ms);return m<1?'just now':m<60?m+' min ago':m<1440?Math.floor(m/60)+' h ago':Math.floor(m/1440)+' d ago'};
const ini=n=>n.replace(/^Dr\.\s*/,'').split(' ').map(x=>x[0]).slice(0,2).join('');
const mkrng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const age=dob=>Math.floor((BASE-pYMD(dob).getTime())/31557600000);

/* ===== static config ===== */
const SERVICES=[
 {id:'gen',name:'General Consultation',doc:'Dr. Ifeanyi Obi',fee:8000,mins:30,w:35,desc:'Adult health check, illness review and referrals.'},
 {id:'ped',name:'Paediatrics',doc:'Dr. Zainab Bello',fee:10000,mins:30,w:18,desc:'Care for babies, children and teenagers.'},
 {id:'ant',name:'Antenatal & Maternity',doc:'Dr. Adaeze Nwosu',fee:15000,mins:45,w:15,desc:'Pregnancy check-ups and birth planning.'},
 {id:'den',name:'Dental Care',doc:'Dr. Tunde Adeyemi',fee:12000,mins:45,w:12,desc:'Check-ups, cleaning and tooth pain review.'},
 {id:'eye',name:'Eye Clinic',doc:'Dr. Hauwa Sani',fee:12500,mins:30,w:10,desc:'Vision tests and eye infection care.'},
 {id:'phy',name:'Physiotherapy',doc:'Dr. Chidi Okafor',fee:9000,mins:45,w:10,desc:'Back, joint and injury rehabilitation.'}];
const SLOTS=[];for(let x=8;x<=16;x++){SLOTS.push(pad(x)+':00');SLOTS.push(pad(x)+':30')}
const SVC=id=>SERVICES.find(s=>s.id===id);
const ROLES={patient:'Patient',reception:'Receptionist',doctor:'Doctor',finance:'Finance Officer',admin:'Administrator'};
const NAVS={admin:['st-dash','st-appts','st-patients','st-visits','st-pay'],reception:['st-dash','st-appts','st-patients','st-visits','st-pay'],doctor:['st-dash','st-appts','st-patients','st-visits'],finance:['st-dash','st-pay']};
const NAVI={'st-dash':['Dashboard','chart'],'st-appts':['Appointments','calendar'],'st-patients':['Patients','users'],'st-visits':['Visits & queue','clock'],'st-pay':['Payments','card']};
const CAN={manage:['admin','reception'],arrive:['admin','reception'],runVisit:['admin','reception','doctor'],registerPt:['admin','reception'],pay:['admin','reception','finance'],revenue:['admin','finance']};
const can=k=>CAN[k].includes(S.session&&S.session.role);
const HOME={patient:'pt-home',admin:'st-dash',reception:'st-dash',doctor:'st-dash',finance:'st-dash'};

/* ===== state ===== */
const S={route:'login',session:null,db:null,skip:0,forms:{},errs:{},busy:{},modal:null,drawer:null,menu:null,toasts:[],nav:false,loading:true,hover:{},vw:innerWidth,focusSel:null,opener:null,
 f:{dash:{range:'30',from:'',to:'',status:'all',svc:'all',metric:'visits'},appts:{q:'',date:'upcoming',on:'',status:'all',svc:'all',sort:'dt',dir:1,page:1},pats:{q:'',src:'all',sort:'name',dir:1,page:1},visits:{date:'',view:'board'},pay:{tab:'inv',q:'',st:'all',svc:'all',range:'30',page:1},pta:{tab:'up'},book:{step:1,sid:null,date:'',time:'',note:'',done:null},prof:{edit:false}},authMode:'patient'};
let nid=1000,tid=0;
const F=n=>S.forms[n]||(S.forms[n]={});

/* ===== seed data ===== */
function seed(){
 const r=mkrng(42),T=today();const pick=a=>a[Math.floor(r()*a.length)];
 const FNM=['Chinedu','Ibrahim','Tunde','Emeka','Yusuf','Adebayo','Segun','Uche','Obinna','Musa','Kunle','Sadiq','Abdullahi','Ikenna','Babatunde','Chukwuemeka','Kelechi','Damilola','Femi','Sani'];
 const FNF=['Ngozi','Aisha','Folake','Hauwa','Bola','Zainab','Chioma','Fatima','Damilola','Blessing','Halima','Ifeoma','Temitope','Nkechi','Funmilayo','Maryam','Adaora','Rashidat','Taiwo','Gift'];
 const LN=['Adeyemi','Bello','Eze','Okafor','Balogun','Abubakar','Nwosu','Ogunleye','Lawal','Danjuma','Ibrahim','Olawale','Chukwu','Musa','Afolabi','Umeh','Yakubu','Adeleke','Onyeka','Salami','Obi','Mohammed','Fashola','Nnamdi','Okeke','Idowu','Garba','Eboh'];
 const AREAS=['Ikeja, Lagos','Lekki, Lagos','Yaba, Lagos','Surulere, Lagos','Ajah, Lagos','Ikoyi, Lagos','Garki, Abuja','Wuse II, Abuja','Maitama, Abuja','Gwarinpa, Abuja'];
 const raw=[];
 const mk=(grp)=>{const f=grp==='kid'?r()<.5:grp==='af'?true:r()<.58;const ay=grp==='kid'?Math.floor(r()*15):18+Math.floor(r()*50);
  const ago2=Math.floor(Math.pow(r(),.85)*400);const fn=pick(f?FNF:FNM),ln=pick(LN);
  return{name:`${fn} ${ln}`,gender:f?'Female':'Male',dob:`${2026-ay-1}-${pad(1+Math.floor(r()*12))}-${pad(1+Math.floor(r()*28))}`,phone:'0'+pick(['803','805','806','810','813','816','703','902','908'])+String(Math.floor(r()*9e6)+1e6),
   email:r()<.6?`${fn}.${ln}${Math.floor(r()*90)}@mail.ng`.toLowerCase():'',addr:pick(AREAS),reg:addD(T,-ago2),src:r()<(0.22+0.5*(1-ago2/400))?'Online':'Walk-in'}};
 for(let x=0;x<70;x++)raw.push(mk('kid'));for(let x=0;x<60;x++)raw.push(mk('af'));for(let x=0;x<150;x++)raw.push(mk('ad'));
  raw.sort((x,y)=>x.reg<y.reg?-1:x.reg>y.reg?1:0);
  const patients=raw.map((x,k)=>({...x,id:'MC-'+(100001+k)}));
  const kids=patients.filter(x=>age(x.dob)<16),adults=patients.filter(x=>age(x.dob)>=16),ant=adults.filter(x=>x.gender==='Female'&&age(x.dob)<=42);
 const poolFor=(sid,d)=>(sid==='ped'?kids:sid==='ant'?ant:adults).filter(x=>x.reg<=d);
 const appts=[],taken=new Set(),pay=[];const K=(sid,d,t)=>sid+d+t;
 const wp=()=>{let v=r()*100;for(const s of SERVICES){v-=s.w;if(v<=0)return s}return SERVICES[0]};
 const addA=o=>{const d0={note:'',src:'Staff',arr:null,start:null,end:null};for(const k in d0)if(!(k in o))o[k]=d0[k];o.fee=SVC(o.sid).fee;appts.push(o);taken.add(K(o.sid,o.date,o.time))};
 const mkPay=(a,full,partial,when)=>{const m=()=>{const v=r();return v<.45?'Cash':v<.75?'POS':'Bank transfer'};
  if(full)pay.push({a,amt:a.fee,method:m(),ref:'',at:when,by:'Ngozi Eze'});
  else if(partial)pay.push({a,amt:Math.round(a.fee*(0.4+r()*.3)/500)*500,method:m(),ref:'',at:when,by:'Bashir Lawal'})};
 const tmp=[];
 for(let off=180;off>=1;off--){const date=addD(T,-off);if(pYMD(date).getDay()===0)continue;
  const n=6+Math.floor(r()*6)+Math.floor((180-off)/35);
  for(let x=0;x<n;x++){const s=wp(),t=pick(SLOTS);if(taken.has(K(s.id,date,t)))continue;const pool=poolFor(s.id,date);if(!pool.length)continue;
   const pt=pick(pool),online=r()<(0.2+0.4*(1-off/180));const base={id:'',pid:pt.id,sid:s.id,date,time:t,src:online?'Online':'Staff',created:msAt(date,t)-864e5*2};
   if(r()<.13){addA({...base,status:'Cancelled',cx:msAt(date,t)-36e5*5,reason:pick(['Feeling better','Schedule clash','Travel','Booked elsewhere','Cost concern']),cxBy:r()<.8?'Patient':'Hospital'})}
   else{const slot=msAt(date,t),arr=slot-(Math.floor(r()*18)-4)*6e4,w=8+Math.round(r()*38*(0.55+0.45*off/180)),st=arr+w*6e4,en=st+(20+Math.floor(r()*30))*6e4;
    const a={...base,status:'Completed',conf:base.created+36e5,arr,start:st,end:en};addA(a);tmp.push([a,off])}}}
 for(const [a,off] of tmp){const f=off>30?.93:.8,pp=off>30?.04:.08,v=r();mkPay(a,v<f,v>=f&&v<f+pp,a.end+6e5)}
 /* today */
 const tt=(hm)=>msAt(T,hm);let cur=0;const pp2=(sid)=>{const pool=poolFor(sid,T);return pool[(cur++*7+3)%pool.length]};
 const TD=[['08:00','gen','C','07:52','08:10','08:38','full'],['08:30','ped','C','08:25','08:44','09:12','full'],['09:00','ant','C','08:50','09:15','09:58','part'],['09:30','gen','C','09:22','09:48','10:15','none'],['09:30','den','C','09:20','09:41','10:22','full'],
  ['10:00','ped','I','09:50','10:21'],['10:00','gen','I','09:55','10:28'],['10:00','phy','W','09:58'],['10:00','eye','W','10:12'],['10:30','ant','W','10:19'],
  ['11:00','den','S'],['11:00','gen','S'],['11:30','ped','S'],['12:00','eye','S'],['13:00','gen','S'],['14:00','ant','S'],['14:30','phy','S'],['11:30','gen','X'],['15:30','den','P'],['16:00','gen','P'],['12:30','eye','P']];
 for(const [t,sid,k,a1,a2,a3,pm] of TD){const pt=pp2(sid);
  const o={id:'',pid:pt.id,sid,date:T,time:t,status:k==='P'?'Pending':k==='X'?'Cancelled':k==='S'||k==='W'||k==='I'?'Scheduled':'Completed',src:cur%2?'Online':'Staff',created:BASE-864e5,conf:BASE-6e7};
  if(k==='W'||k==='I'||k==='C'){o.arr=tt(a1);if(a2)o.start=tt(a2);if(a3)o.end=tt(a3)}
  if(k==='W'||k==='I')o.status='Scheduled';
  if(k==='X'){o.cx=BASE-36e5*3;o.reason='Feeling better';o.cxBy='Patient'}
  addA(o);if(k==='C'){const a=appts[appts.length-1];mkPay(a,pm==='full',pm==='part',a.end+3e5);if(pm==='part'){pay.pop();pay.push({a,amt:8000,method:'POS',ref:'',at:a.end+3e5,by:'Ngozi Eze'})}}}
 /* future */
 for(let d=1;d<=8;d++){const date=addD(T,d);if(pYMD(date).getDay()===0)continue;const n=3+Math.floor(r()*4);
  for(let x=0;x<n;x++){const s=wp(),t=pick(SLOTS);if(taken.has(K(s.id,date,t)))continue;const pool=poolFor(s.id,date);if(!pool.length)continue;
   addA({id:'',pid:pick(pool).id,sid:s.id,date,time:t,status:r()<.28?'Pending':'Scheduled',src:r()<.6?'Online':'Staff',created:BASE-864e5*(1+r()*2),conf:BASE-36e5})}}
  appts.sort((x,y)=>(x.date+x.time<y.date+y.time?-1:1));appts.forEach((x,k)=>x.id='AP-'+(10001+k));
 const am={};appts.forEach(x=>am[x.id]=x);
 const byKey={};appts.forEach(x=>byKey[x.pid+x.sid+x.date+x.time]=x);
 pay.forEach((x,k)=>{x.id='PY-'+(20001+k);x.aid=x.a.id;x.pid=x.a.pid;delete x.a});
 const pm={};patients.forEach(x=>pm[x.id]=x);
  const accounts=[{email:'ngozi.eze@medicare.ng',pwd:'medicare123',role:'reception',name:'Ngozi Eze'},
   {email:'ifeanyi.obi@medicare.ng',pwd:'medicare123',role:'doctor',name:'Dr. Ifeanyi Obi',svc:['gen']},
   {email:'bashir.lawal@medicare.ng',pwd:'medicare123',role:'finance',name:'Bashir Lawal'},
   {email:'folake.adeyinka@medicare.ng',pwd:'medicare123',role:'admin',name:'Folake Adeyinka'}];
  const nt=(aud,text,at,route,read)=>({id:++nid,aud,text,at,read:!!read,route});
  const waitA=appts.find(x=>x.date===T&&x.status==='Pending');
  const notes=[nt('staff',waitA?'New appointment request for today (Dental Care, 3:30 PM).':'New request',BASE-18e5,'st-appts')];
  return{patients,pm,appts,am,pay,pver:0,accounts,notes,seq:appts.length,pseq:pay.length,pn:patients.length}}
S.db=seed();

/* ===== derived helpers ===== */
const P=id=>S.db.pm[id],A=id=>S.db.am[id];
function payMap(){const d=S.db;if(d._pm&&d._v===d.pver)return d._pm;const m={};for(const x of d.pay)m[x.aid]=(m[x.aid]||0)+x.amt;d._pm=m;d._v=d.pver;return m}
const paidOf=x=>payMap()[x.id]||0,balOf=x=>x.status==='Cancelled'?0:Math.max(0,x.fee-paidOf(x));
const payStat=x=>{const v=paidOf(x);return v>=x.fee?'Paid':v>0?'Partially paid':'Unpaid'};
const billable=x=>x.status!=='Cancelled'&&(x.arr||x.status==='Completed');
const stage=x=>x.status==='Cancelled'?'Cancelled':x.end?'Completed':x.start?'In consultation':x.arr?'Waiting':'Expected';
const waitMs=x=>x.arr?(x.start||now())-x.arr:null;
const scope=arr=>{const s=S.session;if(s&&s.role==='doctor')return arr.filter(x=>s.svc.includes(x.sid));return arr};
const scopePts=()=>{const s=S.session;if(s&&s.role==='doctor'){const ids=new Set(S.db.appts.filter(x=>s.svc.includes(x.sid)).map(x=>x.pid));return S.db.patients.filter(x=>ids.has(x.id))}return S.db.patients};
const myAppts=()=>S.db.appts.filter(x=>x.pid===S.session.pid);
const myNotes=()=>S.db.notes.filter(x=>S.session&&(S.session.role==='patient'?x.aud===S.session.pid:x.aud==='staff'));

/* ===== actions ===== */
function toast(msg,kind,action){const id=++tid;S.toasts.push({id,msg,kind:kind||'ok',action});setTimeout(()=>{S.toasts=S.toasts.filter(t=>t.id!==id);sched()},5500);sched()}
function notify(aud,tx,route){S.db.notes.unshift({id:++nid,aud,text:tx,at:now(),read:false,route})}
function takenAt(sid,date,ignore){const s=new Set();for(const x of S.db.appts)if(x.sid===sid&&x.date===date&&x.status!=='Cancelled'&&x.id!==ignore)s.add(x.time);return s}
function slotState(sid,date,t,tk,lead){if(msAt(date,t)<now()+(lead||0))return'past';return tk.has(t)?'taken':''}
function newAppt(o){const d=S.db;const id='AP-'+(10001+d.seq++);const x={id,pid:o.pid,sid:o.sid,date:o.date,time:o.time,status:o.status,note:o.note||'',src:o.src,fee:SVC(o.sid).fee,created:now(),conf:o.status==='Scheduled'?now():null,arr:null,start:null,end:null};
 d.appts.push(x);d.am[id]=x;return x}
function confirmAppt(id){const x=A(id);x.status='Scheduled';x.conf=now();notify(x.pid,`Your ${SVC(x.sid).name} on ${fd(x.date)} at ${t12(x.time)} is confirmed.`,'pt-appts');toast(`${id} confirmed. ${P(x.pid).name} has been notified.`)}
function cancelAppt(id,reason,by){const x=A(id);x.status='Cancelled';x.cx=now();x.reason=reason;x.cxBy=by;
 if(by==='Patient')notify('staff',`${P(x.pid).name} cancelled ${SVC(x.sid).name} on ${fd(x.date)} (${t12(x.time)}).`,'st-appts');else notify(x.pid,`Your ${SVC(x.sid).name} on ${fd(x.date)} was cancelled by the hospital. ${reason}`,'pt-appts')}
function resched(id,date,time){const x=A(id);x.date=date;x.time=time;x.status='Scheduled';x.conf=now();notify(x.pid,`Your ${SVC(x.sid).name} has been moved to ${fd(date)} at ${t12(time)}.`,'pt-appts')}
function arrive(id){const x=A(id);x.arr=now();toast(`${P(x.pid).name} marked as arrived and added to the waiting list.`)}
function startV(id){const x=A(id);x.start=now();toast(`Visit started. Waited ${mins(x.start-x.arr)} min.`)}
function endV(id){const x=A(id);if(!x.start)x.start=now();x.end=now();x.status='Completed';notify(x.pid,`Your ${SVC(x.sid).name} visit is complete. Any balance is payable at reception.`,'pt-appts');toast('Visit completed. Added to payments.')}
function recPay(aid,amt,method,ref){const d=S.db;const x=A(aid);d.pay.push({id:'PY-'+(20001+d.pseq++),aid,pid:x.pid,amt,method,ref,at:now(),by:S.session.name});d.pver++}
function addPatient(f,src){const d=S.db;const p0={id:'MC-'+(100001+ ++d.pn-1+0),name:`${f.first.trim()} ${f.last.trim()}`,gender:f.gender,dob:f.dob,phone:f.phone.replace(/\s/g,''),email:(f.email||'').trim(),addr:f.addr,reg:today(),src};
 p0.id='MC-'+(100000+d.patients.length+1);d.patients.push(p0);d.pm[p0.id]=p0;return p0}

/* ===== routing / modal helpers ===== */
function route(r){S.route=r||'login';S.nav=false;S.menu=null;S.drawer=null;S.modal=null;S.loading=true;setTimeout(()=>{S.loading=false;sched()},240);scrollTo(0,0);sched()}
function go(r){if(location.hash.slice(1)===r)route(r);else location.hash=r}
addEventListener('hashchange',()=>route(location.hash.slice(1)));
addEventListener('resize',()=>{S.vw=innerWidth;sched()});
function openModal(m){S.opener=document.activeElement;S.modal=m;S.menu=null;S.focusSel='.modal [data-autofocus],.modal input:not([type=hidden]),.modal select,.modal textarea,.modal .btn-primary';sched()}
function closeModal(){S.modal=null;S.errs={};S.forms.rs={};S.forms.pay={};S.forms.cx={};try{S.opener&&S.opener.focus&&S.opener.focus()}catch(e){}sched()}
function openDrawer(d){S.opener=document.activeElement;S.drawer=d;S.menu=null;S.focusSel='.drawer .btn';sched()}
function closeDrawer(){S.drawer=null;try{S.opener&&S.opener.focus&&S.opener.focus()}catch(e){}sched()}
function openMenu(e,render,align){const b=e.currentTarget.getBoundingClientRect();if(S.menu&&S.menu.id===render){S.menu=null;return}S.menu={id:render,render,top:b.bottom+4,right:align==='left'?null:Math.max(8,innerWidth-b.right),left:align==='left'?b.left:null}}
addEventListener('click',e=>{if(S.menu&&!e.target.closest('.pop')&&!e.target.closest('[data-menu]')){S.menu=null;sched()}});
addEventListener('scroll',()=>{if(S.menu){S.menu=null;sched()}},true);
addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(S.menu){S.menu=null}else if(S.modal)closeModal();else if(S.drawer)closeDrawer();else if(S.nav)S.nav=false;sched()}
 if(e.key==='Tab'&&(S.modal||S.drawer)){const root=document.querySelector(S.modal?'.modal':'.drawer');if(!root)return;const f=[...root.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea,a[href]')];if(!f.length)return;const fi=f[0],la=f[f.length-1];
  if(!root.contains(document.activeElement)){fi.focus();e.preventDefault()}else if(e.shiftKey&&document.activeElement===fi){la.focus();e.preventDefault()}else if(!e.shiftKey&&document.activeElement===la){fi.focus();e.preventDefault()}}});
/* validators */
const RX={email:/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,phone:/^(\+?234|0)[789][01]\d{8}$/};
function validatePt(f,o){const e={};
 if(!(f.first||'').trim())e.first='Enter your first name.';if(!(f.last||'').trim())e.last='Enter your last name.';
 if(!f.dob)e.dob='Enter a date of birth.';else if(f.dob>today())e.dob='Date of birth cannot be in the future.';else if(f.dob<'1900-01-01')e.dob='Enter a valid date of birth.';
 if(!f.gender)e.gender='Select a gender.';
 if(!(f.phone||'').trim())e.phone='Enter a phone number.';else if(!RX.phone.test(f.phone.replace(/[\s-]/g,'')))e.phone='Use a Nigerian number, e.g. 0803 123 4567.';
 if(o.emailReq&&!(f.email||'').trim())e.email='Enter an email address.';else if((f.email||'').trim()&&!RX.email.test(f.email.trim()))e.email='Enter a valid email address.';
 else if(o.emailReq&&S.db.accounts.some(x=>x.email.toLowerCase()===f.email.trim().toLowerCase()&&x.pid!==o.self))e.email='An account with this email already exists. Sign in instead.';
 if(!(f.addr||'').trim())e.addr='Enter your area or address.';
 if(o.pwd){if(!f.pwd)e.pwd='Create a password.';else if(f.pwd.length<8||!/\d/.test(f.pwd))e.pwd='Use at least 8 characters including a number.';if(f.pwd2!==f.pwd)e.pwd2='Passwords do not match.';if(!f.agree)e.agree='Please accept the privacy notice to continue.'}
 return e}
/* ===== icons & ui kit ===== */
const IC={home:'M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',calendar:'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',user:'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',clock:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',card:'M3 5h18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM1 10h22',chart:'M3 3v18h18M18 17V9M13 17V5M8 17v-3',bell:'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0',search:'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',plus:'M12 5v14M5 12h14',x:'M18 6 6 18M6 6l12 12',check:'M20 6 9 17l-5-5',down:'m6 9 6 6 6-6',right:'m9 18 6-6-6-6',left:'m15 18-6-6 6-6',menu:'M4 12h16M4 6h16M4 18h16',out:'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',more:'M12 12h.01M19 12h.01M5 12h.01',alert:'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01',info:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01',edit:'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',lock:'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',redo:'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',play:'M6 4l14 8-14 8z',login:'M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3',spinner:'M21 12a9 9 0 1 1-6.2-8.55',list:'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',ban:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM4.9 4.9l14.2 14.2',ok:'M22 11.1V12a10 10 0 1 1-5.9-9.1M22 4 12 14l-3-3',mail:'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6',phone:'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z',up:'M12 19V5M5 12l7-7 7 7',dn:'M12 5v14M19 12l-7 7-7-7',userplus:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M22 11h-6',calplus:'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM12 14v4M10 16h4',shield:'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z'};
const icon=(n,s,c)=>h('svg',{viewBox:'0 0 24 24',width:s||16,height:s||16,fill:'none',stroke:'currentColor','stroke-width':2,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',class:'ic '+(c||'')},h('path',{d:IC[n]}));
const btn=(o,...k)=>{o=o||{};return button({type:o.type||'button',class:`btn btn-${o.v||'secondary'}${o.sz==='sm'?' btn-sm':''}${o.sz==='lg'?' btn-lg':''} ${o.cls||''}`,disabled:o.disabled||o.busy,onClick:o.onClick,title:o.title,'aria-label':o.label,id:o.id,'aria-busy':o.busy?'true':null},o.busy?icon('spinner',16,'spin'):o.icon?icon(o.icon,16):'',...k)};
const BK={Pending:'warn',Scheduled:'info',Completed:'ok',Cancelled:'mute',Expected:'mute',Waiting:'warn','In consultation':'info',Paid:'ok','Partially paid':'warn',Unpaid:'err'};
const badge=(t,k)=>span({class:'badge b-'+(k||BK[t]||'mute')},span({class:'dot'}),t);
const alertBox=(k,...c)=>div({class:'alert a-'+k,role:k==='err'?'alert':'status'},icon(k==='ok'?'ok':k==='info'?'info':'alert',18),div({class:'grow'},...c));
const empty=(ic,title,msg,act)=>div({class:'empty'},icon(ic,36),h3(title),p({class:'sm'},msg),act||'');
const panel=(title,actions,...body)=>section({class:'panel'},title?div({class:'p-head'},h2(title),span({class:'sp'}),actions||''):'',...body);
const pageHead=(t,sub,act)=>div({class:'ph'},div({class:'grow'},h1(t),sub?p(sub):''),span({class:'sp'}),act||'');
const tabs=(items,val,fn)=>div({class:'tabs',role:'tablist'},items.map(([k,l,c])=>button({role:'tab','aria-selected':k===val?'true':'false',onClick:()=>fn(k)},l,c!==undefined?span({class:'cnt'},c):'')));
const seg=(items,val,fn)=>div({class:'seg'},items.map(([k,l])=>button({type:'button','aria-pressed':k===val?'true':'false',onClick:()=>fn(k)},l)));
function fld(o){const f=F(o.form),er=(S.errs[o.form]||{})[o.key],id=`${o.form}-${o.key}`;const set=v=>{f[o.key]=v;if(er)delete S.errs[o.form][o.key];if(o.onSet)o.onSet(v)};
 const c={id,class:'inp','aria-invalid':er?'true':null,'aria-describedby':er?id+'-e':o.hint?id+'-h':null,disabled:o.disabled,autocomplete:o.ac||'off'};let ctl;
 if(o.type==='select')ctl=select({...c,value:f[o.key]||'',onChange:e=>set(e.target.value)},option({value:''},o.ph||'Select…'),o.options.map(x=>option({value:x[0]},x[1])));
 else if(o.type==='textarea')ctl=textarea({...c,rows:3,placeholder:o.ph,value:f[o.key]||'',onInput:e=>set(e.target.value)});
 else ctl=input({...c,type:o.type||'text',placeholder:o.ph,min:o.min,max:o.max,inputmode:o.im,value:f[o.key]||'',onInput:e=>set(e.target.value)});
 return div({class:'fld'},label({for:id},o.label,o.req?span({class:'req'},' *'):''),ctl,er?div({class:'err',id:id+'-e'},icon('alert',14),er):o.hint?div({class:'hint',id:id+'-h'},o.hint):'')}
const chk=(fm,key,txt)=>{const er=(S.errs[fm]||{})[key];return div({class:'fld'},label({class:'chk'},input({type:'checkbox',checked:!!F(fm)[key],onChange:e=>{F(fm)[key]=e.target.checked;if(er)delete S.errs[fm][key]}}),span(txt)),er?div({class:'err'},icon('alert',14),er):'')};
function modal(o,...body){return div({class:'ov',onClick:e=>{if(e.target===e.currentTarget)closeModal()}},div({class:'modal'+(o.wide?' wide':''),role:'dialog','aria-modal':'true','aria-labelledby':'m-t'},div({class:'m-head'},h2({id:'m-t'},o.title),btn({v:'ghost',sz:'sm',icon:'x',label:'Close',onClick:closeModal})),div({class:'m-body'},...body),o.foot?div({class:'m-foot'},o.foot):''))}
function drawerBox(title,sub,body,foot){return div({class:'ov dr',onClick:e=>{if(e.target===e.currentTarget)closeDrawer()}},div({class:'drawer',role:'dialog','aria-modal':'true','aria-labelledby':'d-t'},div({class:'m-head'},div({class:'grow'},h2({id:'d-t'},title),sub?div({class:'sm muted'},sub):''),btn({v:'ghost',sz:'sm',icon:'x',label:'Close panel',onClick:closeDrawer})),div({class:'m-body'},...body),foot?div({class:'m-foot'},foot):''))}
const pager=(total,page,per,fn)=>{const pc=Math.max(1,Math.ceil(total/per)),s=total?(page-1)*per+1:0,e=Math.min(total,page*per);return div({class:'pager'},span(`Showing ${s}–${e} of ${total}`),span({class:'sp'}),btn({sz:'sm',icon:'left',label:'Previous page',disabled:page<=1,onClick:()=>fn(page-1)}),span(`Page ${page} of ${pc}`),btn({sz:'sm',icon:'right',label:'Next page',disabled:page>=pc,onClick:()=>fn(page+1)}))};
const sortTh=(f,key,l,cls)=>th({class:cls||'','aria-sort':f.sort===key?(f.dir>0?'ascending':'descending'):null},button({onClick:()=>{if(f.sort===key)f.dir*=-1;else{f.sort=key;f.dir=1}f.page=1}},l,f.sort===key?icon(f.dir>0?'up':'dn',12):''));
const sel=(id,lab,val,opts,fn)=>div({class:'fld'},label({for:id},lab),select({id,class:'inp',value:val,onChange:e=>{fn(e.target.value)}},opts.map(o=>option({value:o[0]},o[1]))));
const svcOpts=()=>[['all','All services'],...SERVICES.filter(s=>!S.session||S.session.role!=='doctor'||S.session.svc.includes(s.id)).map(s=>[s.id,s.name])];
const who=pid=>{const x=P(pid);return div({class:'row nw'},span({class:'av'},ini(x.name)),div({class:'grow'},div({class:'b6 trunc'},x.name),div({class:'xs muted mono'},x.id)))};
const skeleton=()=>div({class:'col','aria-busy':'true','aria-label':'Loading'},div({class:'sk',style:'height:28px;width:220px'}),div({class:'kpis'},[1,2,3,4].map(()=>div({class:'sk',style:'height:84px'}))),div({class:'sk',style:'height:260px'}));
const rangeOf=(k,fr,to)=>{const T=today();if(k==='1')return[T,T];if(k==='7')return[addD(T,-6),T];if(k==='30')return[addD(T,-29),T];if(k==='m')return[T.slice(0,8)+'01',T];return[fr||addD(T,-29),to||T]};

/* ===== charts ===== */
const niceMax=v=>{const v2=Math.max(v,4);const e=Math.pow(10,Math.floor(Math.log10(v2/4)));for(const f of[1,2,2.5,5,10]){if(f*e*4>=v2)return f*e*4}return v2};
const fmtK=n=>n>=1e6?(n/1e6).toFixed(n%1e6?1:0)+'M':n>=1e3?(n/1e3)+'k':String(n);
function chartW(cols){const side=S.vw>=1024?232:0,pg=S.vw>=1024?48:32;const w=S.vw-side-pg;return Math.max(260,Math.min(cols===2&&S.vw>1100?(Math.min(w,1392)-12)/2:Math.min(w,1392),900)-34)}
function barChart(id,data,o){const W=o.w,H=200,L=o.money?44:30,B=24,Tp=22,R=6,mx=niceMax(Math.max(0,...data.map(d=>d.v))),iw=W-L-R,ih=H-B-Tp,bw=iw/data.length,hv=S.hover[id];const out=[];
 for(let k=0;k<=4;k++){const y=Tp+ih-ih*k/4;out.push(line({x1:L,x2:W-R,y1:y,y2:y,stroke:'var(--grid)'}),text({x:L-6,y:y+4,class:'ct','text-anchor':'end'},o.money?fmtK(mx*k/4):String(+(mx*k/4).toFixed(1))))}
 const every=Math.ceil(data.length/Math.max(1,Math.floor(iw/58)));
 if(o.area){const pts=data.map((d,k)=>[L+bw*k+bw/2,Tp+ih-ih*d.v/mx]);out.push(path({d:`M${pts[0][0]},${Tp+ih} `+pts.map(q=>`L${q[0]},${q[1]}`).join(' ')+` L${pts[pts.length-1][0]},${Tp+ih}Z`,fill:o.color,'fill-opacity':.14}),h('polyline',{points:pts.map(q=>q.join(',')).join(' '),fill:'none',stroke:o.color,'stroke-width':2,'stroke-linejoin':'round'}))}
 data.forEach((d,k)=>{const x=L+bw*k,bh=ih*d.v/mx,on=hv===k;
  if(!o.area)out.push(rect({x:x+bw*.18,y:Tp+ih-bh,width:Math.max(2,bw*.64),height:Math.max(0,bh),fill:o.color,'fill-opacity':on?1:.82,rx:2}));
  else if(on)out.push(circle({cx:x+bw/2,cy:Tp+ih-bh,r:4,fill:o.color}));
  if(k%every===0)out.push(text({x:x+bw/2,y:H-6,class:'ct','text-anchor':'middle'},d.l));
  out.push(rect({x,y:Tp,width:bw,height:ih,fill:'transparent',tabindex:-1,onMouseenter:()=>{S.hover[id]=k},onMouseleave:()=>{S.hover[id]=null},onClick:()=>{S.hover[id]=hv===k?null:k}}))});
 if(hv!=null&&data[hv]){const d=data[hv],tx=o.money?NGN(d.v):d.v+' '+o.unit,x=Math.min(Math.max(L+bw*hv+bw/2,60),W-60);out.push(text({x,y:12,class:'cv','text-anchor':'middle'},`${d.l}: ${tx}`))}
 return svg({viewBox:`0 0 ${W} ${H}`,width:W,height:H,role:'img','aria-label':o.label},...out)}
function donut(segs,total){const R=54,C=2*Math.PI*R;let off=0;const arcs=segs.filter(s=>s.v>0).map(s=>{const l=C*s.v/Math.max(1,total);const el=circle({cx:70,cy:70,r:R,fill:'none',stroke:s.c,'stroke-width':18,'stroke-dasharray':`${l} ${C-l}`,'stroke-dashoffset':-off,transform:'rotate(-90 70 70)'});off+=l;return el});
 return svg({viewBox:'0 0 140 140',width:140,height:140,role:'img','aria-label':'Appointment status breakdown'},circle({cx:70,cy:70,r:R,fill:'none',stroke:'var(--mute-bg)','stroke-width':18}),...arcs,text({x:70,y:68,'text-anchor':'middle',style:'font-size:22px;font-weight:600;fill:var(--ink)'},String(total)),text({x:70,y:86,'text-anchor':'middle',class:'ct'},'appointments'))}

/* ===== auth ===== */
function brand(){return div({class:'brand'},span({class:'mark'},icon('plus',18)),div(span('MediCare Nigeria'),small('Hospital management & booking')))}
function authIllustration(){return div({class:'auth-visual'},svg({class:'auth-svg',viewBox:'0 0 440 500',role:'img','aria-label':'Patient and doctor using MediCare'},
  circle({cx:'348',cy:'92',r:'58',fill:'#8ed1d3',opacity:'0.28'}),circle({cx:'72',cy:'130',r:'34',fill:'#75c4c7',opacity:'0.22'}),
  path({d:'M68 415c50-78 118-108 196-81 72 25 98 25 176-6v172H68z',fill:'#edf7f6'}),
  rect({x:'154',y:'176',width:'132',height:'156',rx:'66',fill:'#eef7f6'}),circle({cx:'220',cy:'150',r:'48',fill:'#c6e5e4'}),circle({cx:'220',cy:'154',r:'27',fill:'#d6a58c'}),path({d:'M190 150c7-34 47-43 59-11-17-9-37-7-59 11z',fill:'#183746'}),
  path({d:'M190 197l30 30 30-30 38 24v111H152V221z',fill:'#fff'}),path({d:'M190 197l30 30-42 44-26-50z',fill:'#78bec3'}),path({d:'M250 197l-30 30 42 44 26-50z',fill:'#78bec3'}),
  rect({x:'211',y:'222',width:'18',height:'54',rx:'9',fill:'#42a2a9'}),rect({x:'201',y:'234',width:'38',height:'38',rx:'8',fill:'#42a2a9'}),path({d:'M220 242v22M209 253h22',stroke:'#fff','stroke-width':'5','stroke-linecap':'round'}),
  rect({x:'76',y:'258',width:'82',height:'68',rx:'12',fill:'#fff',stroke:'#b4d1d2','stroke-width':'3'}),rect({x:'92',y:'276',width:'50',height:'7',rx:'3.5',fill:'#80bec2'}),rect({x:'92',y:'292',width:'34',height:'7',rx:'3.5',fill:'#d1e7e6'}),
  rect({x:'302',y:'268',width:'70',height:'92',rx:'10',fill:'#fff',stroke:'#b4d1d2','stroke-width':'3'}),circle({cx:'337',cy:'300',r:'20',fill:'#54adb3'}),path({d:'M337 290v20M327 300h20',stroke:'#fff','stroke-width':'5','stroke-linecap':'round'}),rect({x:'317',y:'332',width:'40',height:'7',rx:'3.5',fill:'#d1e7e6'}),
  path({d:'M120 124c0-24 19-43 43-43 24 0 43 19 43 43 0 34-43 72-43 72s-43-38-43-72z',fill:'#62bdc3'}),path({d:'M163 99v50M138 124h50',stroke:'#efffff','stroke-width':'7','stroke-linecap':'round'}),
  circle({cx:'352',cy:'128',r:'31',fill:'#eefafa'}),circle({cx:'352',cy:'128',r:'12',fill:'#55adb4'}),path({d:'M352 140v56',stroke:'#55adb4','stroke-width':'6','stroke-linecap':'round'})));
}
function signIn(acc){S.session={role:acc.role,name:acc.name,email:acc.email,pid:acc.pid,svc:acc.svc};S.errs={};S.forms={};Object.assign(S.f.book,{step:1,sid:null,date:'',time:'',note:'',done:null});go(HOME[acc.role])}
function googleSignIn(){
  let acc=S.db.accounts.find(x=>x.role==='patient');
  if(!acc){const pt=S.db.patients[0];acc={email:'google.demo@medicare.ng',pwd:'',role:'patient',name:pt.name,pid:pt.id};S.db.accounts.push(acc)}
  signIn(acc);toast('Signed in with the Google demo account.')
}
function Login(){const f=F('login'),er=S.errs.login||{};
 const submit=e=>{e.preventDefault();const x={};if(!(f.email||'').trim())x.email='Enter your email address.';else if(!RX.email.test(f.email.trim()))x.email='Enter a valid email address.';if(!f.pwd)x.pwd='Enter your password.';S.errs.login=x;if(Object.keys(x).length)return;
  S.busy.login=1;sched();setTimeout(()=>{S.busy.login=0;const acc=S.db.accounts.find(a=>a.email.toLowerCase()===f.email.trim().toLowerCase()&&a.pwd===f.pwd);if(!acc){S.errs.login={form:'The email or password is incorrect. Check them and try again.'}}else signIn(acc);sched()},600)};
  return div({class:'auth auth-split'},div({class:'auth-panel'},brand(),div({class:'auth-panel-body'},h2({style:'font-size:24px;font-weight:600'},'Welcome to MediCare'),p({class:'sm muted'},'Sign in to manage appointments, visits and payments.'),er.form?alertBox('err',er.form):'',
   form({class:'col',style:'gap:14px',onSubmit:submit,novalidate:true},
    fld({form:'login',key:'email',label:'Email address',type:'email',ac:'username',req:1}),fld({form:'login',key:'pwd',label:'Password',type:'password',ac:'current-password',req:1}),
    btn({type:'submit',v:'primary',busy:S.busy.login,cls:'btn-lg'},S.busy.login?'Signing in…':'Sign in'),
    div({class:'auth-divider'},span('or')), 
    button({type:'button',class:'google-btn',onClick:googleSignIn},span({class:'google-mark'},'G'),'Continue with Google (demo)'),
    p({class:'sm muted',style:'text-align:center'},'New patient? ',a({href:'#register'},'Create an account')),p({class:'sm muted',style:'text-align:center'},a({href:'#staff-login'},'Staff & management login')))),
   div({class:'auth-back sm'},a({href:'#landing'},'← Back to home'))),authIllustration())}
function StaffLogin(){const f=F('staff-login'),er=S.errs['staff-login']||{};
 const submit=e=>{e.preventDefault();const x={};if(!(f.email||'').trim())x.email='Enter your work email.';if(!f.pwd)x.pwd='Enter your password.';S.errs['staff-login']=x;if(Object.keys(x).length)return;
  S.busy['staff-login']=1;sched();setTimeout(()=>{S.busy['staff-login']=0;const acc=S.db.accounts.find(a=>a.role!=='patient'&&a.email.toLowerCase()===f.email.trim().toLowerCase()&&a.pwd===f.pwd);if(!acc){S.errs['staff-login']={form:'The work email or password is incorrect.'}}else signIn(acc);sched()},600)};
 const demo=(acc)=>button({type:'button',class:'staff-demo',onClick:()=>{F('staff-login').email=acc.email;F('staff-login').pwd=acc.pwd;sched()}},div({class:'staff-demo-role'},ROLES[acc.role]),div({class:'sm muted'},acc.email));
 return div({class:'auth auth-split staff-auth'},
  div({class:'auth-panel'},brand(),div({class:'auth-panel-body'},
   h2({style:'font-size:24px;font-weight:600'},'Staff & management'),
   p({class:'sm muted'},'Secure access for reception, clinical and finance teams.'),
   er.form?alertBox('err',er.form):'',
   form({class:'col',style:'gap:14px',onSubmit:submit,novalidate:true},
    fld({form:'staff-login',key:'email',label:'Work email',type:'email',ac:'username',req:1}),
    fld({form:'staff-login',key:'pwd',label:'Password',type:'password',ac:'current-password',req:1}),
    btn({type:'submit',v:'primary',busy:S.busy['staff-login'],cls:'btn-lg'},S.busy['staff-login']?'Signing in…':'Sign in'),
    div({class:'staff-demo-list'},S.db.accounts.filter(x=>x.role!=='patient').map(demo))),
   div({class:'auth-back sm'},a({href:'#login'},'Patient login'),span(' · '),a({href:'#landing'},'Back to home')))),
  authIllustration())}
function Register(){const f=F('reg');if(!f.gender&&f.gender!==''&&0)f.gender='';
 const submit=e=>{e.preventDefault();const x=validatePt(f,{emailReq:1,pwd:1});S.errs.reg=x;if(Object.keys(x).length){S.focusSel='[aria-invalid="true"]';return}
  S.busy.reg=1;sched();setTimeout(()=>{S.busy.reg=0;const pt=addPatient(f,'Online');S.db.accounts.push({email:f.email.trim(),pwd:f.pwd,role:'patient',name:pt.name,pid:pt.id});notify('staff',`New patient registered online: ${pt.name} (${pt.id}).`,'st-patients');
   S.forms={};const acc=S.db.accounts[S.db.accounts.length-1];signIn(acc);toast(`Welcome, ${pt.name.split(' ')[0]}. Your patient ID is ${pt.id}.`)},700)};
 const G=[['Female','Female'],['Male','Male']];
 return div({class:'auth auth-split register-auth'},div({class:'auth-panel'},brand(),div({class:'auth-panel-body'},h2({style:'font-size:24px;font-weight:600'},'Create your patient account'),p({class:'sm muted'},'Register once to book and manage your appointments online.'),
  form({class:'col',style:'gap:14px',onSubmit:submit,novalidate:true},
  div({class:'grid2'},fld({form:'reg',key:'first',label:'First name',req:1,ac:'given-name'}),fld({form:'reg',key:'last',label:'Last name',req:1,ac:'family-name'})),
  div({class:'grid2'},fld({form:'reg',key:'dob',label:'Date of birth',type:'date',max:today(),req:1}),fld({form:'reg',key:'gender',label:'Gender',type:'select',options:G,req:1})),
  div({class:'grid2'},fld({form:'reg',key:'phone',label:'Phone number',type:'tel',im:'tel',ph:'0803 123 4567',req:1,ac:'tel'}),fld({form:'reg',key:'email',label:'Email address',type:'email',req:1,ac:'email'})),
  fld({form:'reg',key:'addr',label:'Area / address',ph:'e.g. Yaba, Lagos',req:1,ac:'street-address'}),
  div({class:'grid2'},fld({form:'reg',key:'pwd',label:'Password',type:'password',hint:'At least 8 characters with a number.',req:1,ac:'new-password'}),fld({form:'reg',key:'pwd2',label:'Confirm password',type:'password',req:1,ac:'new-password'})),
  chk('reg','agree','I agree that MediCare Nigeria may store my details to manage my appointments. Only hospital staff who need them can see my information.'),
  div({class:'row'},btn({type:'submit',v:'primary',cls:'btn-lg',busy:S.busy.reg},S.busy.reg?'Creating account…':'Create account'),a({href:'#login',class:'sm'},'I already have an account'),a({href:'#landing',class:'sm'},'Back to home')))),
  div({class:'auth-back sm'},a({href:'#staff-login'},'Staff & management login'))),authIllustration())}

/* ===== landing ===== */
function Landing(){const ses=S.session;
 const bookAppt=()=>{if(!ses)go('login');else if(ses.role==='patient'){Object.assign(S.f.book,{step:1,sid:null,date:'',time:'',done:null});go('pt-book')}else go(HOME[ses.role])};
 const viewBill=()=>{if(!ses)go('login');else if(ses.role==='patient')go('pt-appts');else if(NAVS[ses.role].includes('st-pay'))go('st-pay');else go(HOME[ses.role])};
 const bookSvc=s=>{if(!ses)go('login');else if(ses.role==='patient'){Object.assign(S.f.book,{step:2,sid:s.id,date:'',time:'',done:null});go('pt-book')}else go(HOME[ses.role])};
 const contact=()=>{const el=document.getElementById('land-contact');if(el)el.scrollIntoView({behavior:'smooth'})};
 const navLink=(label,fn,on)=>button({type:'button',class:'land-link'+(on?' on':''),'aria-current':on?'page':null,onClick:fn},label);
 const heroVisual=()=>div({class:'hero-visual'},svg({class:'hero-svg',viewBox:'0 0 520 410',role:'img','aria-label':'Doctor at a digital healthcare desk'},
  circle({cx:'405',cy:'78',r:'30',fill:'#87dce0',opacity:'0.28'}),circle({cx:'445',cy:'112',r:'12',fill:'#63bdc7',opacity:'0.75'}),
  path({d:'M74 301c66-48 120-42 176-7 53 33 118 42 208 7v72H74z',fill:'#d9e9e8',opacity:'0.38'}),
  rect({x:'86',y:'278',width:'332',height:'18',rx:'9',fill:'#f7fbfa'}),rect({x:'112',y:'296',width:'20',height:'66',rx:'6',fill:'#cbdadb'}),rect({x:'365',y:'296',width:'20',height:'66',rx:'6',fill:'#cbdadb'}),
  rect({x:'205',y:'126',width:'132',height:'176',rx:'66',fill:'#eef7f6'}),
  circle({cx:'271',cy:'98',r:'47',fill:'#9bd6d8'}),path({d:'M228 111c8-55 76-67 94-19v30c-14 26-48 38-75 17z',fill:'#dff3f1'}),
  circle({cx:'271',cy:'104',r:'25',fill:'#d7a88d'}),path({d:'M244 98c4-31 43-38 54-12-12-6-30-5-54 12z',fill:'#183746'}),
  path({d:'M245 138c10 12 42 12 52 0l38 30v93H206v-93z',fill:'#fff'}),path({d:'M245 138l26 28 26-28 16 9-42 45-42-45z',fill:'#6fbcc4'}),
  path({d:'M230 157c-20 9-31 38-26 73h34l18-74z',fill:'#f9fcfb'}),path({d:'M312 157c21 10 31 38 27 73h-34l-19-74z',fill:'#f9fcfb'}),
  path({d:'M260 181v79h23v-79z',fill:'#4fa3ad'}),rect({x:'255',y:'203',width:'33',height:'33',rx:'8',fill:'#4fa3ad'}),path({d:'M271 210v19M262 219h19',stroke:'#fff','stroke-width':'5','stroke-linecap':'round'}),
  path({d:'M318 170c25 5 38 24 45 49',fill:'none',stroke:'#183746','stroke-width':'5','stroke-linecap':'round'}),circle({cx:'365',cy:'220',r:'9',fill:'#183746'}),
  rect({x:'124',y:'226',width:'92',height:'64',rx:'10',fill:'#fcfefe',stroke:'#a6cbcd','stroke-width':'3'}),rect({x:'137',y:'239',width:'66',height:'8',rx:'4',fill:'#b9d9d9'}),rect({x:'137',y:'257',width:'42',height:'8',rx:'4',fill:'#d3e7e6'}),circle({cx:'195',cy:'270',r:'5',fill:'#55aab1'}),
  path({d:'M58 177c0-21 17-38 38-38 22 0 39 17 39 38 0 30-39 65-39 65s-38-35-38-65z',fill:'#65cfd3'}),path({d:'M96 151v51M75 176h42',stroke:'#efffff','stroke-width':'7','stroke-linecap':'round'}),
  rect({x:'31',y:'316',width:'65',height:'18',rx:'9',fill:'#f7fbfa'}),rect({x:'45',y:'270',width:'38',height:'48',rx:'10',fill:'#edf8f7'}),rect({x:'45',y:'270',width:'38',height:'18',rx:'9',fill:'#f7fbfa'}),circle({cx:'64',cy:'253',r:'16',fill:'#edf8f7'}),circle({cx:'64',cy:'253',r:'7',fill:'#62b4ba'}),
  rect({x:'401',y:'266',width:'16',height:'70',rx:'8',fill:'#eaf7f6'}),circle({cx:'409',cy:'258',r:'20',fill:'#eefafa'}),circle({cx:'409',cy:'258',r:'8',fill:'#55afb6'}),path({d:'M409 276v42',stroke:'#55afb6','stroke-width':'5','stroke-linecap':'round'}),
  rect({x:'420',y:'174',width:'55',height:'75',rx:'8',fill:'#edf7f6',transform:'rotate(12 420 174)'}),rect({x:'431',y:'187',width:'34',height:'7',rx:'3.5',fill:'#77c1c5',transform:'rotate(12 431 187)'}),rect({x:'428',y:'203',width:'20',height:'7',rx:'3.5',fill:'#b5d7d7',transform:'rotate(12 428 203)'}),
  rect({x:'455',y:'300',width:'42',height:'14',rx:'7',fill:'#edf7f6',transform:'rotate(-18 455 300)'}),circle({cx:'462',cy:'298',r:'7',fill:'#71bfc5'})));
 return div({class:'land'},
  header({class:'land-top'},div({class:'land-in'},a({href:'#landing','aria-label':'MediCare Nigeria home'},brand()),nav({class:'land-nav','aria-label':'Main'},
   a({href:'#landing',class:'land-link on','aria-current':'page'},'Home'),
   ses?a({href:'#'+HOME[ses.role],class:'land-link'},'My account'):a({href:'#login',class:'land-link'},'Patient login'),
   ses?'':a({href:'#staff-login',class:'land-link'},'Staff login'),
   navLink('Book appointment',bookAppt),navLink('View bill and pay',viewBill),navLink('Contact us',contact)))),
  main({class:'land-main'},
   section({class:'land-hero'},
    div({class:'land-hero-copy'},h1('Healthcare choices for a better living'),p('Connecting patients with doctors through innovation, making healthcare faster, easier and more accessible to everyone.'),
     div({class:'row'},btn({v:'primary',cls:'btn-lg',icon:'calplus',onClick:bookAppt},'Book your appointment today'),btn({cls:'btn-lg',icon:'card',onClick:viewBill},'View bill and pay'))),
    heroVisual()),
   panel('Our services',null,div({class:'p-body'},div({style:'display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px'},SERVICES.map(s=>div({class:'row nw',style:'padding:10px 12px;border:1px solid var(--line);border-radius:8px'},div({class:'grow',style:'flex:1'},div({class:'b6'},s.name),div({class:'xs muted'},s.desc),div({class:'xs',style:'margin-top:4px'},`${NGN(s.fee)} · ${s.mins} min · ${s.doc}`)),btn({sz:'sm',onClick:()=>bookSvc(s)},'Book')))))),
   panel('How MediCare works',null,div({class:'p-body land-steps'},
    div(div({class:'b6'},'1. Create your account'),p({class:'sm muted'},'Sign up as a patient to book appointments and manage your visits online.')),
    div(div({class:'b6'},'2. Book an appointment'),p({class:'sm muted'},'Choose a service, date and time that works for you and send your request.')),
    div(div({class:'b6'},'3. View your bill and pay'),p({class:'sm muted'},'After your visit, view your bill, see any balance and pay at the hospital.')))),
   section({id:'land-contact'},panel('Contact us',null,div({class:'p-body'},dl({class:'kv'},
    dt('Address'),dd('MediCare Nigeria, Yaba, Lagos, Nigeria'),
    dt('Phone'),dd('0803 123 4567'),
    dt('Email'),dd(a({href:'mailto:info@medicare.ng'},'info@medicare.ng')),
    dt('Opening hours'),dd('Monday to Saturday, 8:00 AM to 5:00 PM (closed on Sundays)'))))),
   div({class:'land-foot sm muted'},`© ${pYMD(today()).getFullYear()} MediCare Nigeria. All rights reserved.`)))}

/* ===== shells ===== */
function bellMenu(){const ns=myNotes();return div({style:'width:320px;max-width:calc(100vw - 24px)'},div({class:'mh row'},strong('Notifications'),span({class:'sp'}),ns.some(x=>!x.read)?button({class:'btn btn-ghost btn-sm',onClick:()=>{ns.forEach(x=>x.read=true)}},'Mark all read'):''),
 ns.length?ns.slice(0,8).map(x=>div({class:'nt'+(x.read?'':' un')},icon('bell',15),div({class:'grow'},div(x.text),div({class:'xs muted'},ago(x.at))))):empty('bell','No notifications','Updates about appointments appear here.'))}
function bell(){const un=myNotes().filter(x=>!x.read).length;return span({class:'bellc','data-menu':''},btn({v:'ghost',icon:'bell',label:`Notifications${un?`, ${un} unread`:''}`,onClick:e=>openMenu(e,bellMenu)}),un?i(un):'')}
function userMenu(){const s=S.session;return div({style:'width:260px'},div({class:'mh'},div({class:'b6',style:'color:var(--ink)'},s.name),div(ROLES[s.role])),
  hr(),button({class:'mi',onClick:()=>{S.session=null;S.menu=null;S.forms={};go('landing');toast('You have been signed out.')}},icon('out',16),'Sign out'))}
const userBtn=()=>span({'data-menu':''},button({class:'btn btn-ghost',style:'padding:0 6px','aria-label':'Account menu',onClick:e=>openMenu(e,userMenu)},span({class:'av'},ini(S.session.name)),span({class:'hm'},S.session.name.split(' ')[0]),icon('down',14)));
function StaffShell(content){const role=S.session.role,T=today(),sa=scope(S.db.appts);
 const cnt={'st-appts':sa.filter(x=>x.status==='Pending').length,'st-visits':sa.filter(x=>x.date===T&&stage(x)==='Waiting').length,'st-pay':S.db.appts.filter(x=>billable(x)&&balOf(x)>0).length};
 const tt=(NAVI[S.route]||['MediCare'])[0];
 return div({class:'staff'+(S.nav?' nav-open':'')},
  aside({class:'side','aria-label':'Main'},brand(),nav({class:'col',style:'gap:2px'},NAVS[role].map(r=>a({href:'#'+r,class:'nav-i'+(S.route===r?' on':''),'aria-current':S.route===r?'page':null},icon(NAVI[r][1],18),NAVI[r][0],cnt[r]?span({class:'cnt'},cnt[r]):''))),
   div({class:'side-foot'},div({class:'row nw'},span({class:'av'},ini(S.session.name)),div({class:'grow'},div({class:'b6 sm trunc'},S.session.name),div({class:'xs muted'},ROLES[role]))))),
  div({class:'scrim',onClick:()=>{S.nav=false}}),
  div({style:'min-width:0'},
   header({class:'top'},btn({v:'ghost',cls:'hamb',icon:'menu',label:'Open menu',onClick:()=>{S.nav=!S.nav}}),span({class:'b6'},tt),span({class:'sp'}),div({class:'clock'},icon('clock',14),fd(today())+', '+clk(now())),bell(),userBtn()),
   main({class:'page',id:'main'},content)))}
function PatientShell(content){const nv=[['pt-home','Home','home'],['pt-book','Book','calplus'],['pt-appts','Appointments','calendar'],['pt-profile','Profile','user']];
 return div({class:'pt'},
  header({class:'pt-top'},div({class:'pt-in'},brand(),nav({class:'pt-nav','aria-label':'Main'},nv.map(([r,l])=>a({href:'#'+r,class:S.route===r?'on':'','aria-current':S.route===r?'page':null},l))),span({class:'sp'}),bell(),userBtn())),
  main({class:'pt-main',id:'main'},content),nav({class:'btm','aria-label':'Main'},nv.map(([r,l,ic])=>a({href:'#'+r,class:S.route===r?'on':'','aria-current':S.route===r?'page':null},icon(ic,20),l))))}
function Restricted(){const home=HOME[S.session.role];return empty('lock','You do not have access to this page',`The ${ROLES[S.session.role]} role cannot open this area. Patient and payment records are limited to the staff who need them.`,btn({v:'primary',onClick:()=>go(home)},'Go to my home page'))}
/* ===== patient pages ===== */
const upcoming=x=>(x.status==='Pending'||x.status==='Scheduled')&&!x.end&&x.date+x.time>=today()+'00:00';
const canPtCancel=x=>(x.status==='Pending'||x.status==='Scheduled')&&!x.arr&&msAt(x.date,x.time)-now()>=72e5;
function apptRow(x,pt){const s=SVC(x.sid);const d=pYMD(x.date);
 return div({class:'ar'},div({class:'dt'},b(d.getDate()),span(MON[d.getMonth()])),div({class:'grow',style:'flex:1'},div({class:'b6'},s.name),div({class:'sm muted'},`${fd(x.date)} · ${t12(x.time)} · ${s.doc}`),x.status==='Completed'?div({class:'xs',style:'margin-top:2px'},'Payment: ',badge(payStat(x))):'',x.status==='Cancelled'&&x.reason?div({class:'xs muted'},'Reason: '+x.reason):''),
  div({class:'col',style:'align-items:flex-end;gap:6px'},badge(x.status),pt?div({class:'row'},btn({sz:'sm',v:'ghost',onClick:()=>openDrawer({type:'appt',id:x.id})},'Details'),upcoming(x)?btn({sz:'sm',v:'danger-o',disabled:!canPtCancel(x),title:canPtCancel(x)?'':'Appointments within 2 hours cannot be cancelled online. Call the hospital.',onClick:()=>openModal({type:'cancel',id:x.id,by:'Patient'})},'Cancel'):''):''))}
const b=E.b;
function PtHome(){const me=P(S.session.pid),T=today(),mine=myAppts();const up=mine.filter(upcoming).sort((x,y)=>x.date+x.time<y.date+y.time?-1:1);const nx=up[0];
 const hr=new Date(now()).getHours();const live=mine.find(x=>x.date===T&&x.arr&&!x.end);const pend=mine.filter(x=>x.status==='Pending').length;
 return div({class:'col',style:'gap:18px'},div({class:'row'},div({class:'grow'},h1(`${hr<12?'Good morning':hr<17?'Good afternoon':'Good evening'}, ${me.name.split(' ')[0]}`),p({class:'muted sm'},`Patient ID ${me.id}`)),span({class:'sp'}),btn({v:'primary',cls:'btn-lg',icon:'calplus',onClick:()=>{S.f.book.step=1;go('pt-book')}},'Book appointment')),
  live?alertBox('info',b('You are checked in. '),stage(live)==='Waiting'?'Please wait to be called for your '+SVC(live.sid).name+' visit.':'Your consultation is in progress.'):'',
  pend?alertBox('warn',b(`${pend} request${pend>1?'s':''} awaiting confirmation. `),'We will notify you once the hospital confirms.'):'',
  panel('Next appointment',btn({v:'ghost',sz:'sm',onClick:()=>go('pt-appts')},'View all'),nx?apptRow(nx,true):empty('calendar','No upcoming appointments','Book a visit in a few steps.',btn({v:'primary',onClick:()=>go('pt-book')},'Book appointment'))),
  panel('Our services',null,div({class:'p-body'},div({style:'display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px'},SERVICES.map(s=>div({class:'row nw',style:'padding:10px 12px;border:1px solid var(--line);border-radius:8px'},div({class:'grow',style:'flex:1'},div({class:'b6'},s.name),div({class:'xs muted'},s.desc),div({class:'xs',style:'margin-top:4px'},`${NGN(s.fee)} · ${s.mins} min · ${s.doc}`)),btn({sz:'sm',onClick:()=>{Object.assign(S.f.book,{step:2,sid:s.id,date:'',time:'',done:null});go('pt-book')}},'Book')))))),
  panel('Recent updates',null,(()=>{const ns=myNotes().slice(0,4);return ns.length?ns.map(n=>div({class:'li'},icon('bell',16),div({class:'grow',style:'flex:1'},div(n.text),div({class:'xs muted'},ago(n.at))))):empty('bell','No updates yet','Confirmations and changes appear here.')})()))}
function PtBook(){const f=S.f.book,T=today(),steps=['Service','Date & time','Review'];
 if(f.done){const x=A(f.done);return div({class:'col',style:'max-width:560px;gap:16px'},alertBox('ok',b('Request submitted. '),'Reference ',span({class:'mono b6'},x.id)),panel('What happens next',null,div({class:'p-body col'},div(b(SVC(x.sid).name),` · ${fd(x.date,1)} · ${t12(x.time)}`),p({class:'sm muted'},'Status: Pending. The hospital will confirm your slot, usually within a few hours. You will see the update in Notifications and on your appointments page. Pay at the hospital after your visit.'),div({class:'row'},btn({v:'primary',onClick:()=>{S.f.pta.tab='up';go('pt-appts')}},'View my appointments'),btn({onClick:()=>Object.assign(f,{step:1,sid:null,date:'',time:'',note:'',done:null})},'Book another')))))}
 const s=f.sid?SVC(f.sid):null;const days=[];for(let k=0;k<14;k++)days.push(addD(T,k));
 const tk=s&&f.date?takenAt(s.id,f.date):new Set();
 const head=div({class:'steps'},steps.map((l,k)=>[k?div({class:'bar'}):'',div({class:'st'+(f.step===k+1?' on':f.step>k+1?' done':'')},span({class:'n'},f.step>k+1?icon('check',12):k+1),l)]));
 let body;
 if(f.step===1)body=div({class:'col',role:'radiogroup','aria-label':'Choose a service'},SERVICES.map(x=>button({class:'svc',role:'radio','aria-checked':f.sid===x.id?'true':'false',onClick:()=>{f.sid=x.id;f.time=''}},span({class:'radio'}),div({class:'grow',style:'flex:1'},div({class:'b6'},x.name),div({class:'sm muted'},x.desc),div({class:'xs muted'},`${x.doc} · ${x.mins} min`)),div({class:'b6 num'},NGN(x.fee)))));
 else if(f.step===2){const allPast=d=>SLOTS.every(t=>slotState(s.id,d,t,takenAt(s.id,d),36e5)==='past');
  body=div({class:'col',style:'gap:16px'},div({class:'fld'},span({class:'lbl'},'Choose a date'),div({class:'days',role:'group','aria-label':'Dates'},days.map(d=>{const dd=pYMD(d),off=dd.getDay()===0||allPast(d);return button({class:'day','aria-pressed':f.date===d?'true':'false',disabled:off,title:off?'No slots available':'',onClick:()=>{f.date=d;f.time=''}},span(DOW[dd.getDay()]),b(dd.getDate()),span(MON[dd.getMonth()]))})),div({class:'hint'},'Closed on Sundays. Clinic hours 8:00 AM to 5:00 PM.')),
   f.date?div({class:'fld'},span({class:'lbl'},`Available times on ${fd(f.date)}`),div({class:'slots',role:'group','aria-label':'Times'},SLOTS.map(t=>{const st=slotState(s.id,f.date,t,tk,36e5);return button({class:'slot','aria-pressed':f.time===t?'true':'false',disabled:!!st,title:st==='taken'?'Already booked':st==='past'?'Too soon to book':'',onClick:()=>{f.time=t}},t12(t))})),div({class:'hint'},'Crossed-out times are booked or too close to book online.')):'')}
 else body=div({class:'col'},panel(null,null,div({class:'p-body'},dl({class:'kv'},dt('Service'),dd(s.name),dt('Doctor'),dd(s.doc),dt('Date'),dd(fd(f.date,1)),dt('Time'),dd(t12(f.time)),dt('Fee'),dd(`${NGN(s.fee)} (pay at the hospital)`)))),fld({form:'bk',key:'note',label:'Reason for visit (optional)',type:'textarea',ph:'Tell us briefly what you need help with.',onSet:v=>{f.note=v}}),(S.errs.bk||{}).form?alertBox('err',S.errs.bk.form):'');
 const next=()=>{if(f.step===1&&!f.sid)return;if(f.step===2&&!(f.date&&f.time))return;f.step++;S.errs.bk={}};
 const submit=()=>{const tk2=takenAt(s.id,f.date);const dup=myAppts().some(x=>x.sid===s.id&&x.date===f.date&&(x.status==='Pending'||x.status==='Scheduled'));
  if(tk2.has(f.time)){S.errs.bk={form:'That time was just booked by someone else. Go back and choose another time.'};return}
  if(dup){S.errs.bk={form:`You already have a ${s.name} appointment on this day. Cancel it first or pick another date.`};return}
  S.busy.bk=1;sched();setTimeout(()=>{S.busy.bk=0;const x=newAppt({pid:S.session.pid,sid:s.id,date:f.date,time:f.time,note:F('bk').note,status:'Pending',src:'Online'});notify('staff',`New appointment request from ${P(x.pid).name} (${s.name}, ${fd(x.date)} ${t12(x.time)}).`,'st-appts');f.done=x.id;S.forms.bk={};toast('Appointment request submitted.');sched()},600)};
 return div({class:'col',style:'max-width:720px;gap:16px'},h1('Book an appointment'),head,body,div({class:'row'},f.step>1?btn({icon:'left',onClick:()=>{f.step--}},'Back'):'',span({class:'sp'}),f.step<3?btn({v:'primary',disabled:f.step===1?!f.sid:!(f.date&&f.time),onClick:next},'Continue'):btn({v:'primary',busy:S.busy.bk,onClick:submit},S.busy.bk?'Submitting…':'Submit request')))}
function PtAppts(){const f=S.f.pta,mine=myAppts().sort((x,y)=>x.date+x.time<y.date+y.time?-1:1);
 const up=mine.filter(upcoming),past=mine.filter(x=>x.status==='Completed').reverse(),cx=mine.filter(x=>x.status==='Cancelled').reverse();const list=f.tab==='up'?up:f.tab==='past'?past:cx;
 return div({class:'col',style:'gap:14px;max-width:760px'},div({class:'row'},h1('My appointments'),span({class:'sp'}),btn({v:'primary',icon:'calplus',onClick:()=>go('pt-book')},'Book appointment')),
  panel(null,null,div({style:'padding:0 8px'},tabs([['up','Upcoming',up.length],['past','History',past.length],['cx','Cancelled',cx.length]],f.tab,k=>{f.tab=k})),list.length?list.map(x=>apptRow(x,true)):empty('calendar',f.tab==='up'?'No upcoming appointments':f.tab==='past'?'No visits yet':'No cancelled appointments',f.tab==='up'?'Book a visit when you need care.':'Completed visits will appear here.',f.tab==='up'?btn({v:'primary',onClick:()=>go('pt-book')},'Book appointment'):'')))}
function PtProfile(){const me=P(S.session.pid),f=S.f.prof,fm=F('prof');
 const edit=()=>{Object.assign(fm,{first:me.name.split(' ')[0],last:me.name.split(' ').slice(1).join(' '),dob:me.dob,gender:me.gender,phone:me.phone,email:me.email,addr:me.addr});S.errs.prof={};f.edit=true};
 const save=e=>{e.preventDefault();const x=validatePt(fm,{emailReq:1,self:me.id});S.errs.prof=x;if(Object.keys(x).length)return;Object.assign(me,{name:`${fm.first.trim()} ${fm.last.trim()}`,dob:fm.dob,gender:fm.gender,phone:fm.phone.replace(/\s/g,''),email:fm.email.trim(),addr:fm.addr});const acc=S.db.accounts.find(a=>a.pid===me.id);if(acc){acc.name=me.name;acc.email=me.email;S.session.name=me.name}f.edit=false;toast('Your details have been updated.')};
 return div({class:'col',style:'max-width:640px;gap:14px'},div({class:'row'},h1('My profile'),span({class:'sp'}),!f.edit?btn({icon:'edit',onClick:edit},'Edit details'):''),
  panel(null,null,f.edit?form({class:'p-body col',style:'gap:14px',onSubmit:save,novalidate:true},div({class:'grid2'},fld({form:'prof',key:'first',label:'First name',req:1}),fld({form:'prof',key:'last',label:'Last name',req:1})),div({class:'grid2'},fld({form:'prof',key:'dob',label:'Date of birth',type:'date',max:today(),req:1}),fld({form:'prof',key:'gender',label:'Gender',type:'select',options:[['Female','Female'],['Male','Male']],req:1})),div({class:'grid2'},fld({form:'prof',key:'phone',label:'Phone number',type:'tel',req:1}),fld({form:'prof',key:'email',label:'Email address',type:'email',req:1})),fld({form:'prof',key:'addr',label:'Area / address',req:1}),div({class:'row'},btn({type:'submit',v:'primary'},'Save changes'),btn({onClick:()=>{f.edit=false;S.errs.prof={}}},'Cancel')))
   :div({class:'p-body'},div({class:'row nw',style:'margin-bottom:14px'},span({class:'av',style:'width:44px;height:44px;font-size:16px'},ini(me.name)),div(div({class:'b6',style:'font-size:16px'},me.name),div({class:'sm muted mono'},me.id))),dl({class:'kv'},dt('Date of birth'),dd(`${fd(me.dob,1)} (${age(me.dob)} years)`),dt('Gender'),dd(me.gender),dt('Phone'),dd(me.phone),dt('Email'),dd(me.email||'Not provided'),dt('Address'),dd(me.addr),dt('Registered'),dd(fd(me.reg,1))))),
  alertBox('info','Only you and the hospital staff involved in your care can see these details.'))}

/* ===== staff: dashboard ===== */
function buckets(from,to){const n=diffD(from,to)+1;
 if(n===1){const ls=[];for(let x=8;x<=16;x++)ls.push((x%12||12)+(x<12?'am':'pm'));return{labels:ls,idx:(d,t)=>Math.min(8,Math.max(0,+t.slice(0,2)-8))}}
 if(n<=45){const ls=[];for(let k=0;k<n;k++){const d=pYMD(addD(from,k));ls.push(`${d.getDate()} ${MON[d.getMonth()]}`)}return{labels:ls,idx:d=>diffD(from,d)}}
 const w=Math.ceil(n/7),ls=[];for(let k=0;k<w;k++){const d=pYMD(addD(from,k*7));ls.push(`${d.getDate()} ${MON[d.getMonth()]}`)}return{labels:ls,idx:d=>Math.floor(diffD(from,d)/7)}}
function Dashboard(){const f=S.f.dash,role=S.session.role,T=today(),[from,to]=rangeOf(f.range,f.from,f.to);const inR=role;
 const all=scope(S.db.appts);const flt=x=>(f.status==='all'||x.status===f.status)&&(f.svc==='all'||x.sid===f.svc);
 const set=all.filter(x=>x.date>=from&&x.date<=to&&flt(x));const vis=set.filter(x=>x.arr);const done=set.filter(x=>x.status==='Completed'),canc=set.filter(x=>x.status==='Cancelled');
 const waits=vis.filter(x=>x.start).map(x=>x.start-x.arr);const avg=waits.length?mins(waits.reduce((q,w)=>q+w,0)/waits.length):null;
 const rev=set.reduce((q,x)=>q+paidOf(x),0),outs=set.filter(billable),outAmt=outs.reduce((q,x)=>q+balOf(x),0),outN=outs.filter(x=>balOf(x)>0).length;
 const vt=all.filter(x=>x.date===T&&x.arr&&flt(x)).length,vm=all.filter(x=>x.date>=T.slice(0,8)+'01'&&x.date<=T&&x.arr&&flt(x)).length;
 const newP=S.db.patients.filter(x=>x.reg>=from&&x.reg<=to).length,onl=Math.round(100*S.db.patients.filter(x=>x.src==='Online').length/S.db.patients.length);
 const rate=n=>set.length?Math.round(100*n/set.length)+'%':'0%';
 const K=[['pat',['admin','reception'],'Registered patients',S.db.patients.length.toLocaleString(),`${newP} new in period · ${onl}% registered online`,'users'],
  ['apt',['admin','reception','doctor'],'Total appointments',set.length.toLocaleString(),`${set.filter(x=>x.status==='Pending').length} pending · ${set.filter(x=>x.status==='Scheduled').length} scheduled`,'calendar'],
  ['vis',['admin','reception','doctor'],'Patient visits',vis.length.toLocaleString(),`Today ${vt} · This month ${vm}`,'login'],
  ['wait',['admin','reception','doctor'],'Average waiting time',avg===null?'–':avg+' min',avg===null?'No completed visits':avg>30?'Above the 30 min target':'Within the 30 min target','clock',avg>30?'warn':''],
  ['done',['admin','reception','doctor'],'Completed',done.length.toLocaleString(),`${rate(done.length)} completion rate`,'ok'],
  ['canc',['admin','reception','doctor'],'Cancelled',canc.length.toLocaleString(),`${rate(canc.length)} of appointments`,'ban'],
  ['rev',['admin','finance'],'Total revenue',NGN(rev),'Collected on appointments in period','card'],
  ['out',['admin','finance'],'Outstanding payments',NGN(outAmt),`${outN} invoice${outN===1?'':'s'} unpaid or part-paid`,'alert',outAmt>0?'bad':'']].filter(k=>k[1].includes(role));
 const bk=buckets(from,to),W=chartW(2);const vc=bk.labels.map(l=>({l,v:0})),rc=bk.labels.map(l=>({l,v:0}));
 set.forEach(x=>{const k=bk.idx(x.date,x.time);if(k<0||k>=vc.length)return;if(x.arr)vc[k].v++;rc[k].v+=paidOf(x)});
 const sc=['Completed','Scheduled','Pending','Cancelled'],scol={Completed:'var(--ok)',Scheduled:'var(--info)',Pending:'var(--c3)',Cancelled:'var(--muted)'};
 const useRev=can('revenue')&&(f.metric==='rev'||!['admin','reception','doctor'].includes(role));const bySvc=SERVICES.filter(s=>f.svc==='all'||s.id===f.svc).filter(s=>all.some(x=>x.sid===s.id)).map(s=>{const m=set.filter(x=>x.sid===s.id);return{n:s.name,v:useRev?m.reduce((q,x)=>q+paidOf(x),0):m.filter(x=>x.arr).length}});const mxS=Math.max(1,...bySvc.map(x=>x.v));
 const pend=all.filter(x=>x.status==='Pending'&&x.date>=T).sort((x,y)=>x.date+x.time<y.date+y.time?-1:1);
 const owing=S.db.appts.filter(x=>billable(x)&&balOf(x)>0).sort((x,y)=>y.date<x.date?-1:1).slice(0,6);
 const queue=all.filter(x=>x.date===T&&x.status!=='Cancelled'&&x.status!=='Pending');
 const showV=['admin','reception','doctor'].includes(role);
 return div(pageHead('Dashboard',role==='doctor'?`Your service: ${S.session.svc.map(i=>SVC(i).name).join(', ')}`:`${fd(from,1)}${from!==to?' to '+fd(to,1):''}`),
  div({class:'filters'},div({class:'fld'},span({class:'lbl'},'Date range'),seg([['1','Today'],['7','7 days'],['30','30 days'],['m','This month'],['c','Custom']],f.range,k=>{f.range=k})),
   f.range==='c'?[fld2('dfrom','From',f.from||from,v=>{f.from=v}),fld2('dto','To',f.to||to,v=>{f.to=v})]:'',
   sel('d-st','Status',f.status,[['all','All statuses'],...sc.map(s=>[s,s])],v=>{f.status=v}),sel('d-sv','Service',f.svc,svcOpts(),v=>{f.svc=v}),btn({v:'ghost',onClick:()=>Object.assign(f,{range:'30',from:'',to:'',status:'all',svc:'all'})},'Reset filters')),
  from>to?alertBox('err','The start date is after the end date. Adjust the range to see results.'):'',
  div({class:'kpis'},K.map(k=>div({class:'kpi '+(k[6]||'')},div({class:'l'},icon(k[5],15),k[2]),div({class:'v'},k[3]),div({class:'s'},k[4])))),
  !set.length&&from<=to?panel(null,null,empty('search','No appointments match these filters','Try a wider date range or clear the status and service filters.',btn({onClick:()=>Object.assign(f,{range:'30',status:'all',svc:'all'})},'Reset filters'))):
  div({class:'charts'},showV?panel('Patient visits',span({class:'xs muted'},bk.labels.length===9?'by hour':'by '+(bk.labels.length>45?'week':'day')),div({class:'cwrap'},barChart('v',vc,{w:W,color:'var(--primary)',unit:'visits',label:'Patient visits over time'}))):'',
   can('revenue')?panel('Revenue',span({class:'xs muted'},'by appointment date, ₦'),div({class:'cwrap'},barChart('r',rc,{w:W,color:'var(--c2)',money:1,area:1,label:'Revenue over time'}))):'',
   showV?panel('Appointment status',null,div({class:'p-body row',style:'gap:24px;flex-wrap:nowrap'},donut(sc.map(s=>({v:set.filter(x=>x.status===s).length,c:scol[s]})),set.length),div({class:'legend',style:'flex:1'},sc.map(s=>div({class:'row'},span({class:'row nw'},span({class:'sw',style:`background:${scol[s]}`}),s),span({class:'num b6'},set.filter(x=>x.status===s).length)))))):'',
   panel(useRev?'Revenue by service':'Visits by service',can('revenue')&&showV?seg([['visits','Visits'],['rev','Revenue']],f.metric,k=>{f.metric=k}):'',div({class:'p-body'},bySvc.map(x=>div({class:'hb'},span({class:'trunc'},x.n),div({class:'bar'},i({style:`width:${100*x.v/mxS}%`})),span({class:'num right'},useRev?NGN(x.v):x.v)))))),
  div({class:'two'},
   ['admin','reception'].includes(role)?panel('Appointment requests',btn({v:'ghost',sz:'sm',onClick:()=>go('st-appts')},'View all'),pend.length?pend.slice(0,5).map(x=>div({class:'li'},div({class:'grow',style:'flex:1'},div({class:'b6 sm'},P(x.pid).name),div({class:'xs muted'},`${SVC(x.sid).name} · ${fd(x.date)} ${t12(x.time)}`)),btn({sz:'sm',v:'primary',onClick:()=>confirmAppt(x.id)},'Confirm'))):empty('ok','No pending requests','New online requests appear here.')):'',
   ['admin','finance'].includes(role)?panel('Outstanding balances',btn({v:'ghost',sz:'sm',onClick:()=>go('st-pay')},'View payments'),owing.length?owing.map(x=>div({class:'li'},div({class:'grow',style:'flex:1'},div({class:'b6 sm'},P(x.pid).name),div({class:'xs muted'},`${SVC(x.sid).name} · ${fd(x.date)}`)),span({class:'b6 num'},NGN(balOf(x))),can('pay')?btn({sz:'sm',onClick:()=>openModal({type:'pay',id:x.id})},'Record'):'')):empty('ok','Nothing outstanding','All visits are fully paid.')):'',
   showV?panel('Today’s queue',btn({v:'ghost',sz:'sm',onClick:()=>go('st-visits')},'Open queue'),div({class:'p-body row',style:'gap:20px'},['Expected','Waiting','In consultation','Completed'].map(s=>div({style:'min-width:90px'},div({style:'font-size:24px;font-weight:600'},queue.filter(x=>stage(x)===s).length),div({class:'xs muted'},s))))):'',
  ))}
function fld2(id,l,v,fn){return div({class:'fld'},label({for:id},l),input({id,type:'date',class:'inp',value:v,onInput:e=>fn(e.target.value)}))}

/* ===== staff: appointments ===== */
function apptActions(x){const it=[{label:'View details',icon:'list',onClick:()=>openDrawer({type:'appt',id:x.id})}];const live=(x.status==='Pending'||x.status==='Scheduled')&&!x.arr;
 if(can('manage')){if(x.status==='Pending')it.push({label:'Confirm',icon:'check',onClick:()=>confirmAppt(x.id)});if(live){it.push({label:'Reschedule',icon:'redo',onClick:()=>openModal({type:'resched',id:x.id})});it.push({label:'Cancel appointment',icon:'ban',danger:1,onClick:()=>openModal({type:'cancel',id:x.id,by:'Hospital'})})}}
 if(can('runVisit')&&x.arr&&!x.end)it.push({label:'Mark completed',icon:'ok',onClick:()=>endV(x.id)});return it}
function rowMenu(id){return()=>{const x=A(id);return div(apptActions(x).map(m=>button({class:'mi'+(m.danger?' danger':''),onClick:()=>{S.menu=null;m.onClick()}},icon(m.icon,16),m.label)))}}
function Appointments(){const f=S.f.appts,T=today();const base=scope(S.db.appts).filter(x=>{
  if(f.date==='upcoming'&&x.date<T)return false;if(f.date==='today'&&x.date!==T)return false;if(f.date==='tomorrow'&&x.date!==addD(T,1))return false;if(f.date==='past'&&!(x.date<T&&x.date>=addD(T,-30)))return false;if(f.date==='on'&&f.on&&x.date!==f.on)return false;
  if(f.svc!=='all'&&x.sid!==f.svc)return false;if(f.q){const q=f.q.toLowerCase(),pt=P(x.pid);if(!(pt.name.toLowerCase().includes(q)||pt.id.toLowerCase().includes(q)||x.id.toLowerCase().includes(q)))return false}return true});
 const cn=s=>base.filter(x=>x.status===s).length;let rows=base.filter(x=>f.status==='all'||x.status===f.status);
 const key={dt:x=>x.date+x.time,pat:x=>P(x.pid).name,svc:x=>SVC(x.sid).name,st:x=>x.status}[f.sort];rows=rows.slice().sort((x,y)=>key(x)<key(y)?-f.dir:key(x)>key(y)?f.dir:0);
 const per=10,pg=Math.min(f.page,Math.max(1,Math.ceil(rows.length/per))),vis=rows.slice((pg-1)*per,pg*per);
 return div(pageHead('Appointments',can('manage')?'Confirm requests, reschedule or cancel.':'View-only for your role.',can('manage')?btn({v:'primary',icon:'calplus',onClick:()=>{S.forms.na={};openModal({type:'new'})}},'New appointment'):''),
  div({class:'filters'},div({class:'fld',style:'flex:1;min-width:220px'},label({for:'a-q'},'Search'),input({id:'a-q',class:'inp',type:'search',placeholder:'Patient name, ID or reference',value:f.q,onInput:e=>{f.q=e.target.value;f.page=1}})),
   sel('a-d','Date',f.date,[['upcoming','Today and upcoming'],['today','Today'],['tomorrow','Tomorrow'],['past','Past 30 days'],['all','All dates'],['on','Specific date…']],v=>{f.date=v;f.page=1}),f.date==='on'?fld2('a-on','Date',f.on,v=>{f.on=v;f.page=1}):'',sel('a-s','Service',f.svc,svcOpts(),v=>{f.svc=v;f.page=1})),
  panel(null,null,div({style:'padding:0 8px'},tabs([['all','All',base.length],['Pending','Pending',cn('Pending')],['Scheduled','Scheduled',cn('Scheduled')],['Completed','Completed',cn('Completed')],['Cancelled','Cancelled',cn('Cancelled')]],f.status,k=>{f.status=k;f.page=1})),
   rows.length?[div({class:'tw'},table({class:'tbl'},thead(tr(sortTh(f,'dt','Date & time'),sortTh(f,'pat','Patient'),sortTh(f,'svc','Service','hm'),sortTh(f,'st','Status'),th({class:'ht'},'Source'),th({class:'r'},span({class:'sr'},'Actions')))),
    tbody(vis.map(x=>tr({class:'clk',onClick:e=>{if(!e.target.closest('button'))openDrawer({type:'appt',id:x.id})}},td(div({class:'b6 num'},fd(x.date)),div({class:'xs muted'},t12(x.time)+(x.date===T?' · today':''))),td(who(x.pid)),td({class:'hm'},div(SVC(x.sid).name),div({class:'xs muted'},SVC(x.sid).doc)),td(badge(x.status),x.arr&&!x.end?div({class:'xs muted'},stage(x)):''),td({class:'ht muted'},x.src),
     td({class:'r'},div({class:'row',style:'justify-content:flex-end;flex-wrap:nowrap'},can('manage')&&x.status==='Pending'?btn({sz:'sm',v:'primary',onClick:()=>confirmAppt(x.id)},'Confirm'):'',can('arrive')&&x.status==='Scheduled'&&x.date===T&&!x.arr?btn({sz:'sm',onClick:()=>arrive(x.id)},'Mark arrived'):'',span({'data-menu':''},btn({sz:'sm',v:'ghost',icon:'more',label:'More actions for '+x.id,onClick:e=>openMenu(e,rowMenu(x.id))}))))))))),pager(rows.length,pg,per,n=>{f.page=n})]
   :empty('search',f.q||f.status!=='all'?'No appointments match your search':'No appointments for this view','Try another status, date or service.',btn({onClick:()=>Object.assign(f,{q:'',status:'all',date:'all',svc:'all'})},'Show all appointments'))))}
function ApptDrawer(id){const x=A(id),pt=P(x.pid),s=SVC(x.sid),acts=apptActions(x).filter(m=>m.label!=='View details');
 const ev=[];if(x.created)ev.push([x.created,`Requested (${x.src})`]);if(x.conf&&x.status!=='Pending')ev.push([x.conf,'Confirmed']);if(x.arr)ev.push([x.arr,'Arrived']);if(x.start)ev.push([x.start,`Consultation started · waited ${mins(x.start-x.arr)} min`]);if(x.end)ev.push([x.end,'Completed']);
 const pays=S.db.pay.filter(q=>q.aid===x.id);
 return drawerBox(`${s.name}`,`${x.id} · ${fd(x.date,1)} at ${t12(x.time)}`,[div({class:'row'},badge(x.status),billable(x)?badge(payStat(x)):'',x.arr&&!x.end?badge(stage(x)):''),
  dl({class:'kv'},dt('Patient'),dd(span({class:'b6'},pt.name),' ',span({class:'mono muted'},pt.id)),dt('Doctor'),dd(s.doc),dt('Fee'),dd(NGN(x.fee)),dt('Reason'),dd(x.note||'None given'),x.reason?[dt('Cancelled'),dd(`${x.cxBy}: ${x.reason}`)]:''),
  div(h4({style:'margin:0 0 8px'},'Timeline'),ul({class:'tl'},ev.map(e=>li(b(e[1]),div({class:'xs muted'},clk(e[0])))),x.status==='Cancelled'?li({class:'x'},b('Cancelled'),div({class:'xs muted'},`${x.cxBy||''}${x.reason?': '+x.reason:''}`)):'')),
  billable(x)&&S.session.role!=='doctor'?div(h4({style:'margin:0 0 8px'},'Payment'),div({class:'sm'},`Paid ${NGN(paidOf(x))} of ${NGN(x.fee)}`),pays.map(q=>div({class:'xs muted'},`${clk(q.at)} · ${NGN(q.amt)} · ${q.method}`))):''],
  div({class:'row',style:'justify-content:flex-end;width:100%'},x.status==='Pending'&&can('manage')?btn({v:'primary',onClick:()=>confirmAppt(x.id)},'Confirm'):'',can('arrive')&&x.status==='Scheduled'&&x.date===today()&&!x.arr?btn({onClick:()=>arrive(x.id)},'Mark arrived'):'',billable(x)&&balOf(x)>0&&can('pay')?btn({onClick:()=>openModal({type:'pay',id:x.id})},'Record payment'):'',acts.map(m=>btn({v:m.danger?'danger-o':'secondary',icon:m.icon,onClick:m.onClick},m.label))))}

/* ===== staff: patients ===== */
function Patients(){const f=S.f.pats,list=scopePts();const T=today();
 let rows=list.filter(x=>(f.src==='all'||x.src===f.src)&&(!f.q||[x.name,x.id,x.phone].some(v=>v.toLowerCase().includes(f.q.toLowerCase().replace(/\s/g,'')))||x.name.toLowerCase().includes(f.q.toLowerCase())));
 const key={name:x=>x.name,reg:x=>x.reg,id:x=>x.id}[f.sort];rows=rows.slice().sort((x,y)=>key(x)<key(y)?-f.dir:key(x)>key(y)?f.dir:0);
 const per=10,pg=Math.min(f.page,Math.max(1,Math.ceil(rows.length/per))),vis=rows.slice((pg-1)*per,pg*per);
 const last=pid=>{const v=S.db.appts.filter(x=>x.pid===pid&&x.arr).pop();return v?fd(v.date):'No visits'};
 return div(pageHead('Patients',S.session.role==='doctor'?'Patients seen in your service. Read-only.':`${list.length.toLocaleString()} registered patients`,can('registerPt')?btn({v:'primary',icon:'userplus',onClick:()=>{S.forms.wk={};openModal({type:'walkin'})}},'Register walk-in patient'):''),
  div({class:'filters'},div({class:'fld',style:'flex:1;min-width:220px'},label({for:'p-q'},'Search patients'),input({id:'p-q',class:'inp',type:'search',placeholder:'Name, patient ID or phone number',value:f.q,onInput:e=>{f.q=e.target.value;f.page=1}})),sel('p-s','Registered via',f.src,[['all','All'],['Online','Online'],['Walk-in','Walk-in']],v=>{f.src=v;f.page=1})),
  panel(null,null,rows.length?[div({class:'tw'},table({class:'tbl'},thead(tr(sortTh(f,'name','Patient'),th({class:'hm'},'Phone'),th({class:'ht'},'Age / gender'),sortTh(f,'reg','Registered','hm'),th({class:'ht'},'Last visit'),th('Source'))),
   tbody(vis.map(x=>tr({class:'clk',onClick:()=>openDrawer({type:'pt',id:x.id})},td(who(x.id)),td({class:'hm mono'},x.phone),td({class:'ht'},`${age(x.dob)} · ${x.gender}`),td({class:'hm'},fd(x.reg,1)),td({class:'ht'},last(x.id)),td(badge(x.src,x.src==='Online'?'info':'mute'))))))),pager(rows.length,pg,per,n=>{f.page=n})]
  :empty('search','No patients found',f.q?`Nothing matches “${f.q}”. Check the spelling or search by ID or phone.`:'No patients in this view.',can('registerPt')?btn({v:'primary',onClick:()=>{S.forms.wk={};openModal({type:'walkin'})}},'Register walk-in patient'):'')))}
function PtDrawer(id){const x=P(id),hist=S.db.appts.filter(q=>q.pid===id&&(S.session.role!=='doctor'||S.session.svc.includes(q.sid))).sort((q,w)=>q.date+q.time<w.date+w.time?1:-1);const money=S.session.role!=='doctor';
 const owed=hist.filter(billable).reduce((q,w)=>q+balOf(w),0);
 return drawerBox(x.name,x.id,[div({class:'row'},badge(x.src,x.src==='Online'?'info':'mute'),owed>0&&money?badge(NGN(owed)+' owing','err'):''),
  dl({class:'kv'},dt('Age / gender'),dd(`${age(x.dob)} years · ${x.gender}`),dt('Date of birth'),dd(fd(x.dob,1)),dt('Phone'),dd(x.phone),dt('Email'),dd(x.email||'Not provided'),dt('Address'),dd(x.addr),dt('Registered'),dd(fd(x.reg,1))),
  div(h4({style:'margin:0 0 8px'},`Appointment history (${hist.length})`),hist.length?div({style:'border:1px solid var(--line);border-radius:8px'},hist.slice(0,8).map(q=>div({class:'li',style:'cursor:pointer',onClick:()=>openDrawer({type:'appt',id:q.id})},div({class:'grow',style:'flex:1'},div({class:'sm b6'},SVC(q.sid).name),div({class:'xs muted'},`${fd(q.date,1)} · ${t12(q.time)}`)),badge(q.status),money&&billable(q)?badge(payStat(q)):''))):p({class:'sm muted'},'No appointments yet.'))],
  can('manage')?btn({v:'primary',icon:'calplus',onClick:()=>{S.forms.na={pid:id};openModal({type:'new'})}},'Book appointment'):'')}

/* ===== staff: visits ===== */
function Visits(){const f=S.f.visits,T=today();if(!f.date)f.date=T;const isT=f.date===T;const rows=scope(S.db.appts).filter(x=>x.date===f.date&&x.status!=='Cancelled'&&x.status!=='Pending').sort((x,y)=>x.time<y.time?-1:1);
 const st=s=>rows.filter(x=>stage(x)===s),ws=rows.filter(x=>x.start).map(x=>x.start-x.arr),avg=ws.length?mins(ws.reduce((q,w)=>q+w,0)/ws.length):null;
 const card=x=>{const w=waitMs(x),stg=stage(x),late=stg==='Waiting'&&mins(w)>=40;return div({class:'vc'+(late?' late':'')},div({class:'row nw'},div({class:'grow',style:'flex:1'},div({class:'b6 trunc'},P(x.pid).name),div({class:'xs muted'},`${SVC(x.sid).name} · ${t12(x.time)}`)),stg==='Waiting'?badge(mins(w)+' min','err'.slice(0,0)||(late?'err':'warn')):stg==='In consultation'?badge(`waited ${mins(x.start-x.arr)} min`,'mute'):stg==='Completed'?span({class:'xs muted'},`${mins(x.end-x.start)} min visit`):''),
  div({class:'row'},stg==='Expected'&&isT&&can('arrive')?btn({sz:'sm',icon:'login',onClick:()=>arrive(x.id)},'Mark arrived'):'',stg==='Waiting'&&can('runVisit')?btn({sz:'sm',v:'primary',icon:'play',onClick:()=>startV(x.id)},'Start visit'):'',stg==='In consultation'&&can('runVisit')?btn({sz:'sm',v:'primary',icon:'check',onClick:()=>endV(x.id)},'Complete visit'):'',btn({sz:'sm',v:'ghost',onClick:()=>openDrawer({type:'appt',id:x.id})},'Details')))};
 const lanes=[['Expected','Expected'],['Waiting','Waiting'],['In consultation','In consultation'],['Completed','Completed']];
 return div(pageHead('Visits & queue','Track arrivals, waiting time and consultations.',can('manage')?btn({v:'primary',icon:'userplus',onClick:()=>{S.forms.na={date:T,checkin:true};openModal({type:'new',walk:1})}},'Check in walk-in'):''),
  div({class:'filters'},div({class:'row'},btn({icon:'left',label:'Previous day',onClick:()=>{f.date=addD(f.date,-1)}}),fld2('v-d','Date',f.date,v=>{if(v)f.date=v}),btn({icon:'right',label:'Next day',onClick:()=>{f.date=addD(f.date,1)}}),!isT?btn({v:'ghost',onClick:()=>{f.date=T}},'Today'):''),span({class:'sp'}),isT?seg([['board','Board'],['list','List']],f.view,k=>{f.view=k}):''),
  div({class:'kpis',style:'grid-template-columns:repeat(auto-fit,minmax(150px,1fr))'},lanes.map(([k,l])=>div({class:'kpi'},div({class:'l'},l),div({class:'v'},st(k).length))),div({class:'kpi '+(avg>30?'warn':'')},div({class:'l'},'Average wait'),div({class:'v'},avg===null?'–':avg+' min'),div({class:'s'},'Arrival to consultation start'))),
  !rows.length?panel(null,null,empty('calendar','No visits for this day','Confirmed appointments appear here on their day.')):
  isT&&f.view==='board'?div({class:'board'},lanes.map(([k,l])=>div({class:'lane'},h3(l,span({class:'cnt'},st(k).length)),div({class:'lane-b'},st(k).length?st(k).map(card):div({class:'xs muted',style:'padding:8px'},'No patients'))))):
  panel('Daily visits',span({class:'xs muted'},`${rows.length} appointments`),div({class:'tw'},table({class:'tbl'},thead(tr(th('Time'),th('Patient'),th({class:'hm'},'Service'),th('Stage'),th({class:'hm'},'Arrived'),th({class:'hm'},'Started'),th({class:'hm'},'Ended'),th('Wait'))),tbody(rows.map(x=>tr({class:'clk',onClick:()=>openDrawer({type:'appt',id:x.id})},td({class:'num'},t12(x.time)),td(who(x.pid)),td({class:'hm'},SVC(x.sid).name),td(badge(stage(x))),td({class:'hm num'},x.arr?clk(x.arr):'–'),td({class:'hm num'},x.start?clk(x.start):'–'),td({class:'hm num'},x.end?clk(x.end):'–'),td({class:'num'},x.arr?mins(waitMs(x))+' min':'–'))))))))}

/* ===== staff: payments ===== */
function Payments(){const f=S.f.pay,T=today();const [from,to]=rangeOf(f.range);
 const inv=S.db.appts.filter(x=>billable(x)&&(f.range==='all'||(x.date>=from&&x.date<=to)));
 const rows0=inv.filter(x=>(f.svc==='all'||x.sid===f.svc)&&(f.st==='all'||payStat(x)===f.st)&&(!f.q||P(x.pid).name.toLowerCase().includes(f.q.toLowerCase())||x.id.toLowerCase().includes(f.q.toLowerCase())||P(x.pid).id.toLowerCase().includes(f.q.toLowerCase())));
 const out=rows0.filter(x=>balOf(x)>0),rows=(f.tab==='out'?out:rows0).slice().sort((x,y)=>x.date+x.time<y.date+y.time?1:-1);
 const per=10,pg=Math.min(f.page,Math.max(1,Math.ceil(rows.length/per))),vis=rows.slice((pg-1)*per,pg*per);
 const hist=S.db.pay.filter(q=>{const x=A(q.aid);return(f.range==='all'||(x.date>=from&&x.date<=to))&&(f.svc==='all'||x.sid===f.svc)&&(!f.q||P(q.pid).name.toLowerCase().includes(f.q.toLowerCase())||q.aid.toLowerCase().includes(f.q.toLowerCase()))}).sort((x,y)=>y.at-x.at);
 const hp=Math.min(f.page,Math.max(1,Math.ceil(hist.length/per))),hv=hist.slice((hp-1)*per,hp*per);
 const outAmt=out.reduce((q,x)=>q+balOf(x),0),col=rows0.reduce((q,x)=>q+paidOf(x),0),todayCol=S.db.pay.filter(q=>ymd(new Date(q.at))===T).reduce((q,w)=>q+w.amt,0);
 return div(pageHead('Payments','Record payments and track balances.'),
  div({class:'filters'},div({class:'fld',style:'flex:1;min-width:220px'},label({for:'y-q'},'Search'),input({id:'y-q',class:'inp',type:'search',placeholder:'Patient, ID or reference',value:f.q,onInput:e=>{f.q=e.target.value;f.page=1}})),
   sel('y-r','Visit date',f.range,[['1','Today'],['7','Last 7 days'],['30','Last 30 days'],['m','This month'],['all','All time']],v=>{f.range=v;f.page=1}),sel('y-sv','Service',f.svc,svcOpts(),v=>{f.svc=v;f.page=1}),f.tab!=='hist'?sel('y-st','Payment status',f.st,[['all','All'],['Paid','Paid'],['Partially paid','Partially paid'],['Unpaid','Unpaid']],v=>{f.st=v;f.page=1}):''),
  div({class:'kpis'},can('revenue')?[div({class:'kpi'},div({class:'l'},'Collected today'),div({class:'v'},NGN(todayCol))),div({class:'kpi'},div({class:'l'},'Collected in period'),div({class:'v'},NGN(col)))]:'',div({class:'kpi bad'},div({class:'l'},'Outstanding'),div({class:'v'},NGN(outAmt)),div({class:'s'},`${out.length} invoice${out.length===1?'':'s'}`)),div({class:'kpi'},div({class:'l'},'Fully paid'),div({class:'v'},rows0.filter(x=>payStat(x)==='Paid').length),div({class:'s'},`of ${rows0.length} billable visits`))),
  panel(null,null,div({style:'padding:0 8px'},tabs([['inv','Invoices',rows0.length],['out','Outstanding',out.length],['hist','Payment history',hist.length]],f.tab,k=>{f.tab=k;f.page=1})),
   f.tab==='hist'?(hist.length?[div({class:'tw'},table({class:'tbl'},thead(tr(th('Receipt'),th('Patient'),th({class:'hm'},'Visit'),th('Method'),th({class:'hm'},'Recorded by'),th('Date'),th({class:'r'},'Amount'))),tbody(hv.map(q=>tr(td({class:'mono'},q.id),td(who(q.pid)),td({class:'hm mono'},q.aid),td(q.method),td({class:'hm'},q.by),td({class:'num'},fd(ymd(new Date(q.at)))+', '+clk(q.at)),td({class:'r b6 num'},NGN(q.amt))))))),pager(hist.length,hp,per,n=>{f.page=n})]:empty('card','No payments recorded','Payments appear here after you record them.'))
   :rows.length?[div({class:'tw'},table({class:'tbl'},thead(tr(th('Visit'),th('Patient'),th({class:'hm'},'Service'),th({class:'r'},'Fee'),th({class:'r hm'},'Paid'),th({class:'r'},'Balance'),th('Status'),th({class:'r'},span({class:'sr'},'Action')))),
    tbody(vis.map(x=>tr({class:'clk',onClick:e=>{if(!e.target.closest('button'))openDrawer({type:'appt',id:x.id})}},td(div({class:'mono'},x.id),div({class:'xs muted'},fd(x.date))),td(who(x.pid)),td({class:'hm'},SVC(x.sid).name),td({class:'r num'},NGN(x.fee)),td({class:'r hm num'},NGN(paidOf(x))),td({class:'r b6 num'},NGN(balOf(x))),td(badge(payStat(x))),td({class:'r'},can('pay')?btn({sz:'sm',v:balOf(x)>0?'primary':'secondary',disabled:balOf(x)===0,title:balOf(x)===0?'Fully paid':'',onClick:()=>openModal({type:'pay',id:x.id})},'Record payment'):span({class:'xs muted'},'View only'))))))),pager(rows.length,pg,per,n=>{f.page=n})]
   :empty('search',f.tab==='out'?'No outstanding payments':'No invoices match','Adjust the filters or date range.',btn({onClick:()=>Object.assign(f,{q:'',st:'all',svc:'all',range:'all'})},'Show all time'))))}

/* ===== modals ===== */
function ModalHost(){const m=S.modal;if(!m)return'';
 if(m.type==='cancel'){const x=A(m.id),fm=F('cx'),by=m.by;const R=by==='Patient'?['Feeling better','Schedule clash','Travel','Booked elsewhere','Cost concern','Other']:['Doctor unavailable','Patient requested','Duplicate booking','Request declined','Other'];
  return modal({title:by==='Patient'?'Cancel this appointment?':'Cancel appointment',foot:[btn({onClick:closeModal},'Keep appointment'),btn({v:'danger',onClick:()=>{if(!fm.reason){S.errs.cx={reason:'Choose a reason.'};return}cancelAppt(x.id,fm.reason,by);S.forms.cx={};closeModal();toast(by==='Patient'?'Appointment cancelled.':`${x.id} cancelled. ${P(x.pid).name} has been notified.`)}},'Cancel appointment')]},
   div(b(SVC(x.sid).name),div({class:'sm muted'},`${fd(x.date,1)} at ${t12(x.time)}`+(by==='Hospital'?` · ${P(x.pid).name}`:''))),fld({form:'cx',key:'reason',label:'Reason',type:'select',options:R.map(r=>[r,r]),req:1}),p({class:'sm muted'},by==='Patient'?'The time slot will be released for other patients.':'The patient will receive a notification with this reason.'))}
 if(m.type==='resched'){const x=A(m.id),fm=F('rs');if(fm.date===undefined&&!fm._i){fm._i=1;fm.date=x.date;fm.time=''}
  const tk=takenAt(x.sid,fm.date||x.date,x.id);const opts=SLOTS.filter(t=>!slotState(x.sid,fm.date,t,tk,0));
  return modal({title:'Reschedule appointment',foot:[btn({onClick:()=>{S.forms.rs={};closeModal()}},'Cancel'),btn({v:'primary',onClick:()=>{const e={};if(!fm.date)e.date='Choose a date.';else if(fm.date<today())e.date='Choose today or a future date.';else if(pYMD(fm.date).getDay()===0)e.date='The hospital is closed on Sundays.';if(!fm.time)e.time='Choose a time.';S.errs.rs=e;if(Object.keys(e).length)return;resched(x.id,fm.date,fm.time);S.forms.rs={};closeModal();toast(`${x.id} moved to ${fd(fm.date)} at ${t12(fm.time)}. Patient notified.`)}},'Save new time')]},
   div(b(P(x.pid).name),div({class:'sm muted'},`${SVC(x.sid).name} · currently ${fd(x.date,1)} at ${t12(x.time)}`)),fld({form:'rs',key:'date',label:'New date',type:'date',min:today(),req:1,onSet:()=>{fm.time=''}}),
   fld({form:'rs',key:'time',label:'New time',type:'select',options:opts.map(t=>[t,t12(t)]),ph:opts.length?'Select a time':'No free times on this date',req:1}))}
 if(m.type==='pay'){const x=A(m.id),fm=F('pay');if(!fm._i||fm._for!==x.id){Object.assign(fm,{_i:1,_for:x.id,amt:String(balOf(x)),method:'Cash',ref:''})}
  const bal=balOf(x);return modal({title:'Record payment',foot:[btn({onClick:()=>{S.forms.pay={};closeModal()}},'Cancel'),btn({v:'primary',onClick:()=>{const e={},n=Number(fm.amt);if(!fm.amt||isNaN(n)||n<=0)e.amt='Enter an amount greater than zero.';else if(n>bal)e.amt=`Amount is more than the balance of ${NGN(bal)}.`;if(!fm.method)e.method='Choose a payment method.';if(fm.method!=='Cash'&&!(fm.ref||'').trim())e.ref='Enter the transaction reference.';S.errs.pay=e;if(Object.keys(e).length)return;recPay(x.id,n,fm.method,fm.ref);S.forms.pay={};closeModal();toast(`${NGN(n)} recorded for ${P(x.pid).name}. Status: ${payStat(x)}.`)}},'Save payment')]},
   div(b(P(x.pid).name),div({class:'sm muted'},`${SVC(x.sid).name} · ${x.id}`)),dl({class:'kv'},dt('Fee'),dd(NGN(x.fee)),dt('Already paid'),dd(NGN(paidOf(x))),dt('Balance'),dd(b(NGN(bal)))),
   div({class:'grid2'},fld({form:'pay',key:'amt',label:'Amount (₦)',type:'number',im:'numeric',min:1,max:bal,req:1,hint:'Enter less than the balance for a part payment.'}),fld({form:'pay',key:'method',label:'Method',type:'select',options:[['Cash','Cash'],['POS','POS'],['Bank transfer','Bank transfer']],req:1})),
   fm.method&&fm.method!=='Cash'?fld({form:'pay',key:'ref',label:'Transaction reference',ph:'e.g. POS slip or transfer ID',req:1}):'')}
 if(m.type==='walkin'){const submit=e=>{e.preventDefault();const fm=F('wk'),x=validatePt(fm,{});S.errs.wk=x;if(Object.keys(x).length)return;const pt=addPatient(fm,'Walk-in');S.forms.wk={};closeModal();toast(`${pt.name} registered as ${pt.id}.`,'ok',{label:'Book appointment',fn:()=>{S.forms.na={pid:pt.id};openModal({type:'new'})}});sched()};
  return modal({title:'Register walk-in patient',wide:1},form({class:'col',style:'gap:14px',onSubmit:submit,novalidate:true},div({class:'grid2'},fld({form:'wk',key:'first',label:'First name',req:1}),fld({form:'wk',key:'last',label:'Last name',req:1})),div({class:'grid2'},fld({form:'wk',key:'dob',label:'Date of birth',type:'date',max:today(),req:1}),fld({form:'wk',key:'gender',label:'Gender',type:'select',options:[['Female','Female'],['Male','Male']],req:1})),
   div({class:'grid2'},fld({form:'wk',key:'phone',label:'Phone number',type:'tel',ph:'0803 123 4567',req:1}),fld({form:'wk',key:'email',label:'Email (optional)',type:'email'})),fld({form:'wk',key:'addr',label:'Area / address',req:1}),div({class:'row',style:'justify-content:flex-end'},btn({onClick:closeModal},'Cancel'),btn({type:'submit',v:'primary'},'Register patient'))))}
 if(m.type==='new'){const fm=F('na'),pt=fm.pid?P(fm.pid):null;const s=fm.sid?SVC(fm.sid):null;const T=today();
  const hits=!pt&&fm.q&&fm.q.length>=2?S.db.patients.filter(x=>x.name.toLowerCase().includes(fm.q.toLowerCase())||x.id.toLowerCase().includes(fm.q.toLowerCase())||x.phone.includes(fm.q.replace(/\s/g,''))).slice(0,5):[];
  const tk=s&&fm.date?takenAt(s.id,fm.date):new Set(),opts=s&&fm.date?SLOTS.filter(t=>!slotState(s.id,fm.date,t,tk,fm.checkin?-864e5:0)):[];
  const submit=e=>{e.preventDefault();const x={};if(!fm.pid)x.q='Search for and select a patient.';if(!fm.sid)x.sid='Choose a service.';if(!fm.date)x.date='Choose a date.';else if(fm.date<T)x.date='Choose today or a future date.';else if(pYMD(fm.date).getDay()===0)x.date='The hospital is closed on Sundays.';if(!fm.time)x.time='Choose a time.';
   if(!x.sid&&!x.date&&!x.time&&takenAt(fm.sid,fm.date).has(fm.time))x.time='That time is already booked.';
   if(fm.pid&&fm.sid&&fm.date&&S.db.appts.some(q=>q.pid===fm.pid&&q.sid===fm.sid&&q.date===fm.date&&(q.status==='Pending'||q.status==='Scheduled')))x.sid='This patient already has this service booked on that day.';
   S.errs.na=x;if(Object.keys(x).length)return;const q=newAppt({pid:fm.pid,sid:fm.sid,date:fm.date,time:fm.time,note:fm.note,status:'Scheduled',src:'Staff'});if(fm.checkin&&fm.date===T)q.arr=now();notify(q.pid,`An appointment was booked for you: ${SVC(q.sid).name}, ${fd(q.date)} at ${t12(q.time)}.`,'pt-appts');S.forms.na={};closeModal();toast(fm.checkin&&fm.date===T?`${P(q.pid).name} booked and checked in.`:`${q.id} booked for ${P(q.pid).name}.`)};
  return modal({title:m.walk?'Check in walk-in patient':'New appointment',wide:1},form({class:'col',style:'gap:14px',onSubmit:submit,novalidate:true},
   pt?div({class:'row',style:'padding:8px 10px;border:1px solid var(--line);border-radius:6px'},who(pt.id),span({class:'sp'}),btn({sz:'sm',v:'ghost',onClick:()=>{fm.pid=null}},'Change')):div({class:'fld'},label({for:'na-q'},'Patient',span({class:'req'},' *')),input({id:'na-q',class:'inp',type:'search',placeholder:'Search by name, ID or phone',value:fm.q||'','aria-invalid':(S.errs.na||{}).q?'true':null,onInput:e=>{fm.q=e.target.value;delete (S.errs.na||{}).q}}),
    (S.errs.na||{}).q?div({class:'err'},icon('alert',14),S.errs.na.q):'',hits.length?div({style:'border:1px solid var(--line);border-radius:6px'},hits.map(x=>button({type:'button',class:'mi',style:'display:flex;width:100%;padding:8px 10px;border:0;background:none;cursor:pointer;border-bottom:1px solid var(--line)',onClick:()=>{fm.pid=x.id}},who(x.id)))):fm.q&&fm.q.length>=2?div({class:'hint'},'No matching patient. Register them as a walk-in first.'):''),
   div({class:'grid2'},fld({form:'na',key:'sid',label:'Service',type:'select',options:SERVICES.map(x=>[x.id,`${x.name} (${NGN(x.fee)})`]),req:1,onSet:()=>{fm.time=''}}),fld({form:'na',key:'date',label:'Date',type:'date',min:T,req:1,onSet:()=>{fm.time=''}})),
   fld({form:'na',key:'time',label:'Time',type:'select',options:opts.map(t=>[t,t12(t)]),ph:s&&fm.date?(opts.length?'Select a time':'No free times'):'Choose service and date first',req:1}),
   fld({form:'na',key:'note',label:'Note (optional)',type:'textarea'}),fm.date===T?chk('na','checkin','Patient is here now. Mark as arrived and add to the waiting list.'):'',
   div({class:'row',style:'justify-content:flex-end'},btn({onClick:closeModal},'Cancel'),btn({type:'submit',v:'primary'},m.walk?'Book and check in':'Book appointment'))))}
 return''}
function Toasts(){return div({class:'toasts','aria-live':'polite'},S.toasts.map(t=>div({class:'toast '+t.kind,role:'status'},icon(t.kind==='err'?'alert':'ok',16),span(t.msg),t.action?button({onClick:()=>{t.action.fn();S.toasts=S.toasts.filter(q=>q!==t)}},t.action.label):'')))}

/* ===== app ===== */
const PT={'pt-home':PtHome,'pt-book':PtBook,'pt-appts':PtAppts,'pt-profile':PtProfile},ST={'st-dash':Dashboard,'st-appts':Appointments,'st-patients':Patients,'st-visits':Visits,'st-pay':Payments};
function App(){let view;const ses=S.session,r=S.route;
  if(!ses)view=(r==='register'||r==='login'||r==='staff-login')?div({class:'auth-wrap'},r==='register'?Register():r==='staff-login'?StaffLogin():Login()):Landing();
 else{const pt=ses.role==='patient';let C;if(pt)C=PT[r];else C=NAVS[ses.role].includes(r)?ST[r]:null;
  let content;if(!C){content=(PT[r]||ST[r])?Restricted():(setTimeout(()=>go(HOME[ses.role]),0),'')}else content=S.loading?skeleton():C();
  view=pt?PatientShell(content):StaffShell(content)}
 const dr=S.drawer?(S.drawer.type==='appt'?ApptDrawer(S.drawer.id):PtDrawer(S.drawer.id)):'';
 return div({class:'app'},view,ses&&dr?dr:'',ModalHost(),S.menu?div({class:'pop',style:`top:${S.menu.top}px;${S.menu.right!=null?'right:'+S.menu.right+'px':'left:'+S.menu.left+'px'}`,role:'menu'},S.menu.render()):'',Toasts())}
function render(){const root=document.getElementById('root');let nv;try{nv=App()}catch(err){console.error(err);nv=div({style:'padding:40px;max-width:480px;margin:auto'},empty('alert','Something went wrong','The page could not be displayed. Please reload and try again.',btn({v:'primary',onClick:()=>location.reload()},'Reload')))}
 if(!S._v){root.appendChild(create(nv))}else patchNode(root,root.firstChild,S._v,nv);S._v=nv;
 if(S.focusSel){const el=document.querySelector(S.focusSel);if(el){el.focus();S.focusSel=null}}
 document.body.style.overflow=(S.modal||S.drawer)?'hidden':''}
setInterval(()=>{if(S.session)sched()},20000);
route(location.hash.slice(1)||'landing');
if(!S.session&&!['landing','login','register','staff-login'].includes(S.route))go('landing');
})();