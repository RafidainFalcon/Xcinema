import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,updateProfile,signOut} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getDatabase,ref,set,push,remove,onValue,onChildAdded,query,limitToLast,serverTimestamp,onDisconnect,get,update} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig={
  apiKey:"AIzaSyBrqDWbkUnzhM0ceMBFfIcfED26YeFssFk",
  authDomain:"xwatch-546f6.firebaseapp.com",
  databaseURL:"https://xwatch-546f6-default-rtdb.firebaseio.com",
  projectId:"xwatch-546f6",
  storageBucket:"xwatch-546f6.firebasestorage.app",
  messagingSenderId:"876402331807",
  appId:"1:876402331807:web:ad10f90808001b5a6992aa"
};
window.__xw=1;
const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getDatabase(app);
const $=id=>document.getElementById(id);
const vid=u=>(u.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/)||[])[1];
let me,rid,isOwner=false,player,ready=false,offset=0,state=null,unsubs=[],seeking=false,vw,rl,sp=0;
onValue(ref(db,".info/serverTimeOffset"),x=>offset=x.val()||0);
const now=()=>Date.now()+offset;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};

/* ---- أيقونات ---- */
const I={home:'<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/>',chat:'<path d="M21 12a8 8 0 0 1-11.5 7.2L3 21l1.8-6A8 8 0 1 1 21 12z"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',plus:'<path d="M12 5v14M5 12h14"/>',moon:'<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4-4"/>',send:'<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',expand:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',x:'<path d="M18 6L6 18M6 6l12 12"/>',smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14a5 5 0 0 0 8 0M9 9h.01M15 9h.01"/>',rotate:'<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>',heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',back:'<path d="M5 12h14M13 5l7 7-7 7"/>',more:'<circle cx="12" cy="5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="19" r="1.5"/>',clip:'<path d="M21 12.5l-8.5 8.5a6 6 0 0 1-8.5-8.5L13 4a4 4 0 0 1 5.7 5.7l-8.8 8.8a2 2 0 0 1-2.8-2.8L15 8"/>',mic:'<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',play:'<path d="M7 4l13 8-13 8z"/>',pause:'<path d="M8 5v14M16 5v14"/>',file:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',down:'<path d="M12 4v12M6 11l6 6 6-6M5 21h14"/>',eye:'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',wifioff:'<path d="M2 2l20 20M8.5 16.4a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 5-2.7M19 12.9a10 10 0 0 0-2.4-1.8M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8a15 15 0 0 0-10-3.7M12 20h.01"/>'};
const svg=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg>`;
document.querySelectorAll("[data-i]").forEach(e=>e.innerHTML=svg(e.dataset.i));
const toast=t=>{const d=el("div","toast",t);document.body.append(d);setTimeout(()=>d.remove(),2400)};

/* ---- الثيم والتنقل ---- */
const setTheme=t=>{document.documentElement.dataset.theme=localStorage.theme=t;$("theme").innerHTML=svg(t=="dark"?"sun":"moon")};
setTheme(document.documentElement.dataset.theme);
$("theme").onclick=()=>setTheme(document.documentElement.dataset.theme=="dark"?"light":"dark");
const views=["login","register","lobby","room","dev","moments","profile","msgs","chat","admin","banned","sup","lib"];
const show=s=>{if(!$("offline").hidden)return;vw=s;views.forEach(v=>$(v).hidden=v!==s);const m=["lobby","dev","moments","profile","msgs","admin","lib"].includes(s);$("nav").hidden=$("top").hidden=!m;$("fab").hidden=!(s=="lobby"||s=="moments");if(s=="moments")loadPosts();
  document.querySelectorAll("nav [data-go]").forEach(b=>b.classList.toggle("act",b.dataset.go==s));if(s!="room")fsOff();$("adminb").hidden=!(me&&me.email==ADMIN);if(s=="lib")XW.render($("libbody"),true,$("libv"));scrollTo(0,0)};
document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{const g=b.dataset.go;g=="soon"?toast("قريباً في التحديث القادم ✨"):g=="profile"?openProfile(me.uid):g=="msgs"?openMsgs():show(g)});

/* ---- الحساب ---- */
const M={"invalid-credential":"البريد أو كلمة المرور غير صحيحة","invalid-login-credentials":"البريد أو كلمة المرور غير صحيحة","user-not-found":"لا يوجد حساب بهذا البريد","wrong-password":"كلمة المرور غير صحيحة","invalid-email":"البريد الإلكتروني غير صالح","missing-email":"أدخل البريد الإلكتروني","email-already-in-use":"هذا البريد مستخدم مسبقاً","weak-password":"كلمة المرور ضعيفة (6 أحرف على الأقل)","network-request-failed":"تحقق من اتصالك بالإنترنت","too-many-requests":"محاولات كثيرة، حاول لاحقاً","missing-password":"أدخل كلمة المرور","user-disabled":"تم تعطيل هذا الحساب","operation-not-allowed":"تسجيل الدخول بالبريد غير مفعّل في Firebase (Authentication ‹ Sign-in method ‹ Email/Password)","internal-error":"خطأ داخلي، حاول لاحقاً"};
const E=e=>{const c=String(e&&e.code||"").replace("auth/","");console.warn("auth error:",e);return M[c]||(c?"حدث خطأ ("+c+")":"حدث خطأ، حاول مرة أخرى")};
const busy=(b,on)=>b.disabled=on;
let reg=0;
const doLogin=async()=>{const em=$("lem").value.trim(),pw=$("lpw").value,r=$("lerr");r.textContent="";
  if(!em)return r.textContent=M["missing-email"];if(!pw)return r.textContent=M["missing-password"];
  busy($("lbtn"),1);try{await signInWithEmailAndPassword(auth,em,pw)}catch(e){r.textContent=E(e)}busy($("lbtn"),0)};
$("lbtn").onclick=doLogin;$("lem").onkeydown=$("lpw").onkeydown=e=>{if(e.key=="Enter")doLogin()};
const doReg=async()=>{const n=$("rnm").value.trim(),em=$("rem").value.trim(),p=$("rpw").value,r=$("rerr");r.textContent="";
  if(!n)return r.textContent="اكتب اسمك";if(!em)return r.textContent=M["missing-email"];
  if(p.length<6)return r.textContent=M["weak-password"];if(p!==$("rpw2").value)return r.textContent="كلمتا المرور غير متطابقتين";
  busy($("rbtn"),1);reg=1;let c;
  try{c=await createUserWithEmailAndPassword(auth,em,p)}catch(e){reg=0;r.textContent=E(e);busy($("rbtn"),0);return}
  try{await updateProfile(c.user,{displayName:n});await set(ref(db,"users/"+c.user.uid),{name:n,at:serverTimestamp()})}
  catch(e){console.warn("profile save failed",e);toast("تم إنشاء الحساب لكن تعذّر حفظ الملف الشخصي")}
  reg=0;busy($("rbtn"),0);me=c.user;toast("أهلاً بك "+n);watchBan(c.user)};
$("rbtn").onclick=doReg;$("rnm").onkeydown=$("rem").onkeydown=$("rpw").onkeydown=$("rpw2").onkeydown=e=>{if(e.key=="Enter")doReg()};
const logout=async()=>{try{await signOut(auth)}catch{}location.reload()};
$("out").onclick=logout;
onAuthStateChanged(auth,u=>{me=u;
  if(!sp){sp=1;setTimeout(()=>{$("splash").classList.add("hide");setTimeout(()=>$("splash").remove(),700)},1500)}
  if(!u){unb?.();unb=null;BAN=null;if(vw!="register")show("login");return}
  if(reg)return;
  watchBan(u)});

/* ---- الغرف ---- */
let all=[];
const hue=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))%60;return 250+h};
const draw=()=>{const q=$("q").value.trim().toLowerCase(),b=$("rooms");b.innerHTML="";
  const L=all.filter(([k,r])=>r.name.toLowerCase().includes(q));
  if(!L.length)b.append(el("div","empty-s","لا توجد غرف، أنشئ غرفتك الأولى بزر +"));
  L.forEach(([k,r])=>{const d=el("div","room"),h=hue(r.name),c=el("div","cover");
    c.style.background=`linear-gradient(135deg,hsl(${h} 75% 55%),hsl(${h+25} 70% 35%))`;
    if(r.state?.v)c.append(el("span","live","● مباشر"));c.append(el("span",0,"▶"));
    const i=el("div","info");i.append(el("b",0,r.name),el("small",0,`${r.ownerName||"مالك"} · ${Object.keys(r.members||{}).length} مشاهد`));
    d.append(c,i);d.onclick=()=>enter(k,r);b.append(d)})};
function loadRooms(){if(rl)return;rl=1;onValue(ref(db,"rooms"),s=>{all=[];s.forEach(c=>all.push([c.key,c.val()]));draw()},e=>toast("تعذر تحميل الغرف: "+e.code))}
$("q").oninput=draw;
$("fab").onclick=()=>(vw=="moments"?$("pdlg"):$("dlg")).showModal();$("dcancel").onclick=()=>$("dlg").close();
$("mk").onclick=async()=>{const n=$("rname").value.trim();if(!n)return;const r=push(ref(db,"rooms"));
  try{await set(r,{name:n,owner:me.uid,ownerName:me.displayName||"مالك"})}catch(e){return toast("تعذر إنشاء الغرفة: "+e.code)}$("rname").value="";$("dlg").close();enter(r.key,{name:n,owner:me.uid})};

/* ---- مشغل يوتيوب ---- */
const s=document.createElement("script");s.src="https://www.youtube.com/iframe_api";document.head.append(s);
const mk=()=>{if(!location.protocol.startsWith("http")&&!window.__warned){window.__warned=1;alert("افتح الموقع من رابط https (مثل GitHub Pages). التشغيل من ملف محلي أو تلغرام لا يعمل مع يوتيوب.")}
  if(player||!window.YT||!YT.Player)return;
  player=new YT.Player("yt",{width:"100%",height:"100%",playerVars:{controls:0,disablekb:1,rel:0,modestbranding:1,playsinline:1,...(location.protocol.startsWith("http")?{origin:location.origin}:{})},
  events:{onReady:()=>{ready=true;state&&apply()},
  onError:e=>alert("تعذر تشغيل الفيديو (كود "+e.data+"). غالباً صاحبه منع التضمين، جرّب فيديو ثاني.")}})};
window.onYouTubeIframeApiReady=()=>{if(!$("room").hidden)mk()};

function expected(){return state.p?state.t+(now()-state.u)/1000:state.t}
function apply(){
  if(!ready||!state||!state.v)return;$("emp").hidden=true;
  player.setVolume(state.vol??80);
  if(player.getVideoData?.().video_id!==state.v){player.loadVideoById(state.v,expected());}
  else if(Math.abs(player.getCurrentTime()-expected())>2)player.seekTo(expected(),true);
  const ps=player.getPlayerState();
  if(state.p&&ps!==1&&ps!==3)player.playVideo();
  if(!state.p&&ps===1)player.pauseVideo();
}
setInterval(()=>{if(state&&ready&&!isOwner)apply();
  if(isOwner&&ready&&state?.v&&!seeking){const d=player.getDuration();if(d){$("seek").max=Math.floor(d);$("seek").value=player.getCurrentTime()}}},3000);
setInterval(()=>{if(ready&&state?.v){try{const ps=player.getPlayerState();$("tap").hidden=!(state.p&&ps!==1&&ps!==3)}catch{}}else $("tap").hidden=true;
  if(isOwner&&ready&&!seeking){try{$("seek").value=player.getCurrentTime()}catch{}}},1000);
$("tap").onclick=()=>{if(ready&&state?.v){player.seekTo(expected(),true);player.playVideo();$("tap").hidden=true}};

const push_=(o)=>set(ref(db,`rooms/${rid}/state`),{v:state?.v||null,p:state?.p||false,t:state?.t||0,vol:state?.vol??80,...o,u:serverTimestamp()}).catch(e=>alert('فشل الحفظ في قاعدة البيانات: '+e.code+'\nتأكد من Rules ومن databaseURL'));
const cur=()=>ready?player.getCurrentTime():0;
$("vgo").onclick=()=>{const v=vid($("vurl").value);if(v){push_({v,p:true,t:0});$("vurl").value=""}else alert("رابط غير صالح")};
$("pp").onclick=()=>state?.v&&push_({p:!state.p,t:cur()});
$("b10").onclick=()=>state?.v&&push_({t:Math.max(0,cur()-10)});
$("f10").onclick=()=>state?.v&&push_({t:cur()+10});
$("vol").onchange=e=>push_({vol:+e.target.value,t:cur()});
$("seek").oninput=()=>seeking=true;
$("seek").onchange=e=>{seeking=false;state?.v&&push_({t:+e.target.value})};

/* ---- دخول الغرفة ---- */
function enter(id,r){
  rid=id;isOwner=r.owner===me.uid;state=null;show("room");mk();$("rt").textContent="🎬 "+r.name;
  $("owner").hidden=!isOwner;$("del").hidden=!isOwner;$("emp").hidden=false;$("chat").innerHTML="";
  if(ready){try{player.stopVideo()}catch{}}
  const my=ref(db,`rooms/${id}/members/${me.uid}`);set(my,true);onDisconnect(my).remove();
  const R=p=>ref(db,`rooms/${id}/${p}`);
  unsubs=[
    onValue(R("state"),x=>{state=x.val();state&&apply()}),
    onValue(R("members"),x=>$("cnt").textContent="👥 "+x.size),
    onChildAdded(query(R("chat"),limitToLast(60)),x=>{const m=x.val(),d=el("div","msg");d.append(el("b",0,m.n),document.createTextNode(m.t));$("chat").append(d);$("chat").scrollTop=1e9}),
    onValue(R("stage"),x=>{const st=$("stage");st.innerHTML="";let on=false;
      for(let i=0;i<6;i++)st.append(el("div","seat"));
      let i=0;x.forEach(c=>{const seat=st.children[i++];seat.className="seat on";seat.textContent=c.val().n.slice(0,6);seat.dataset.uid=c.key;if(U[c.key]?.photo){seat.textContent="";seat.style.background=`url(${U[c.key].photo}) center/cover`}seat.onclick=()=>{if(c.key!==me.uid){tgt=c.key;$("stkt").textContent="أرسل لـ "+c.val().n;$("stkd").showModal()}};if(c.key===me.uid)on=true});
      $("seatbtn").textContent=on?"انزل من المنصة":"اصعد للمنصة";$("seatbtn").dataset.on=on;$("seatbtn").dataset.full=x.size>=6}),
    onChildAdded(query(R("reactions"),limitToLast(5)),onFx),
    onValue(R("requests"),x=>{const b=$("reqs");b.innerHTML="";$("rc").textContent=x.size?`(${x.size})`:"";
      x.forEach(c=>{const q=c.val(),d=el("div","req");d.append(el("b",0,q.title),el("small",0,"بواسطة "+q.n));
        const a=el("a",0,q.url);a.href=q.url;a.target="_blank";a.rel="noopener";d.append(a);
        if(isOwner){const r=el("div","row"),ok=el("button","pri",'✔ تشغيل'),no=el("button","danger","✖");
          ok.onclick=()=>{push_({v:q.v,p:true,t:0});remove(R("requests/"+c.key))};no.onclick=()=>remove(R("requests/"+c.key));r.append(ok,no);d.append(r)}
        b.append(d)})})
  ];
}
$("back").onclick=()=>{unsubs.forEach(u=>u());remove(ref(db,`rooms/${rid}/members/${me.uid}`));remove(ref(db,`rooms/${rid}/stage/${me.uid}`));try{player.pauseVideo()}catch{}show("lobby")};
$("del").onclick=async()=>{if(confirm("حذف الغرفة؟")){const i=rid;$("back").click();await remove(ref(db,"rooms/"+i))}};

/* ---- المنصة والدردشة والطلبات ---- */
$("seatbtn").onclick=()=>{const b=$("seatbtn"),p=ref(db,`rooms/${rid}/stage/${me.uid}`);
  if(b.dataset.on==="true")remove(p);else if(b.dataset.full==="true")alert("المنصة ممتلئة");else{set(p,{n:me.displayName||"ضيف"});onDisconnect(p).remove()}};
const send=()=>{const t=$("cm").value.trim();if(!t)return;push(ref(db,`rooms/${rid}/chat`),{n:me.displayName||"ضيف",t:t.slice(0,300)});$("cm").value=""};
$("cs").onclick=send;$("cm").onkeydown=e=>e.key==="Enter"&&send();
$("rts").onclick=()=>{const v=vid($("rtu").value),t=$("rtn").value.trim();if(!v||!t)return alert("أدخل اسم الفيديو ورابط يوتيوب صحيح");
  push(ref(db,`rooms/${rid}/requests`),{title:t,url:$("rtu").value,v,n:me.displayName||"ضيف",uid:me.uid});$("rtn").value=$("rtu").value=""};
const tab=n=>{$("chatp").style.display=n==1?"flex":"none";$("reqp").style.display=n==2?"flex":"none";$("t1").className=n==1?"act":"";$("t2").className=n==2?"act":""};
$("t1").onclick=()=>tab(1);$("t2").onclick=()=>tab(2);


/* ---- ملصقات متحركة (Google Noto Animated Emoji) ---- */
const CDN="https://fonts.gstatic.com/s/e/notoemoji/latest/";
let tgt=null,lastFx=0;
const ST=[["1f618","بوسة يمين",0],["1f618","بوسة يسار",1],["1f602","ضحك"],["1f60d","عشق"],["1f970","حب"],["1f62d","بكاء"],["1f621","غضب"],["1f612","ضيق"],["1f973","احتفال"],["1f92f","صدمة"],["1f631","خوف"],["1f60e","كوول"],["1f917","حضن"],["1f97a","رجاء"],["1f914","تفكير"],["1f634","نوم"],["1f92a","مجنون"],["1f60f","غمزة"],["1f525","نار"],["2764_fe0f","قلب"],["1f44d","إعجاب"],["1f44f","تصفيق"]];
ST.forEach(([e,n,f])=>{const b=el("button"),i=new Image();i.src=CDN+e+"/emoji.svg";i.alt=n;if(f)i.style.transform="scaleX(-1)";b.append(i,el("span",0,n));
  b.onclick=()=>{if(Date.now()-lastFx<1200)return;lastFx=Date.now();$("stkd").close();
    push(ref(db,`rooms/${rid}/reactions`),{u:me.uid,n:me.displayName||"ضيف",e,f:f||0,t:tgt,at:serverTimestamp()})};$("sg").append(b)});
$("stk").onclick=()=>{tgt=null;$("stkt").textContent="ملصقات متحركة";$("stkd").showModal()};
function onFx(x){const m=x.val();if(m.at&&now()-m.at>5000)return;fx(m);if(m.u===me.uid)setTimeout(()=>remove(x.ref),5000)}
function fx(m){
  const seat=u=>document.querySelector(`.seat[data-uid="${u}"]`);
  const w=el("div","fxw"),i=new Image();i.src=CDN+m.e+"/512.webp";if(m.f)i.style.transform="scaleX(-1)";w.append(i,el("small",0,m.n));$("fx").append(w);
  /* الملصق يبقى ثابتاً فوق صورة صاحبه على المايك (يتبع مكان المايك إذا تحرك) */
  let fb=null;const where=()=>{const e=seat(m.u);
    if(e&&e.offsetParent){const r=e.getBoundingClientRect();return[r.left+r.width/2-36,r.top+r.height/2-36]}
    if(!fb){const r=document.querySelector(".screen").getBoundingClientRect();fb=[r.left+r.width/2-36,r.bottom-100]}return fb};
  let alive=true;const place=()=>{if(!alive)return;const p=where();w.style.transform=`translate(${p[0]}px,${p[1]}px)`;requestAnimationFrame(place)};place();
  w.firstChild.animate([{transform:(m.f?"scaleX(-1) ":"")+"scale(.3)",opacity:0},{transform:(m.f?"scaleX(-1) ":"")+"scale(1.1)",opacity:1,offset:.12},{transform:(m.f?"scaleX(-1) ":"")+"scale(1)",opacity:1,offset:.85},{transform:(m.f?"scaleX(-1) ":"")+"scale(1)",opacity:0}],{duration:3200,easing:"ease-out"}).onfinish=()=>{alive=false;w.remove()}}

/* ---- ملء الشاشة ---- */
const sc=()=>document.querySelector(".screen");let land=true;
async function fsOn(){sc().classList.add("fs");$("fsb").hidden=true;$("fsx").hidden=$("fsr").hidden=false;try{await document.documentElement.requestFullscreen();await screen.orientation.lock("landscape")}catch{}}
function fsOff(){if(!sc().classList.contains("fs"))return;sc().classList.remove("fs");$("fsb").hidden=false;$("fsx").hidden=$("fsr").hidden=true;try{screen.orientation.unlock()}catch{}if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
$("fsb").onclick=fsOn;$("fsx").onclick=fsOff;
$("fsr").onclick=()=>{land=!land;try{screen.orientation.lock(land?"landscape":"portrait")}catch{}};
document.addEventListener("fullscreenchange",()=>{if(!document.fullscreenElement)fsOff()});


/* ---- رفع الصور (Cloudinary) — ضع بياناتك هنا ---- */
/* الصور تُضغط وتُحفظ داخل قاعدة بيانات Firebase مباشرة (بدون Storage أو أي خدمة خارجية) */
const shrink=(f,w,h)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{let sw=i.width,sh=i.height,sx=0,sy=0,tw,th;
  if(h){const r=w/h;if(sw/sh>r){const n=sh*r;sx=(sw-n)/2;sw=n}else{const n=sw/r;sy=(sh-n)/2;sh=n}tw=w;th=h}else{const k=Math.min(1,w/Math.max(sw,sh));tw=sw*k;th=sh*k}
  const c=document.createElement("canvas");c.width=tw;c.height=th;c.getContext("2d").drawImage(i,sx,sy,sw,sh,0,0,tw,th);c.toBlob(b=>b?ok(b):no(Error("img")),"image/jpeg",.72)};i.onerror=()=>no(Error("img"));i.src=URL.createObjectURL(f)});
const upl=async(f,w,h)=>{const b=await shrink(f,w,h);return new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(Error("read"));r.readAsDataURL(b)})};
const uerr=e=>toast("فشل حفظ الصورة: "+e.message);

/* ---- المستخدمون والملف الشخصي ---- */
let U={},ul;function loadU(){if(ul)return;ul=1;onValue(ref(db,"users"),s=>U=s.val()||{},e=>console.warn("users read failed",e.code))}
const av=(u,n,c="avs",ph)=>{const d=el("div",c),p=ph||U[u]?.photo;if(p){const i=new Image();i.src=p;d.append(i)}else d.textContent=(n||"?")[0];return d};
const ago=t=>{const s=(now()-(t||now()))/1000;return s<60?"الآن":s<3600?Math.floor(s/60)+" د":s<86400?Math.floor(s/3600)+" س":Math.floor(s/86400)+" يوم"};
async function openProfile(u){show("profile");const b=$("pbody");b.innerHTML="";
  const [s,f,cvs]=await Promise.all([get(ref(db,"users/"+u)),get(ref(db,"followers/"+u)),get(ref(db,"covers/"+u))]),d=s.val()||{},F=f.val()||{},mine=u===me.uid;
  const cv=el("div","cover3");if(cvs.val())cv.style.backgroundImage=`url(${cvs.val()})`;
  const h=el("div","phead");h.append(av(u,d.name,"avl",d.photo));
  const x=el("div","pinfo");x.append(el("h2",0,d.name||"مستخدم"),el("p","mut",d.bio||""),el("p","mut",Object.keys(F).length+" متابِع"));
  const btn=el("button",mine?"":"pri",mine?"تعديل الملف الشخصي":F[me.uid]?"إلغاء المتابعة":"متابعة");
  btn.onclick=mine?()=>{$("ename").value=d.name||me.displayName||"";$("ebio").value=d.bio||"";$("ephoto").value=$("ecover").value="";$("edlg").showModal()}
    :async()=>{const r=ref(db,`followers/${u}/${me.uid}`);const q=ref(db,`following/${me.uid}/${u}`);if(F[me.uid]){await remove(r);await remove(q)}else{await set(r,true);await set(q,true)}openProfile(u)};
  x.append(btn);if(!mine){const mb=el("button",0,"مراسلة");mb.onclick=()=>openChat(u);x.append(mb)}b.append(cv,h,x)}
$("esave").onclick=async()=>{const b=$("esave");b.disabled=true;b.textContent="جارٍ الحفظ…";
  try{const o={name:$("ename").value.trim()||me.displayName||"مستخدم",bio:$("ebio").value.trim()},p=$("ephoto").files[0],c=$("ecover").files[0];
    if(p)o.photo=await upl(p,200,200);const cv=c?await upl(c,1000,333):null;
    await update(ref(db,"users/"+me.uid),o);if(cv)await set(ref(db,"covers/"+me.uid),cv);await updateProfile(me,{displayName:o.name});
    $("edlg").close();toast("تم الحفظ");openProfile(me.uid)}catch(e){uerr(e)}
  b.disabled=false;b.textContent="حفظ"};

/* ---- اللحظات ---- */
let posts=[],pl,pend,opened=new Set();
function loadPosts(){if(pl)return;pl=1;onValue(query(ref(db,"posts"),limitToLast(20)),s=>{posts=[];s.forEach(c=>posts.unshift([c.key,c.val()]));
  if(document.activeElement?.closest("#feed"))pend=1;else drawPosts()})}
document.addEventListener("focusout",()=>{if(pend){pend=0;setTimeout(drawPosts,200)}});
function drawPosts(){const f=$("feed");f.innerHTML="";if(!posts.length)f.append(el("div","empty-s","لا توجد لحظات بعد، شارك أول لحظة بزر +"));
  posts.forEach(([k,p])=>{const c=el("article","post"),h=el("div","ph"),l=p.likes||{},n=Object.keys(l).length,mine=!!l[me.uid],pr=ref(db,`posts/${k}/likes/${me.uid}`);
    const a=av(p.u,p.n);a.onclick=()=>openProfile(p.u);const nm=el("div");nm.append(el("b",0,p.n),el("small",0,ago(p.at)));h.append(a,nm);
    if(p.u===me.uid){const x=el("button","ib");x.innerHTML=svg("trash");x.style.marginInlineStart="auto";x.onclick=()=>confirm("حذف المنشور؟")&&remove(ref(db,"posts/"+k));h.append(x)}
    const im=new Image();im.src=p.img;im.className="pimg";im.loading="lazy";const hr=el("span","bigheart");hr.innerHTML=svg("heart");const w=el("div","pw");w.append(im,hr);
    const lk=()=>mine?remove(pr):set(pr,true);
    w.ondblclick=()=>{hr.classList.remove("go");void hr.offsetWidth;hr.classList.add("go");if(!mine)lk()};
    const ac=el("div","pa"),hb=el("button","ib"+(mine?" liked":""));hb.innerHTML=svg("heart");hb.onclick=lk;
    const cb=el("button","ib");cb.innerHTML=svg("chat");ac.append(hb,cb);
    const cm=p.comments||{},cn=Object.keys(cm).length,info=el("div","pi");info.append(el("b",0,n+" إعجاب"));
    if(p.cap){const t=el("p");t.append(el("b",0,p.n+" "),document.createTextNode(p.cap));info.append(t)}
    const box=el("div","cbox");box.hidden=!opened.has(k);
    Object.values(cm).forEach(m=>{const t=el("p","cmt");t.append(el("b",0,m.n+" "),document.createTextNode(m.t));box.append(t)});
    const inp=el("input");inp.placeholder="اكتب تعليقاً…";
    inp.onkeydown=e=>{if(e.key=="Enter"&&inp.value.trim()){push(ref(db,`posts/${k}/comments`),{u:me.uid,n:me.displayName||"ضيف",t:inp.value.trim().slice(0,200),at:serverTimestamp()});inp.value=""}};
    box.append(inp);const tg=()=>{opened.has(k)?opened.delete(k):opened.add(k);box.hidden=!box.hidden};cb.onclick=tg;
    if(cn){const m=el("button","lnk","عرض "+cn+" تعليق");m.onclick=tg;info.append(m)}
    c.append(h,w,ac,info,box);f.append(c)})}
$("ppub").onclick=async()=>{const f=$("pfile").files[0];if(!f)return toast("اختر صورة");const b=$("ppub");b.disabled=true;b.textContent="جارٍ النشر…";
  try{const img=await upl(f,800);await push(ref(db,"posts"),{u:me.uid,n:me.displayName||"ضيف",img,cap:$("pcap").value.trim(),at:serverTimestamp()});
    $("pdlg").close();$("pfile").value=$("pcap").value="";toast("تم النشر")}catch(e){uerr(e)}
  b.disabled=false;b.textContent="نشر"};


/* ---- الرسائل ---- */
let peer,cid,rep,cu=[],MS=[],rd=0,UC={},FL={},ucl,onceK;
const fmt=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");
const snip=m=>m.t||({img:"صورة",once:"صورة مؤقتة",file:"ملف",aud:"رسالة صوتية"})[m.ty]||"";
async function openMsgs(){show("msgs");if(!ucl){ucl=1;onValue(ref(db,"userChats/"+me.uid),s=>{UC=s.val()||{};if(vw=="msgs")drawList()})}
  const [a,b]=await Promise.all([get(ref(db,"following/"+me.uid)),get(ref(db,"followers/"+me.uid))]);FL={...a.val(),...b.val()};drawList()}
function drawList(){const b=$("clist");b.innerHTML="";
  const ids=[...new Set([...Object.keys(UC).filter(k=>UC[k].last),...Object.keys(FL)])].filter(i=>i!=me.uid).sort((x,y)=>(UC[y]?.at||0)-(UC[x]?.at||0));
  if(!ids.length)b.append(el("div","empty-s","تابع أشخاصاً من صفحة اللحظات أو ادخل بروفايلهم لتبدأ المحادثة"));
  ids.forEach(u=>{const d=U[u]||{},c=UC[u],r=el("div","crow"+(c?.unread?" un":"")),t=el("div","ct");
    t.append(el("b",0,d.name||"مستخدم"),el("small",0,c?.last?(c.from===me.uid?"أنت: ":"")+c.last:"رحّب بـ "+(d.name||"صديقك")+" وابدأ المحادثة"));
    r.append(av(u,d.name),t);if(c?.unread)r.append(el("i","dot"));r.onclick=()=>openChat(u);b.append(r)})}
function openChat(u){peer=u;cid=[me.uid,u].sort().join("_");show("chat");const d=U[u]||{};$("cname").textContent=d.name||"مستخدم";$("cav").replaceChildren(av(u,d.name));
  rep=null;$("rbar").hidden=true;$("mt").value="";btnIc();cu.forEach(f=>f());MS=[];rd=0;
  cu=[onValue(query(ref(db,`chats/${cid}/messages`),limitToLast(60)),s=>{MS=[];s.forEach(c=>MS.push([c.key,c.val()]));drawMsgs();if(vw=="chat")markRead()}),
      onValue(ref(db,`chats/${cid}/read/${u}`),s=>{rd=s.val()||0;drawMsgs()})]}
const markRead=()=>{set(ref(db,`chats/${cid}/read/${me.uid}`),serverTimestamp());if(UC[peer]?.unread)update(ref(db,`userChats/${me.uid}/${peer}`),{unread:false})};
$("cback").onclick=()=>{cu.forEach(f=>f());cu=[];openMsgs()};
$("cname").onclick=()=>openProfile(peer);
$("cmore").onclick=()=>report(peer,null,"");
const btnIc=()=>$("sb").innerHTML=svg($("mt").value.trim()?"send":"mic");
$("mt").oninput=btnIc;$("mt").onkeydown=e=>{if(e.key=="Enter")$("sb").click()};
async function sendMsg(o){const base={u:me.uid,at:serverTimestamp()};if(rep){base.r=rep;rep=null;$("rbar").hidden=true}
  const pv=snip(o),a=serverTimestamp();
  await push(ref(db,`chats/${cid}/messages`),{...base,...o});
  await update(ref(db),{[`userChats/${me.uid}/${peer}`]:{last:pv,from:me.uid,at:a,unread:false},[`userChats/${peer}/${me.uid}`]:{last:pv,from:me.uid,at:a,unread:true}})}
$("sb").onclick=()=>{const t=$("mt").value.trim();if(!t)return recStart();$("mt").value="";btnIc();sendMsg({t:t.slice(0,1000)})};
$("att").onclick=()=>$("adlg").showModal();
$("a1").onclick=()=>$("fimg").click();$("a2").onclick=()=>$("fonce").click();$("a3").onclick=()=>$("ffile").click();
$("fimg").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;$("adlg").close();try{sendMsg({ty:"img",img:await upl(f,900)})}catch(x){uerr(x)}};
$("fonce").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;$("adlg").close();try{sendMsg({ty:"once",img:await upl(f,900)})}catch(x){uerr(x)}};
$("ffile").onchange=e=>{const f=e.target.files[0];e.target.value="";if(!f)return;$("adlg").close();if(f.size>2e6)return toast("الحد الأقصى للملف 2MB");
  const r=new FileReader();r.onload=()=>sendMsg({ty:"file",f:{n:f.name,s:f.size,d:r.result}});r.readAsDataURL(f)};
function drawMsgs(){const l=$("mlist"),nb=l.scrollHeight-l.scrollTop-l.clientHeight<120||!l.children.length;l.innerHTML="";
  MS.forEach(([k,m])=>{const mine=m.u===me.uid,b=el("div","bub "+(mine?"me":"he"));
    if(m.r){const q=el("div","rq");q.append(el("b",0,m.r.n),el("span",0,m.r.t));b.append(q)}
    if(m.ty=="img"){const i=new Image();i.src=m.img;i.className="mimg";i.onclick=()=>{$("vimg").src=m.img;$("vdlg").showModal()};b.append(i)}
    else if(m.ty=="once"){const o=el("div","once"+(m.img?"":" gone"));o.innerHTML=svg("eye");o.append(el("span",0,m.img?(mine?"صورة مؤقتة (لم تُفتح بعد)":"صورة مؤقتة · اضغط للعرض"):"تم قراءتها"));
      if(m.img&&!mine)o.onclick=()=>{onceK=k;$("vimg").src=m.img;$("vdlg").showModal()};b.append(o)}
    else if(m.ty=="file"){const f=el("div","fc"),ic=el("div","fic");ic.innerHTML=svg("file");const t=el("div");t.style.display="grid";t.append(el("b",0,m.f.n),el("small",0,(m.f.s/1024).toFixed(0)+" KB"));
      const a=el("a","ib btn");a.href=m.f.d;a.download=m.f.n;a.innerHTML=svg("down");a.style.cssText="width:38px;height:38px;padding:0;border-radius:50%";f.append(ic,t,a);b.append(f)}
    else if(m.ty=="aud"){const v=el("div","vb"),pb=el("button","ib"),au=new Audio(m.a),wf=el("div","wf");pb.innerHTML=svg("play");
      (m.w||[]).forEach(x=>{const i=el("i");i.style.height=Math.min(100,12+x*2)+"%";wf.append(i)});
      au.ontimeupdate=()=>{const p=au.currentTime/((isFinite(au.duration)&&au.duration)||m.du||1);[...wf.children].forEach((e,i)=>e.classList.toggle("on",i/wf.children.length<p))};
      au.onended=()=>pb.innerHTML=svg("play");pb.onclick=()=>{if(au.paused){au.play();pb.innerHTML=svg("pause")}else{au.pause();pb.innerHTML=svg("play")}};
      v.append(pb,wf,el("small",0,fmt(m.du||0)));b.append(v)}
    else b.append(el("span",0,m.t));
    const s=el("small"),tm=m.at?new Date(m.at).toLocaleTimeString("ar",{hour:"2-digit",minute:"2-digit"}):"";s.append(document.createTextNode(tm+(mine?(m.at&&rd>=m.at?" ✓✓":" ✓"):"")));
    const mm=el("button",0,"⋮");mm.onclick=()=>menu(k,m);s.append(mm);b.append(s);
    let tmr;b.onpointerdown=()=>tmr=setTimeout(()=>menu(k,m),500);b.onpointerup=b.onpointerleave=()=>clearTimeout(tmr);l.append(b)});
  if(nb)l.scrollTop=l.scrollHeight}
$("vdlg").onclose=()=>{if(onceK){update(ref(db,`chats/${cid}/messages/${onceK}`),{img:null,viewed:true});onceK=null}$("vimg").src=""};
function menu(k,m){const b=$("mbtns");b.innerHTML="";const A=(t,f,c)=>{const x=el("button",c,t);x.onclick=()=>{$("mdlg").close();f()};b.append(x)};
  A("رد",()=>{rep={n:m.u===me.uid?"أنت":(U[m.u]?.name||"مستخدم"),t:snip(m).slice(0,60)};const r=$("rbar");r.hidden=false;r.innerHTML="";r.append(el("span",0,"رد على: "+rep.t));const x=el("button","ib");x.innerHTML=svg("x");x.onclick=()=>{rep=null;r.hidden=true};r.append(x);$("mt").focus()});
  if(m.t)A("نسخ",()=>{navigator.clipboard?.writeText(m.t);toast("تم النسخ")});
  if(m.u!==me.uid)A("إبلاغ عن الرسالة",()=>report(m.u,k,snip(m)),"danger");
  else A("حذف الرسالة",()=>remove(ref(db,`chats/${cid}/messages/${k}`)),"danger");
  $("mdlg").showModal()}
const WHY=["رسائل مزعجة","إساءة أو تحرش","محتوى غير لائق","احتيال أو انتحال","أخرى"];
function report(u,mid,txt){const b=$("rwhy");b.innerHTML="";WHY.forEach(w=>{const x=el("button",0,w);x.onclick=async()=>{$("rdlg").close();
  await push(ref(db,"reports"),{by:me.uid,byN:me.displayName||"",u,uN:U[u]?.name||"",cid:cid||null,mid,txt:txt.slice(0,200),why:w,at:serverTimestamp()});toast("تم إرسال البلاغ للإدارة")};b.append(x)});$("rdlg").showModal()}

/* ---- الرسائل الصوتية ---- */
let mr,chunks,rt,wv,ac,t0;
async function recStart(){try{const st=await navigator.mediaDevices.getUserMedia({audio:true});mr=new MediaRecorder(st);chunks=[];wv=[];mr.ondataavailable=e=>chunks.push(e.data);mr.start();
  ac=new AudioContext();const an=ac.createAnalyser();an.fftSize=256;ac.createMediaStreamSource(st).connect(an);const buf=new Uint8Array(an.frequencyBinCount);t0=Date.now();
  rt=setInterval(()=>{an.getByteFrequencyData(buf);wv.push(Math.round(buf.reduce((a,b)=>a+b,0)/buf.length));const d=(Date.now()-t0)/1000;$("rtm").textContent=fmt(d);if(d>90)recStop(true)},200);
  $("rec").hidden=false;$("comp").hidden=true}catch{toast("اسمح بالوصول للمايكروفون")}}
function recStop(go){clearInterval(rt);const st=mr.stream,du=(Date.now()-t0)/1000;
  mr.onstop=async()=>{st.getTracks().forEach(t=>t.stop());ac.close();if(!go||du<1)return;
    const d=await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(new Blob(chunks,{type:mr.mimeType}))});
    const n=28,w=[],k=Math.max(1,wv.length/n);for(let i=0;i<n;i++)w.push(wv[Math.floor(i*k)]||2);sendMsg({ty:"aud",a:d,du,w})};
  mr.stop();$("rec").hidden=true;$("comp").hidden=false}
$("rcx").onclick=()=>recStop(false);$("rok").onclick=()=>recStop(true);


/* ---- الإدارة والحظر والدعم ---- */
const ADMIN="hrh30956@gmail.com";let BAN,unb,bt,banU,adt="stats",supU,supBack,sunsub;
const leftT=ms=>{const m=Math.max(1,Math.ceil(ms/6e4));if(m<60)return m+" دقيقة";const h=Math.floor(m/60);if(h<48)return h+" ساعة";const d=Math.floor(h/24);return d<730?d+" يوم":Math.floor(d/365)+" سنة"};
function watchBan(u){unb?.();BAN=null;let got=0;const go=()=>{if(!got){got=1;applyBan()}};
  unb=onValue(ref(db,"bans/"+u.uid),s=>{got=1;BAN=s.val();applyBan()},e=>{console.warn("bans read failed:",e.code);go()});
  setTimeout(go,6000)}
function applyBan(){clearTimeout(bt);const act=BAN&&(BAN.until==0||BAN.until>now());
  if(act){show("banned");$("bdet").textContent=(BAN.reason?"السبب: "+BAN.reason+" — ":"")+(BAN.until?"ينتهي بعد "+leftT(BAN.until-now()):"حظر دائم");if(BAN.until)bt=setTimeout(applyBan,Math.min(BAN.until-now()+500,2e9))}
  else if(!vw||["login","register","banned"].includes(vw)){show("lobby");loadRooms();loadU()}}
$("bout").onclick=logout;$("bsup").onclick=()=>openSup(me.uid,()=>show("banned"));
$("dsup").onclick=()=>openSup(me.uid,()=>show("dev"));
function openSup(uid,back){supU=uid;supBack=back;show("sup");$("sname").textContent=uid===me.uid?"الدعم الفني":(U[uid]?.name||"مستخدم");sunsub?.();
  sunsub=onValue(query(ref(db,"support/"+uid),limitToLast(80)),s=>{const l=$("smlist");l.innerHTML="";
    s.forEach(c=>{const m=c.val(),b=el("div","bub "+(m.f===me.uid?"me":"he"));b.append(el("span",0,m.t),el("small",0,(m.adm?"الإدارة · ":"")+(m.at?new Date(m.at).toLocaleTimeString("ar",{hour:"2-digit",minute:"2-digit"}):"")));l.append(b)});l.scrollTop=l.scrollHeight});
  if(me.email==ADMIN&&uid!==me.uid)update(ref(db,"supportMeta/"+uid),{unread:false})}
$("sback").onclick=()=>{sunsub?.();supBack()};
$("ssend").onclick=async()=>{const t=$("st").value.trim();if(!t)return;$("st").value="";const a=serverTimestamp(),adm=me.email==ADMIN;
  await push(ref(db,"support/"+supU),{f:me.uid,t:t.slice(0,800),at:a,adm});
  await update(ref(db,"supportMeta/"+supU),adm?{last:t.slice(0,60),at:a,unread:false}:{name:me.displayName||"مستخدم",last:t.slice(0,60),at:a,unread:true})};
$("st").onkeydown=e=>{if(e.key=="Enter")$("ssend").click()};

[["stats","الإحصاءات"],["users","المستخدمون"],["bans","المحظورون"],["reps","البلاغات"],["sup","الدعم"]].forEach(([k,n])=>{const x=el("button",0,n);x.dataset.t=k;x.onclick=()=>adTab(k);$("atabs").append(x)});
$("adminb").onclick=()=>{show("admin");adTab(adt)};
function banDlg(uid,name){banU=uid;$("btitle").textContent="حظر "+(name||"مستخدم");$("bdlg").showModal()}
$("bgo").onclick=async()=>{const un=$("bunit").value,n=+$("bnum").value||1,ms={m:6e4,h:36e5,d:864e5,y:31536e6}[un];
  await set(ref(db,"bans/"+banU),{until:un=="p"?0:now()+n*ms,reason:$("brs").value.trim(),at:serverTimestamp(),name:U[banU]?.name||""});$("bdlg").close();$("brs").value="";toast("تم الحظر");adTab(adt)};
async function adTab(t){adt=t;[...$("atabs").children].forEach(b=>b.classList.toggle("act",b.dataset.t==t));const b=$("abody");b.innerHTML="";
  const g=async p=>(await get(ref(db,p))).val()||{},btn=(x,f,c)=>{const y=el("button",c,x);y.onclick=f;return y};
  const row=(box,u,n,sub,...bs)=>{const r=el("div","crow"),x=el("div","ct");x.append(el("b",0,n||"مستخدم"),el("small",0,sub||""));r.append(av(u,n),x);bs.forEach(y=>r.append(y));box.append(r);return r};
  const none=x=>b.append(el("div","empty-s",x));
  if(t=="stats"){const [r,bn]=await Promise.all([g("reports"),g("bans")]),w=el("div","grid");
    [["المستخدمون",Object.keys(U).length],["الغرف",all.length],["البلاغات",Object.keys(r).length],["المحظورون",Object.keys(bn).length]].forEach(([a,n])=>{const c=el("div","card");c.append(el("h2",0,n),el("p","mut",a));w.append(c)});b.append(w)}
  else if(t=="users"){const bn=await g("bans"),q=el("input"),L=el("div");q.placeholder="ابحث بالاسم…";b.append(q,L);
    const d=()=>{L.innerHTML="";Object.entries(U).filter(([k,v])=>(v.name||"").toLowerCase().includes(q.value.toLowerCase())).forEach(([k,v])=>row(L,k,v.name,bn[k]?"محظور":k,
      bn[k]?btn("رفع الحظر",async()=>{await remove(ref(db,"bans/"+k));adTab("users")}):btn("حظر",()=>banDlg(k,v.name),"danger")))};q.oninput=d;d()}
  else if(t=="bans"){const bn=await g("bans"),ks=Object.keys(bn);
    if(!ks.length)return none("لا يوجد محظورون");
    b.append(btn("رفع الحظر عن الجميع",async()=>{if(confirm("رفع الحظر عن جميع المحظورين؟")){await remove(ref(db,"bans"));adTab("bans")}},"danger"));
    ks.forEach(k=>{const x=bn[k];row(b,k,x.name||U[k]?.name,(x.until?(x.until<now()?"منتهي":"ينتهي بعد "+leftT(x.until-now())):"دائم")+(x.reason?" · "+x.reason:""),btn("رفع",async()=>{await remove(ref(db,"bans/"+k));adTab("bans")}))})}
  else if(t=="reps"){const rp=await g("reports"),ks=Object.keys(rp).reverse();if(!ks.length)return none("لا توجد بلاغات");
    ks.forEach(k=>{const r=rp[k],c=el("div","card");c.style.cssText="margin-bottom:10px;display:grid;gap:8px";
      c.append(el("b",0,`${r.why} — ضد ${r.uN||r.u}`),el("small",0,`بواسطة ${r.byN||r.by}${r.txt?" · «"+r.txt+"»":""}`));
      const a=el("div","row");a.append(btn("حظر المستخدم",()=>banDlg(r.u,r.uN),"danger"));
      if(r.mid)a.append(btn("حذف الرسالة",()=>remove(ref(db,`chats/${r.cid}/messages/${r.mid}`)).then(()=>toast("تم الحذف"))));
      a.append(btn("إغلاق البلاغ",async()=>{await remove(ref(db,"reports/"+k));adTab("reps")}));c.append(a);b.append(c)})}
  else if(t=="sup"){const sm=await g("supportMeta"),ks=Object.keys(sm).sort((x,y)=>(sm[y].at||0)-(sm[x].at||0));if(!ks.length)return none("لا توجد رسائل دعم");
    ks.forEach(k=>{const r=row(b,k,sm[k].name,sm[k].last);if(sm[k].unread)r.append(el("i","dot"));r.onclick=()=>openSup(k,()=>{show("admin");adTab("sup")})})}}

/* ---- تثبيت التطبيق ---- */
let ip;addEventListener("beforeinstallprompt",e=>{e.preventDefault();ip=e;$("inst").hidden=false});
$("inst").onclick=async()=>{if(!ip)return;ip.prompt();await ip.userChoice;ip=null;$("inst").hidden=true};
