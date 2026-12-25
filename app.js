"use strict";
/* شریفه — Dari daily food + reminder PWA. All data stays on this phone (localStorage). */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const fa=n=>String(n).replace(/[0-9]/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]);
const store={
  get(k,d){try{const v=localStorage.getItem("sharifa."+k);return v?JSON.parse(v):d}catch(e){return d}},
  set(k,v){try{localStorage.setItem("sharifa."+k,JSON.stringify(v))}catch(e){}}
};

/* ---- Kabul time ---- */
function kabulNow(){
  const p=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kabul",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false}).formatToParts(new Date());
  const o={};p.forEach(x=>o[x.type]=x.value);
  const date=`${o.year}-${o.month}-${o.day}`;
  const wd=new Date(Date.UTC(+o.year,+o.month-1,+o.day)).getUTCDay(); // 0 Sun..6 Sat
  return {date,wd,hh:+o.hour%24,mm:+o.minute,hm:`${String(+o.hour%24).padStart(2,"0")}:${o.minute}`};
}
const DAY_FA={6:"شنبه",0:"یکشنبه",1:"دوشنبه",2:"سه‌شنبه",3:"چهارشنبه",4:"پنجشنبه",5:"جمعه"};
const WEEK_ORDER=[6,0,1,2,3,4,5];
const MEAL_META=[
  {id:"breakfast",name:"صبحانه",ico:"🌅",time:"07:30",kcal:"حدود ۴۵۰ کالری"},
  {id:"lunch",name:"چاشت",ico:"☀️",time:"13:00",kcal:"حدود ۶۵۰ کالری"},
  {id:"snack",name:"میان‌وعده",ico:"🍎",time:"16:00",kcal:"حدود ۲۰۰ کالری"},
  {id:"dinner",name:"شام",ico:"🌙",time:"19:30",kcal:"حدود ۶۰۰ کالری"}
];
/* Afghan week, adapted to universal rules: low salt, low sugar, measured oil */
const MEALS={
6:["۱ تخم‌مرغ آب‌پز + ۱ نان گندم + ۱ گیلاس شیر + ۱ مالته",
   "برنج ۱ پیاله + مرغ بدون پوست به اندازهٔ کف دست + سالاد بزرگ با لیمو",
   "چارمغز مشت کوچک + کشمش کم (مجموع ۲۰ تا ۳۰ گرام)",
   "دال + ۱ نان + پالک پخته + سالاد"],
0:["جو دوسر پخته در شیر + کیله + ۴ نیم چارمغز",
   "گوشت کم‌چرب تکهٔ کوچک + برنج ۱ پیاله + سالاد + زردک پخته",
   "ماست کم‌چرب + ۳ خرما",
   "شوربای مرغ و سبزی + ۱ نان + سالاد"],
1:["ماست کم‌چرب + ۱ نان + سیب + بادام مشت کوچک",
   "ماهی کاملاً پخته + برنج ۱ پیاله + سبزی پخته + سالاد با لیمو",
   "۱ گیلاس شیر + ۳ خرما",
   "شوربای عدس + سالاد + ۱ نان"],
2:["۱ تخم‌مرغ آب‌پز + ۱ نان + شیر + مالته",
   "لوبیا + برنج ۱ پیاله + ماست + سالاد",
   "مالته + چارمغز مشت کوچک",
   "آشک گندنه‌ای بی‌گوشت، بشقاب کوچک ۱۰ تا ۱۲ دانه + ماست کم‌چرب + سس رومی کم‌روغن + سالاد زیاد (نان و برنج نه)"],
3:["جو دوسر در شیر + بادام + کشمش کم",
   "ماکارونی پخته ۱ پیاله + دال یا مرغ بدون پوست + سس رومی کم‌نمک، روغن ۱ قاشق چای + سالاد نیم بشقاب",
   "کیله + ماست کم‌چرب",
   "دال کاسهٔ کوچک + سبزی پخته + ۱ نان + دوغ کم‌نمک"],
4:["۱ تخم‌مرغ آب‌پز + ۱ نان + سیب + ماست",
   "گوشت کم‌چرب تکهٔ کوچک + برنج ۱ پیاله + سالاد با لیمو",
   "شیر + ۲ خرما + چارمغز",
   "ماهی پخته + سالاد + ۱ نان + چتنی کم‌نمک"],
5:["۱ تخم‌مرغ آب‌پز + پنیر کم‌نمک تکهٔ کوچک + ۱ نان + چای بی‌شکر",
   "قابلی با گوشت کم‌چرب، برنج کمتر + سالاد + ماست (کشمش و زردک داخل برنج کم)",
   "میوهٔ تازه + بادام مشت کوچک",
   "شوربای سبزی و لوبیا + ۱ نان (ماهی ۲ بار، به‌جای این: منتو ۴ تا ۵ دانهٔ کوچک بخارپز، گوشت کم‌چرب + ماست کم‌چرب، بی‌نان و برنج)"]
};
const REMIND_DEFAULTS=[
  {id:"medicine",name:"دوای صبح",ico:"💊",time:"07:00",on:true,msg:"وقت دوای صبح است"},
  {id:"breakfast",name:"صبحانه",ico:"🌅",time:"07:30",on:true,msg:"وقت صبحانه است"},
  {id:"lunch",name:"چاشت",ico:"☀️",time:"13:00",on:true,msg:"وقت چاشت است"},
  {id:"snack",name:"میان‌وعده",ico:"🍎",time:"16:00",on:true,msg:"وقت میان‌وعده است"},
  {id:"dinner",name:"شام",ico:"🌙",time:"19:30",on:true,msg:"وقت شام است"},
  {id:"walk",name:"قدم زدن",ico:"🚶‍♀️",time:"20:00",on:true,msg:"وقت قدم زدن آرام است"},
  {id:"sleep",name:"خواب",ico:"😴",time:"22:30",on:true,msg:"وقت خواب است؛ تلفون را دور بگذارید"}
];
let reminders=store.get("reminders",null);
if(!Array.isArray(reminders)||!reminders.length)reminders=JSON.parse(JSON.stringify(REMIND_DEFAULTS));
let logs=store.get("logs",{});
function todayLog(){
  const {date}=kabulNow();
  if(!logs[date])logs[date]={meals:{},water:0,med:false,watch:{}};
  if(!logs[date].watch)logs[date].watch={};
  return logs[date];
}
function saveLogs(){store.set("logs",logs)}
function toast(t){const el=$("#toast");el.textContent=t;el.hidden=false;clearTimeout(el._t);el._t=setTimeout(()=>el.hidden=true,2600)}

/* ---- navigation ---- */
$$(".nav-btn").forEach(b=>b.onclick=()=>{
  $$(".nav-btn").forEach(x=>x.classList.toggle("active",x===b));
  $$(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+b.dataset.page));
  window.scrollTo({top:0});
});

/* ---- today ---- */
function renderToday(){
  const k=kabulNow(),log=todayLog(),meals=MEALS[k.wd];
  $("#todayLine").textContent=`امروز ${DAY_FA[k.wd]} — وقت کابل ${fa(k.hm)}`;
  const doneCount=MEAL_META.filter(m=>log.meals[m.id]).length;
  let nextIdx=MEAL_META.findIndex((m,i)=>!log.meals[m.id]&&k.hm<=m.time);
  if(nextIdx<0)nextIdx=MEAL_META.findIndex(m=>!log.meals[m.id]);
  const heroBtn=$("#heroDone");
  if(nextIdx<0){
    $("#heroLabel").textContent="آفرین 🌿";
    $("#heroMeal").textContent="همهٔ غذای امروز خورده شد";
    $("#heroFood").textContent="آب، قدم زدن و خواب آرام را فراموش نکنید.";
    heroBtn.hidden=true;
  }else{
    const m=MEAL_META[nextIdx];
    $("#heroLabel").textContent=`وعدهٔ بعدی — ساعت ${fa(m.time)}`;
    $("#heroMeal").textContent=`${m.ico} ${m.name}`;
    $("#heroFood").textContent=meals[nextIdx];
    heroBtn.hidden=false;heroBtn.textContent="خوردم ✓";
    heroBtn.onclick=()=>{log.meals[m.id]=true;saveLogs();renderToday();toast("ثبت شد ✓")};
  }
  $("#progressLine").textContent=`امروز ${fa(doneCount)} از ۴ وعده خورده شد`;
  $("#mealCards").innerHTML=MEAL_META.map((m,i)=>`
    <div class="card meal"><div class="meal-ico">${m.ico}</div><div class="meal-body">
      <div class="meal-head"><h3>${m.name}</h3><span class="meal-time">ساعت ${fa(m.time)} · ${m.kcal}</span></div>
      <p class="meal-food">${meals[i]}</p>
      <button class="big-btn ${log.meals[m.id]?"done":"gold"}" data-meal="${m.id}">${log.meals[m.id]?"خورده شد ✓":"خوردم ✓"}</button>
    </div></div>`).join("");
  $$("[data-meal]").forEach(b=>b.onclick=()=>{
    log.meals[b.dataset.meal]=!log.meals[b.dataset.meal];saveLogs();renderToday();
  });
  /* water */
  $("#waterRow").innerHTML=Array.from({length:8},(_,i)=>
    `<button class="drop ${i<log.water?"full":""}" data-water="${i+1}" aria-label="گیلاس ${fa(i+1)}">💧</button>`).join("");
  $$("[data-water]").forEach(b=>b.onclick=()=>{
    const n=+b.dataset.water;log.water=(log.water===n?n-1:n);saveLogs();renderToday();
  });
  $("#waterLine").textContent=`امروز ${fa(log.water)} گیلاس آب`;
  const med=$("#medBtn");
  med.textContent=log.med?"دوای صبح خورده شد ✓":"دوایم را خوردم ✓";
  med.className="big-btn "+(log.med?"done":"outline");
  med.onclick=()=>{log.med=!log.med;saveLogs();renderToday()};
  renderWatch();
}

/* ---- daily watch ---- */
const WATCH=[
  {id:"energy",q:"انرژی امروز چطور است؟",opts:["کم","متوسط","خوب"]},
  {id:"heart",q:"ضربان قلب تیز است؟",opts:["نه","بلی"]},
  {id:"shake",q:"لرزش دست دارید؟",opts:["نه","بلی"]},
  {id:"heat",q:"گرمی و عرق زیاد است؟",opts:["نه","بلی"]},
  {id:"sleep",q:"خواب دیشب چطور بود؟",opts:["بد","خوب"]},
  {id:"salt",q:"نمک کم خوردم؟",opts:["نه","بلی"]},
  {id:"sweet",q:"شیرینی نخوردم؟",opts:["نه","بلی"]},
  {id:"fever",q:"تب یا گلودرد شدید دارید؟",opts:["نه","بلی"]},
  {id:"walkMin",q:"امروز چند دقیقه قدم زدید؟",opts:["۰","۱۰","۲۰","۳۰+"]}
];
function renderWatch(){
  const log=todayLog();
  $("#watchBox").innerHTML=WATCH.map(w=>`
    <div class="watch-q"><p>${w.q}</p><div class="chips">
    ${w.opts.map(o=>`<button class="chip ${log.watch[w.id]===o?"sel":""}" data-watch="${w.id}" data-val="${o}">${o}</button>`).join("")}
    </div></div>`).join("");
  $$("[data-watch]").forEach(b=>b.onclick=()=>{
    log.watch[b.dataset.watch]=b.dataset.val;saveLogs();renderWatch();
  });
  const bind=(id,key)=>{const el=$(id);el.value=log[key]||"";el.oninput=()=>{log[key]=el.value;saveLogs();watchAlert()}};
  bind("#bpSys","bpSys");bind("#bpDia","bpDia");bind("#sugar","sugar");bind("#weight","weight");
  watchAlert();
}
function watchAlert(){
  const log=todayLog();let msgs=[];
  if(log.watch.fever==="بلی")msgs.push("⚠ تب یا گلودرد شدید با Thyrozol عاجل است: همان روز داکتر و آزمایش شمارش خون.");
  const s=parseInt(log.bpSys),d=parseInt(log.bpDia);
  if(s>=180||d>=120)msgs.push("⚠ فشار خون بسیار بلند است: آرام بنشینید، دوباره اندازه کنید و اگر باز هم بلند بود عاجل کمک بگیرید.");
  $("#watchAlert").innerHTML=msgs.map(m=>`<div class="alert">${m}</div>`).join("");
}

/* ---- week ---- */
function renderWeek(){
  const k=kabulNow();
  $("#weekBox").innerHTML=WEEK_ORDER.map(wd=>`
    <div class="card day ${wd===k.wd?"today-day":""}">
      <button class="day-head" data-day="${wd}"><h3>${DAY_FA[wd]} ${wd===k.wd?'<span class="today-tag">امروز</span>':""}</h3><span class="chev">▾</span></button>
      <div class="day-meals" ${wd===k.wd?"":"hidden"}>
        ${MEAL_META.map((m,i)=>`<p><b>${m.ico} ${m.name} — ساعت ${fa(m.time)}:</b> ${MEALS[wd][i]}</p>`).join("")}
      </div>
    </div>`).join("");
  $$("[data-day]").forEach(b=>b.onclick=()=>{
    const box=b.nextElementSibling;box.hidden=!box.hidden;
  });
}

/* ---- reminders ---- */
function renderReminders(){
  $("#remindBox").innerHTML=reminders.map(r=>`
    <div class="card remind-row"><div class="meal-ico">${r.ico}</div>
      <div class="remind-body"><h3>${r.name}</h3><p class="remind-time">${fa(r.time)}</p></div>
      <input type="time" value="${r.time}" data-rtime="${r.id}" aria-label="وقت ${r.name}">
      <label class="switch"><input type="checkbox" ${r.on?"checked":""} data-ron="${r.id}" aria-label="روشن یا خاموش ${r.name}"><i></i></label>
    </div>`).join("");
  $$("[data-rtime]").forEach(el=>el.onchange=()=>{
    const r=reminders.find(x=>x.id===el.dataset.rtime);r.time=el.value||r.time;
    store.set("reminders",reminders);toast("وقت یادآوری ذخیره شد ✓");
  });
  $$("[data-ron]").forEach(el=>el.onchange=()=>{
    const r=reminders.find(x=>x.id===el.dataset.ron);r.on=el.checked;
    store.set("reminders",reminders);
  });
  notifState();
}
function notifState(){
  const el=$("#notifState");
  if(!("Notification"in window)){el.textContent="این مرورگر اعلان ندارد؛ یادآوری داخل اپ کار می‌کند.";return}
  el.textContent=Notification.permission==="granted"?"✅ اجازهٔ اعلان داده شده است."
    :Notification.permission==="denied"?"⛔ اجازهٔ اعلان بند است. در تنظیمات تلفون، اعلان این اپ را روشن کنید."
    :"هنوز اجازه داده نشده است. دکمهٔ بالا را بزنید.";
}
async function notify(title,body){
  if(!("Notification"in window)||Notification.permission!=="granted")return false;
  try{
    const reg=await navigator.serviceWorker?.getRegistration();
    if(reg&&reg.showNotification){await reg.showNotification(title,{body,icon:"icon-192.png",badge:"icon-192.png",dir:"rtl",lang:"fa"});return true}
    new Notification(title,{body,icon:"icon-192.png",dir:"rtl",lang:"fa"});return true;
  }catch(e){return false}
}
$("#notifBtn").onclick=async()=>{
  if(!("Notification"in window)){toast("این مرورگر اعلان ندارد");notifState();return}
  const p=await Notification.requestPermission();notifState();
  if(p==="granted"){await notify("شریفه 🔔","یادآوری روشن شد. آفرین!");toast("یادآوری روشن شد ✓")}
  else toast("اجازه داده نشد؛ یادآوری داخل اپ کار می‌کند");
};
$("#testBtn").onclick=async()=>{
  showBanner({id:"test",name:"آزمایش یادآوری",msg:"این یک یادآوری آزمایشی است. اگر این را می‌بینید، یادآوری داخل اپ کار می‌کند."});
  const ok=await notify("شریفه — آزمایش یادآوری","اگر این اعلان را می‌بینید، اعلان تلفون کار می‌کند.");
  if(!ok)toast("اعلان تلفون هنوز روشن نیست؛ اول «یادآوری را روشن کن» را بزنید");
};
let bannerFor=null;
function showBanner(r){
  bannerFor=r;
  const b=$("#banner");
  const isMeal=MEAL_META.some(m=>m.id===r.id);
  b.innerHTML=`<h3>🔔 ${r.msg}</h3><p>${r.name} — وقت کابل ${fa(kabulNow().hm)}</p>
    <div class="row"><button class="b-done">${isMeal?"خوردم ✓":"فهمیدم ✓"}</button><button class="b-later">بعداً</button></div>`;
  b.hidden=false;
  b.querySelector(".b-done").onclick=()=>{
    if(isMeal){const log=todayLog();log.meals[r.id]=true;saveLogs();renderToday()}
    if(r.id==="medicine"){const log=todayLog();log.med=true;saveLogs();renderToday()}
    b.hidden=true;bannerFor=null;
  };
  b.querySelector(".b-later").onclick=()=>{b.hidden=true;bannerFor=null};
}
function checkReminders(){
  const k=kabulNow();
  const fired=store.get("fired",{});
  reminders.filter(r=>r.on&&r.time===k.hm).forEach(r=>{
    const key=k.date+"|"+r.id;
    if(fired[key])return;
    fired[key]=1;store.set("fired",fired);
    showBanner(r);notify("شریفه 🔔",r.msg);
  });
}
setInterval(()=>{checkReminders()},20000);

/* ---- install ---- */
let deferredPrompt=null;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
const isStandalone=()=>window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
function renderInstall(){
  const html=isStandalone()
    ?`<h3>✅ اپ نصب شده است</h3><p class="hint">شریفه روی صفحهٔ اصلی تلفون شما است و بدون انترنت هم کار می‌کند.</p>`
    :deferredPrompt
    ?`<h3>اپ را نصب کنید 📲</h3><p class="hint">بعد از نصب، بدون انترنت هم باز می‌شود.</p><button class="big-btn gold" id="installBtn">نصب کن</button>`
    :isIOS
    ?`<h3>نصب روی آیفون 📲</h3><p class="hint">۱) دکمهٔ <b>Share</b> (مربع با تیر بالا) را بزنید.<br>۲) <b>Add to Home Screen</b> را انتخاب کنید.<br>۳) <b>Add</b> را بزنید. بعد بدون انترنت هم کار می‌کند.</p>`
    :`<h3>نصب روی تلفون 📲</h3><p class="hint">در مرورگر، منوی ⋮ را بزنید و <b>Install app</b> یا <b>Add to Home screen</b> را انتخاب کنید. بعد بدون انترنت هم کار می‌کند.</p>`;
  ["#installBox","#installBox2"].forEach(sel=>{const el=$(sel);el.innerHTML=html;el.hidden=false});
  $$("#installBtn").forEach(b=>b.onclick=async()=>{
    if(!deferredPrompt)return;
    deferredPrompt.prompt();
    const choice=await deferredPrompt.userChoice;
    if(choice.outcome==="accepted")toast("نصب شد ✓");
    deferredPrompt=null;renderInstall();
  });
}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;renderInstall()});
window.addEventListener("appinstalled",()=>{deferredPrompt=null;renderInstall();toast("شریفه نصب شد ✓")});

/* ---- online/offline + service worker ---- */
function netState(){$("#netState").textContent=navigator.onLine?"انترنت هست":"بدون انترنت — اپ کار می‌کند ✓"}
window.addEventListener("online",netState);window.addEventListener("offline",netState);
if("serviceWorker"in navigator){
  window.addEventListener("load",async()=>{
    try{
      const reg=await navigator.serviceWorker.register("sw.js");
      reg.update().catch(()=>{});
      let reloading=false;
      navigator.serviceWorker.addEventListener("controllerchange",()=>{
        if(reloading||sessionStorage.getItem("sharifa-reloaded"))return;
        reloading=true;sessionStorage.setItem("sharifa-reloaded","1");
        location.reload();
      });
    }catch(e){}
  });
}
/* ---- food search in بخور / نخور ---- */
(function(){
  const inp=$("#foodSearch");if(!inp)return;
  const msg=$("#foodSearchMsg");
  function run(q){
    q=(q||"").trim();
    let hits=0;
    document.querySelectorAll("#page-eat .card").forEach(card=>{
      if(card.contains(inp))return;
      let cardHit=false;
      card.querySelectorAll("li").forEach(li=>{
        const show=!q||li.textContent.includes(q);
        li.style.display=show?"":"none";
        if(show&&q){hits++;cardHit=true}
      });
      card.style.display=(!q||cardHit)?"":"none";
    });
    msg.textContent=q?(hits?("پیدا شد: "+hits+" مورد"):"پیدا نشد — یک کلمهٔ دیگر بنویسید"):"";
  }
  inp.addEventListener("input",()=>run(inp.value));
  document.querySelectorAll("#page-eat .chip[data-q]").forEach(b=>b.addEventListener("click",()=>{
    inp.value=b.dataset.q;run(inp.value);
    if(b.dataset.q)inp.scrollIntoView({behavior:"smooth",block:"start"});
  }));
})();
renderToday();renderWeek();renderReminders();renderInstall();netState();checkReminders();
setInterval(()=>{renderToday()},60000);
