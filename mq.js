/* Masjid jamoasi moduli: keldi-ketdi, reja/tadbir/topshiriq. Ilova ichida yashirin bo'lim.
   Faqat ochilganda yuklanadi (mq.js). Matnlar eski alifboda yoziladi, ilova o'zi aylantiradi. */
(function(){
if(window.MQ)return;
var LS="mq",TZ=5*36e5,UNDO=180000;
var st={tok:null,ism:"",me:null,skew:0,stack:[],tab:"bosh",busy:0,err:"",msg:"",timer:0,poll:0,open:0,auth:"",yop:{}};
var MON=["yanvar","fevral","mart","aprel","may","iyun","iyul","avgust","sentabr","oktabr","noyabr","dekabr"];
var WD=["yakshanba","dushanba","seshanba","chorshanba","payshanba","juma","shanba"];
var TUR={reja:"Kunlik reja",tadbir:"Tadbir",topshiriq:"Topshiriq"};
var ERR={
 notogri:"Kod noto‘g‘ri. Admindan to‘g‘ri kodni oling.",
 blok:"Juda ko‘p xato urinish. 10 daqiqadan keyin qayta urining.",
 ism:"Ismingizni to‘liq yozing (kamida 2 ta harf).",
 yoq:"Hisob topilmadi. Qayta kiring.",
 kod:"Kod almashtirilgan. Yangi kodni kiriting.",
 ruxsat:"Bu amal uchun ruxsat yo‘q.",
 yopiq:"Hozir masjidda emassiz.",
 ochiq:"Siz allaqachon masjiddasiz.",
 kech:"Bekor qilish vaqti o‘tgan (3 daqiqa).",
 tartib:"Chiqish vaqti kirishdan keyin bo‘lishi kerak.",
 kelajak:"Kelajak vaqtni kiritib bo‘lmaydi.",
 uzun:"Bir marta kirish 24 soatdan oshmasligi kerak.",
 eski:"Juda eski sana.",
 kesishadi:"Bu vaqt boshqa yozuv bilan kesishadi.",
 topilmadi:"Topilmadi. Yangilab ko‘ring.",
 sarlavha:"Sarlavha 2 dan 100 tagacha harf bo‘lsin.",
 matn:"Matn juda uzun (1000 tagacha).",
 sana:"Sanani to‘g‘ri tanlang.",
 kimga:"Kamida bitta xodimni tanlang.",
 takror:"Bu ismli xodim allaqachon bor.",
 tarmoq:"Internet yo‘q yoki server javob bermadi."
};
function err(e){return ERR[e]||"Xatolik yuz berdi ("+e+")."}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function g(id){return document.getElementById(id)}
function p2(n){return(n<10?"0":"")+n}
function ts(i){return Date.parse(i)}
function now(){return Date.now()+st.skew}
function tzd(ms){return new Date(ms+TZ)}
function hm(i){var d=tzd(ts(i));return p2(d.getUTCHours())+":"+p2(d.getUTCMinutes())}
function ymd(ms){var d=tzd(ms);return d.getUTCFullYear()+"-"+p2(d.getUTCMonth()+1)+"-"+p2(d.getUTCDate())}
function today(){return ymd(now())}
function dur(sec){sec=Math.max(0,Math.floor(sec));var h=Math.floor(sec/3600),m=Math.floor(sec%3600/60);return h?h+" soat "+p2(m)+" daq":m+" daq"}
function durS(sec){sec=Math.max(0,Math.floor(sec));var h=Math.floor(sec/3600),m=Math.floor(sec%3600/60);return h+":"+p2(m)+":"+p2(sec%60)}
function ymdParse(s){var a=s.split("-");return Date.UTC(+a[0],+a[1]-1,+a[2])}
function dayLabel(s){
 var t=today(),d=ymdParse(s),t0=ymdParse(t),df=Math.round((d-t0)/864e5);
 var dt=new Date(d),base=dt.getUTCDate()+"-"+MON[dt.getUTCMonth()]+", "+WD[dt.getUTCDay()];
 if(df===0)return"Bugun · "+base;if(df===-1)return"Kecha · "+base;if(df===1)return"Ertaga · "+base;return base
}
function dayShort(s){var dt=new Date(ymdParse(s));return dt.getUTCDate()+"-"+MON[dt.getUTCMonth()]}
function toInput(i){var d=tzd(ts(i));return d.getUTCFullYear()+"-"+p2(d.getUTCMonth()+1)+"-"+p2(d.getUTCDate())+"T"+p2(d.getUTCHours())+":"+p2(d.getUTCMinutes())}
function fromInput(v){return v?v+":00+05:00":null}
function nowInput(){return toInput(new Date(now()).toISOString())}
function saved(){try{return JSON.parse(localStorage.getItem(LS)||"{}")||{}}catch(e){return{}}}
function save(o){try{localStorage.setItem(LS,JSON.stringify(o))}catch(e){}}

/* ---------- Server chaqiruvi ---------- */
function rpc(fn,a,admin){
 return(admin?tok():Promise.resolve(null)).then(function(t){
  if(admin&&!t)return{ok:false,e:"ruxsat"};
  return fetch(SB+"/rest/v1/rpc/"+fn,{method:"POST",headers:H(admin?t:null),body:JSON.stringify(a||{})})
   .then(function(r){if(!r.ok)return{ok:false,e:"tarmoq"};return r.json()})
 }).catch(function(){return{ok:false,e:"tarmoq"}})
}
/* xodim chaqiruvi: kod/qurilma xatosi bo'lsa kirish oynasiga qaytaradi */
function call(fn,a){
 a=a||{};a.p_tok=st.tok;
 return rpc(fn,a).then(function(r){
  if(r&&r.ok===false&&(r.e==="yoq"||r.e==="kod")){
   st.auth=r.e;var s=saved();
   if(r.e==="yoq"){st.tok=null;save({ism:s.ism||st.ism})}
   st.me=null;st.stack=[{v:"kirish"}];stop();render();
  }
  return r
 })
}

/* ---------- Asosiy oyna ---------- */
var CSS='#mqs{background:var(--bg);align-items:stretch;justify-content:center}'
+'#mqs .mq-p{width:100%;max-width:520px;height:100%;display:flex;flex-direction:column;background:var(--bg);color:var(--ink);font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}'
+'.mq-h{display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;border-bottom:1px solid var(--line);flex:none}'
+'.mq-h b{flex:1;min-width:0;font:600 18px var(--fd,Georgia,serif);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
+'.mq-bk{width:40px;height:40px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);display:flex;align-items:center;justify-content:center;flex:none;cursor:pointer;padding:0}'
+'.mq-bk svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'
+'.mq-c{flex:1;overflow-y:auto;padding:14px 14px 22px;-webkit-overflow-scrolling:touch}'
+'.mq-t{display:flex;flex:none;border-top:1px solid var(--line);background:var(--card);padding-bottom:env(safe-area-inset-bottom)}'
+'.mq-t button{flex:1;padding:11px 4px 10px;border:0;background:none;color:var(--mut);font:600 12.5px system-ui;display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer}'
+'.mq-t button svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'
+'.mq-t button.on{color:var(--gold)}'
+'.mq-card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px;margin:0 0 12px}'
+'.mq-card.hi{border-color:rgba(224,178,79,.4)}'
+'.mq-sec{font:600 12.5px system-ui;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);margin:18px 2px 8px}'
+'.mq-big{width:100%;padding:18px 16px;border-radius:16px;border:0;font:700 19px system-ui;cursor:pointer;color:#06201d;background:linear-gradient(180deg,#63cfc2,#3aa093)}'
+'.mq-big.out{background:linear-gradient(180deg,#f0c969,#d3a23f)}'
+'.mq-big[disabled]{opacity:.55}'
+'.mq-btn{padding:12px 16px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:600 14.5px system-ui;cursor:pointer}'
+'.mq-btn.pr{background:linear-gradient(180deg,#63cfc2,#3aa093);color:#06201d;border-color:transparent}'
+'.mq-btn.dn{color:#f08c7e;border-color:rgba(240,140,126,.4)}'
+'.mq-btn[disabled]{opacity:.55}'
+'.mq-btn.w{width:100%}'
+'.mq-in,.mq-ta,.mq-sl{width:100%;box-sizing:border-box;padding:12px 13px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:16px system-ui}'
+'.mq-ta{min-height:96px;resize:vertical}'
+'.mq-l{display:block;font:600 13px system-ui;color:var(--mut);margin:14px 2px 6px}'
+'.mq-row{display:flex;align-items:center;gap:10px;padding:12px 2px;border-bottom:1px solid var(--line);cursor:pointer;background:none;border-left:0;border-right:0;border-top:0;width:100%;text-align:left;color:var(--ink);font:inherit}'
+'.mq-row:last-child{border-bottom:0}'
+'.mq-row .m{flex:1;min-width:0}'
+'.mq-row .n{font-weight:600;overflow-wrap:anywhere}'
+'.mq-row .s{font-size:13px;color:var(--mut)}'
+'.mq-dot{width:11px;height:11px;border-radius:50%;flex:none;background:var(--mut)}'
+'.mq-dot.masjidda{background:#4cc38a;box-shadow:0 0 0 4px rgba(76,195,138,.18)}'
+'.mq-dot.ketgan{background:var(--mut)}'
+'.mq-dot.kelmagan{background:#d6a23a}'
+'.mq-dot.yopilmagan{background:#e2705f}'
+'.mq-tag{flex:none;display:inline-block;font:600 11.5px system-ui;padding:3px 8px;border-radius:999px;background:rgba(76,181,169,.14);color:var(--ac);white-space:nowrap}'
+'.mq-tag.g{background:rgba(224,178,79,.15);color:var(--gold)}'
+'.mq-tag.r{background:rgba(226,112,95,.16);color:#f08c7e}'
+'.mq-tag.m{background:rgba(138,168,162,.14);color:var(--mut)}'
+'.mq-tm{font:700 34px var(--fd,Georgia,serif);letter-spacing:.01em;margin:4px 0 2px}'
+'.mq-mut{color:var(--mut);font-size:13.5px}'
+'.mq-warn{border:1px solid rgba(226,112,95,.4);background:rgba(226,112,95,.09);color:#f3b0a6;border-radius:12px;padding:11px 13px;margin:0 0 12px;font-size:14px}'
+'.mq-ok{border:1px solid rgba(76,195,138,.4);background:rgba(76,195,138,.09);color:#9fdcbf;border-radius:12px;padding:11px 13px;margin:0 0 12px;font-size:14px}'
+'.mq-st{display:flex;gap:8px;margin:0 0 12px}'
+'.mq-st>div{flex:1;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 6px;text-align:center}'
+'.mq-st b{display:block;font:700 22px var(--fd,Georgia,serif)}'
+'.mq-st span{font-size:12px;color:var(--mut)}'
+'.mq-seg{display:flex;gap:6px}'
+'.mq-seg button{flex:1;padding:10px 4px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--mut);font:600 13.5px system-ui;cursor:pointer}'
+'.mq-seg button.on{background:rgba(224,178,79,.14);border-color:rgba(224,178,79,.5);color:var(--gold)}'
+'.mq-chk{display:flex;align-items:center;gap:10px;padding:10px 4px;border-bottom:1px solid var(--line);font-size:15px}'
+'.mq-chk input{width:20px;height:20px;accent-color:#3aa093;flex:none}'
+'.mq-chk:last-child{border-bottom:0}'
+'.mq-acts{display:flex;gap:8px;margin-top:16px}.mq-acts>*{flex:1}'
+'.mq-link{background:none;border:0;color:var(--ac);font:600 13.5px system-ui;padding:8px 2px;cursor:pointer;text-decoration:underline}'
+'.mq-emp{text-align:center;color:var(--mut);padding:26px 10px;font-size:14.5px}'
+'.mq-kod{font:700 26px ui-monospace,Menlo,Consolas,monospace;letter-spacing:.14em;text-align:center;padding:14px;border-radius:14px;border:1px dashed rgba(224,178,79,.5);background:rgba(224,178,79,.06);color:var(--gold);word-break:break-all}'
+'.mq-tg{position:relative;width:46px;height:27px;flex:none;border-radius:999px;border:1px solid var(--line);background:var(--bg);cursor:pointer;padding:0}'
+'.mq-tg i{position:absolute;top:2px;left:2px;width:21px;height:21px;border-radius:50%;background:var(--mut);transition:left .15s}'
+'.mq-tg.on{background:rgba(76,181,169,.25);border-color:var(--ac)}.mq-tg.on i{left:21px;background:var(--ac)}'
+'.mq-lo{padding:30px 10px;text-align:center;color:var(--mut)}'
+'#mqs [hidden],#mqad [hidden]{display:none!important}'
+'#mqad .mq-btn{margin:0;padding:12px 16px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:600 14.5px system-ui}'
+'#mqad .mq-btn.pr{background:linear-gradient(180deg,#63cfc2,#3aa093);color:#06201d;border-color:transparent}'
+'#mqad .mq-btn.dn{color:#f08c7e;border-color:rgba(240,140,126,.4)}'
+'#mqad .mq-btn[disabled]{opacity:.5}'
+'#mqad .mq-link{margin:0;padding:8px 2px;border:0;border-radius:0;background:none;color:var(--ac);font:600 13.5px system-ui}'
+'#mqad .mq-tg{margin:0;padding:0;width:46px;height:27px;border:1px solid var(--line);border-radius:999px;background:var(--bg)}'
+'#mqad .mq-tg.on{background:rgba(76,181,169,.25);border-color:var(--ac)}'
+'#mqad .mq-in{margin:0;width:100%;box-sizing:border-box}'
+'#mqad .mq-acts{margin-top:14px}';
var IC={
 bosh:'<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/>',
 jamoa:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5.2a3.2 3.2 0 0 1 0 5.6M18 14.3c1.8.7 3 2.6 3 4.7"/>',
 reja:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4M8 15l2.2 2.2L15 13"/>',
 hisobot:'<path d="M5 20V10M12 20V4M19 20v-7"/>',
 back:'<path d="M15 5l-7 7 7 7"/>'
};
function ic(k){return'<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>'}
function ensure(){
 if(g("mqs"))return;
 ensureCss();
 var d=document.createElement("div");d.className="sheet";d.id="mqs";
 d.innerHTML='<div class="mq-p"><div class="mq-h"><button type="button" class="mq-bk" id="mqb" aria-label="Orqaga">'+ic("back")+'</button><b id="mqt"></b></div><div class="mq-c" id="mqc"></div><div class="mq-t" id="mqn" hidden></div></div>';
 document.body.appendChild(d);
 g("mqb").onclick=back;
 document.addEventListener("visibilitychange",function(){if(st.open&&!document.hidden)refresh(true)});
}
function enter(){
 ensure();var s=saved();st.tok=s.tok||null;st.ism=s.ism||"";st.auth="";st.err="";st.msg="";
 if(st.ltok!==st.tok){st.me=null;st.hist=null;st.jam=null;st.rj=null;st.az=null;st.ltok=st.tok}
 st.open=1;g("mqs").classList.add("on");
 st.tab="bosh";st.stack=[{v:st.tok?"bosh":"kirish"}];
 render();if(st.tok)refresh();
 startTimers();
}
function close(){st.open=0;stop();var e=g("mqs");if(e)e.classList.remove("on")}
function back(){
 if(st.stack.length>1){st.stack.pop();st.err="";st.msg="";render();var t=top();if(t&&t.load)t.load();return}
 close()
}
function top(){return st.stack[st.stack.length-1]}
function push(v,p){var o=p||{};o.v=v;st.stack.push(o);st.err="";st.msg="";render();if(o.load)o.load()}
function tab(t){st.tab=t;st.stack=[{v:t}];st.err="";st.msg="";render();refresh()}
function startTimers(){
 stop();
 st.timer=setInterval(tick,500);
 st.poll=setInterval(function(){if(!document.hidden)refresh(true)},60000)
}
function stop(){clearInterval(st.timer);clearInterval(st.poll);st.timer=0;st.poll=0}
function tick(){
 if(!st.open)return;
 var e=g("mqlive");if(!e||!st.me||!st.me.holat)return;
 var h=st.me.holat,sec=h.jami_s;if(h.ochiq)sec+=(now()-ts(h.ochiq.kirdi))/1000;
 e.textContent=durS(h.ochiq?(now()-ts(h.ochiq.kirdi))/1000:0);
 var t=g("mqtot");if(t)t.textContent=dur(sec);
 var u=g("mqundo");if(u){var la=lastAct();u.hidden=!(la&&now()-la<UNDO)}
}
function lastAct(){
 var h=st.me&&st.me.holat;if(!h)return 0;
 if(h.ochiq)return ts(h.ochiq.kirdi);
 return h.oxirgi_chiqdi?ts(h.oxirgi_chiqdi):0
}
/* ---------- Ma'lumot yangilash ---------- */
function refresh(quiet){
 var t=top();if(!t||t.v==="kirish"||!st.tok)return;
 var v=t.v;
 if(v==="bosh"){loadMe(quiet);loadHist(quiet)}
 else if(v==="jamoa"){loadMe();loadJamoa()}
 else if(v==="reja"){loadMe();loadReja()}
 else if(v==="hisobot"){loadMe();loadHisobot()}
 else if(v==="tarix")loadTarix();
 else if(v==="item")loadMe();
 else if(v==="ritem")loadReja()
}
function loadMe(quiet){
 return call("mq_men").then(function(r){
  if(!r||r.ok===false){if(r&&r.e==="tarmoq"){st.err=err("tarmoq");render()}return}
  st.err=st.err===err("tarmoq")?"":st.err;st.me=r;st.skew=ts(r.vaqt)-Date.now();
  if(r.azo&&r.azo.ism){var s=saved();if(s.ism!==r.azo.ism||s.tok!==st.tok){s.ism=r.azo.ism;s.tok=st.tok;save(s)}st.ism=r.azo.ism}
  var t=top();
  if(!r.azo.imom&&t&&(t.v==="jamoa"||t.v==="reja"||t.v==="hisobot"||t.v==="tarix"||t.v==="ses"||t.v==="rform"||t.v==="ritem")){st.tab="bosh";st.stack=[{v:"bosh"}]}
  render()
 })
}
function loadHist(quiet){
 return call("mq_mening",{p_kun:14}).then(function(r){
  if(r&&r.ok){st.hist=r.royxat;if(top().v==="bosh")render()}
 })
}
function loadJamoa(){
 return call("mq_imom_bugun").then(function(r){
  if(!r)return;
  if(r.ok===false){if(r.e==="tarmoq"){st.err=err("tarmoq")}else if(r.e==="ruxsat"){st.err=err("ruxsat")}if(top().v==="jamoa")render();return}
  st.err="";st.jam=r;st.skew=ts(r.vaqt)-Date.now();if(top().v==="jamoa")render()
 })
}
function loadReja(){
 return call("mq_imom_reja",{p_dan:ymd(now()-60*864e5)}).then(function(r){
  if(!r)return;
  if(r.ok===false){st.err=err(r.e);if(top().v==="reja")render();return}
  st.err="";st.rj=r;if(top().v==="reja"||top().v==="ritem")render()
 })
}
var HM=null;
function ymNow(){var d=tzd(now());return{y:d.getUTCFullYear(),m:d.getUTCMonth()+1}}
function loadHisobot(){
 var t=top();if(!t.ym)t.ym=ymNow();
 var key=t.ym.y+"-"+t.ym.m;
 return call("mq_imom_oy",{p_yil:t.ym.y,p_oy:t.ym.m}).then(function(r){
  if(!r)return;
  if(r.ok===false){st.err=err(r.e);if(top().v==="hisobot")render();return}
  if(t.ym.y+"-"+t.ym.m!==key)return;
  st.err="";t.data=r.royxat;t.key=key;if(top()===t)render()
 })
}

/* ---------- Chizish ---------- */
function isImom(){return st.me&&st.me.azo&&st.me.azo.imom}
function render(){
 if(!st.open)return;
 var t=top(),c=g("mqc"),n=g("mqn"),ti=g("mqt"),sc=c.scrollTop;
 var html="",title="Masjid jamoasi",tabs=false;
 var keep=(st.lastV===t);st.lastV=t;
 if(t.v==="kirish"){html=vKirish();title="Kirish"}
 else if(!st.me&&t.v!=="kirish"){html='<div class="mq-lo">Yuklanmoqda…</div>'+(st.err?'<div class="mq-warn">'+esc(st.err)+'</div><button class="mq-btn w" id="mqre">Qayta urinish</button>':"")}
 else if(t.v==="bosh"){html=vBosh();title=st.me.azo.ism;tabs=isImom()}
 else if(t.v==="jamoa"){html=vJamoa();title="Jamoa";tabs=isImom()}
 else if(t.v==="reja"){html=vReja();title="Reja va topshiriqlar";tabs=isImom()}
 else if(t.v==="hisobot"){html=vHisobot();title="Oylik hisobot";tabs=isImom()}
 else if(t.v==="item"){html=vItem(t);title=TUR[(t.it||{}).tur]||"Yozuv"}
 else if(t.v==="ritem"){html=vRItem(t);title="Yozuv"}
 else if(t.v==="rform"){html=vRForm(t);title=t.id?"Tahrirlash":"Yangi yozuv"}
 else if(t.v==="tarix"){html=vTarix(t);title=t.ism}
 else if(t.v==="ses"){html=vSes(t);title=t.sid?"Yozuvni tuzatish":"Vaqt qo‘shish"}
 ti.textContent=title;
 c.innerHTML=html;
 n.hidden=!tabs;
 if(tabs)n.innerHTML=navHtml();
 if(keep){c.scrollTop=sc}
 bind(t);
 tick()
}
function navHtml(){
 var a=[["bosh","Bosh"]];
 if(isImom()){a.push(["jamoa","Jamoa"],["reja","Reja"],["hisobot","Hisobot"])}
 if(a.length===1)return"";
 return a.map(function(x){return'<button type="button" data-t="'+x[0]+'" class="'+(st.tab===x[0]?"on":"")+'">'+ic(x[0])+x[1]+'</button>'}).join("")
}
function errBox(){return st.err?'<div class="mq-warn" id="mqerr">'+esc(st.err)+(st.err===err("tarmoq")?' <button class="mq-link" id="mqre">Qayta urinish</button>':"")+'</div>':""}
function msgBox(){return st.msg?'<div class="mq-ok">'+esc(st.msg)+'</div>':""}

/* ----- Kirish ----- */
function vKirish(){
 var m="";
 if(st.auth==="yoq")m='<div class="mq-warn">Bu hisob boshqa telefonda ochildi yoki o‘chirildi. Qayta kiring.</div>';
 else if(st.auth==="kod")m='<div class="mq-warn">Admin kodni almashtirdi. Yangi kodni kiriting.</div>';
 return'<div class="mq-card hi" style="margin-top:6px"><div style="font:600 20px var(--fd,Georgia,serif);margin-bottom:4px">Masjid jamoasiga kirish</div><div class="mq-mut">Kodni admin beradi. Ismingiz bir marta yoziladi, kod almashmaguncha qayta so‘ralmaydi.</div></div>'
 +m+(st.err?'<div class="mq-warn">'+esc(st.err)+'</div>':"")
 +'<label class="mq-l" for="mqk">Kod</label><input class="mq-in" id="mqk" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20">'
 +'<label class="mq-l" for="mqi">Ismingiz</label><input class="mq-in" id="mqi" autocomplete="off" maxlength="60" value="'+esc(st.ism)+'">'
 +'<div class="mq-acts"><button class="mq-btn pr" id="mqgo" type="button">Kirish</button></div>'
}
function doKirish(){
 var k=g("mqk").value.trim(),i=g("mqi").value.replace(/\s+/g," ").trim();
 st.ism=i;
 if(!k){st.err="Kodni yozing.";render();return}
 if(i.length<2){st.err=err("ism");render();return}
 var b=g("mqgo");b.disabled=true;b.textContent="Tekshirilmoqda…";
 var s=saved(),a={p_kod:k,p_ism:i};if(s.tok)a.p_eski=s.tok;
 rpc("mq_kirish",a).then(function(r){
  if(!r||!r.ok){st.err=r&&r.e==="yoq"?"Kod hali o‘rnatilmagan. Admin bilan bog‘laning.":err(r&&r.e||"tarmoq");render();return}
  st.tok=r.tok;st.ltok=r.tok;st.ism=r.azo.ism;save({tok:r.tok,ism:r.azo.ism});st.auth="";st.err="";st.me=null;st.hist=null;st.jam=null;st.rj=null;st.az=null;
  st.tab="bosh";st.stack=[{v:"bosh"}];render();loadMe();loadHist();startTimers()
 })
}

/* ----- Xodim: bosh ----- */
function itemTag(it){
 if(it.tur==="topshiriq"){
  if(it.holat==="bajargan")return'<span class="mq-tag">Bajarildi</span>';
  if(it.kech)return'<span class="mq-tag r">Muddati o‘tgan</span>';
  return it.holat==="yangi"?'<span class="mq-tag g">Yangi</span>':'<span class="mq-tag m">Ko‘rilgan</span>'
 }
 return it.holat==="yangi"?'<span class="mq-tag g">Yangi</span>':""
}
function itemRow(it,i){
 var when=(it.sana&&it.sana!==st.me.kun?dayShort(it.sana)+" ":"")+(it.vaqt?it.vaqt.slice(0,5):"");
 return'<button class="mq-row" type="button" data-i="'+i+'"><div class="m"><div class="n">'+esc(it.sarlavha)+'</div><div class="s">'+esc(TUR[it.tur])+(when?" · "+esc(when):"")+'</div></div>'+itemTag(it)+'</button>'
}
function vBosh(){
 var me=st.me,h=me.holat,lav=me.azo.lavozim,s="";
 s+=errBox();
 s+='<div class="mq-card hi">';
 s+='<div class="mq-mut">'+(lav?esc(lav):"Lavozim admin tomonidan yoziladi")+'</div>';
 if(h.ochiq){
  s+='<div style="margin-top:8px"><span class="mq-tag">Masjiddasiz</span></div><div class="mq-tm" id="mqlive">0:00:00</div><div class="mq-mut">Kelgan vaqtingiz: '+hm(h.ochiq.kirdi)+'</div>';
  s+='<button class="mq-big out" id="mqact" data-a="ketdim" style="margin-top:14px">Ketdim</button>'
 }else{
  s+='<div style="margin-top:8px"><span class="mq-tag m">Masjidda emassiz</span></div>';
  if(h.eski)s+='<div class="mq-warn" style="margin-top:12px">Oldingi kirishingiz ('+dayShort(ymd(ts(h.eski.kirdi)))+', '+hm(h.eski.kirdi)+') yopilmagan. Imomga ayting, u tuzatadi. Hisobda bu vaqt sanalmaydi.</div>';
  s+='<button class="mq-big" id="mqact" data-a="keldim" style="margin-top:14px">Keldim</button>'
 }
 s+='<div style="margin-top:12px;display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="mq-mut">Bugun jami: <b id="mqtot" style="color:var(--ink)">'+dur(h.jami_s)+'</b></span><button class="mq-link" id="mqundo" hidden>Xato bosdim, bekor qilish</button></div>';
 s+='</div>';
 s+=msgBox();
 var R=me.reja||[],td=[],ts_=[],fu=[];
 R.forEach(function(it,i){it._i=i;
  if(it.sana===me.kun)td.push(it);
  else if(it.tur==="topshiriq"&&(!it.sana||it.sana<me.kun))ts_.push(it);
  else fu.push(it)
 });
 if(td.length){s+='<div class="mq-sec">Bugun</div><div class="mq-card">'+td.map(function(it){return itemRow(it,it._i)}).join("")+'</div>'}
 if(ts_.length){s+='<div class="mq-sec">Bajarilmagan topshiriqlar</div><div class="mq-card">'+ts_.map(function(it){return itemRow(it,it._i)}).join("")+'</div>'}
 if(fu.length){s+='<div class="mq-sec">Yaqin kunlarda</div><div class="mq-card">'+fu.map(function(it){return itemRow(it,it._i)}).join("")+'</div>'}
 if(!R.length)s+='<div class="mq-emp">Hozircha reja yoki topshiriq yo‘q.</div>';
 s+=histHtml();
 s+='<div style="text-align:center;margin-top:18px"><button class="mq-link" id="mqout">Bu telefondan chiqish</button></div>';
 return s
}
function histHtml(){
 var L=st.hist;if(!L)return"";
 if(!L.length)return'<div class="mq-sec">Oxirgi kunlarim</div><div class="mq-emp" style="padding:10px">Hozircha yozuv yo‘q.</div>';
 var by={},ord=[];
 L.forEach(function(d){var k=ymd(ts(d.kirdi));if(!by[k]){by[k]=[];ord.push(k)}by[k].push(d)});
 var s='<div class="mq-sec">Oxirgi kunlarim</div><div class="mq-card">';
 ord.slice(0,14).forEach(function(k){
  var tot=0,parts=[];
  by[k].slice().reverse().forEach(function(d){
   if(d.chiqdi){tot+=(ts(d.chiqdi)-ts(d.kirdi))/1000;parts.push(hm(d.kirdi)+"–"+hm(d.chiqdi)+(d.manba==="imom"?" *":""))}
   else parts.push(hm(d.kirdi)+"–?")
  });
  s+='<div class="mq-row" style="cursor:default"><div class="m"><div class="n">'+esc(dayLabel(k))+'</div><div class="s">'+esc(parts.join(", "))+'</div></div><b>'+dur(tot)+'</b></div>'
 });
 s+='</div><div class="mq-mut" style="margin:-4px 2px 0">* imom tomonidan tuzatilgan yozuv</div>';
 return s
}
function doAct(a){
 var b=g("mqact");if(b){b.disabled=true}
 call(a==="keldim"?"mq_keldim":"mq_ketdim").then(function(r){
  if(r&&r.ok){st.msg=a==="keldim"?"Kelganingiz belgilandi.":"Ketganingiz belgilandi.";return loadMe().then(loadHist)}
  st.err=err(r&&r.e||"tarmoq");render();loadMe()
 })
}
function doUndo(){
 call("mq_bekor").then(function(r){
  if(r&&r.ok){st.msg=r.amal==="keldim"?"Kelganingiz bekor qilindi.":"Ketganingiz bekor qilindi, yana masjiddasiz.";return loadMe().then(loadHist)}
  st.err=err(r&&r.e||"tarmoq");render();loadMe()
 })
}
/* ----- Xodim: yozuvni ko'rish ----- */
function openItem(i){
 var it=st.me.reja[i];if(!it)return;
 push("item",{id:it.id,it:it});
 if(it.holat==="yangi"){
  call("mq_korish",{p_id:it.id}).then(function(r){if(r&&r.ok){it.holat="korgan";if(top().v==="item")render()}})
 }
}
function vItem(t){
 var it=(st.me.reja||[]).filter(function(x){return x.id===t.id})[0]||t.it;t.it=it;
 var s=errBox()+'<div class="mq-card hi"><div style="margin-bottom:8px">'+itemTag(it)+' <span class="mq-tag m">'+esc(TUR[it.tur])+'</span></div>';
 s+='<div style="font:600 20px var(--fd,Georgia,serif);line-height:1.3">'+esc(it.sarlavha)+'</div>';
 var when=(it.sana?dayLabel(it.sana):"Muddatsiz")+(it.vaqt?" · "+it.vaqt.slice(0,5):"");
 s+='<div class="mq-mut" style="margin-top:6px">'+esc(when)+'</div>';
 if(it.matn)s+='<div style="margin-top:12px;white-space:pre-wrap">'+esc(it.matn)+'</div>';
 s+='</div>';
 if(it.tur==="topshiriq"){
  s+=it.holat==="bajargan"?'<button class="mq-btn w" id="mqbj" data-h="0">Bajarildi · qaytarish</button>':'<button class="mq-big" id="mqbj" data-h="1">Bajardim</button>'
 }
 return s
}
function doBajardim(h){
 var t=top(),b=g("mqbj");if(b)b.disabled=true;
 call("mq_bajardim",{p_id:t.id,p_ha:!!h}).then(function(r){
  if(r&&r.ok){t.it.holat=h?"bajargan":"korgan";return loadMe().then(function(){st.stack.pop();st.msg=h?"Topshiriq bajarildi deb belgilandi.":"Belgi qaytarildi.";render()})}
  st.err=err(r&&r.e||"tarmoq");render()
 })
}

/* ----- Imom: jamoa ----- */
var HOL={masjidda:"Masjidda",ketgan:"Ketgan",kelmagan:"Kelmagan",yopilmagan:"Yopilmagan"};
function vJamoa(){
 var j=st.jam;if(!j)return errBox()+'<div class="mq-lo">Yuklanmoqda…</div>';
 var c={masjidda:0,ketgan:0,kelmagan:0,yopilmagan:0};
 j.azolar.forEach(function(a){c[a.holat]++});
 var s=errBox()+msgBox();
 s+='<div class="mq-st"><div><b>'+c.masjidda+'</b><span>Masjidda</span></div><div><b>'+c.ketgan+'</b><span>Ketgan</span></div><div><b>'+(c.kelmagan+c.yopilmagan)+'</b><span>Kelmagan</span></div></div>';
 if(c.yopilmagan)s+='<div class="mq-warn">'+c.yopilmagan+' ta xodimning kirishi yopilmagan. Uni bosib, vaqtni tuzating.</div>';
 s+='<div class="mq-card">';
 if(!j.azolar.length)s+='<div class="mq-emp">Hali xodim kirmagan.</div>';
 j.azolar.forEach(function(a,i){
  var sub=HOL[a.holat];
  if(a.holat==="masjidda"&&a.ochiq_dan)sub+=" · "+hm(a.ochiq_dan)+" dan";
  else if(a.holat==="ketgan")sub+=" · "+(a.birinchi?hm(a.birinchi):"")+"–"+(a.oxirgi?hm(a.oxirgi):"")+" · "+dur(a.jami_s);
  s+='<button class="mq-row" type="button" data-m="'+i+'"><span class="mq-dot '+a.holat+'"></span><div class="m"><div class="n">'+esc(a.ism)+(a.imom?' <span class="mq-tag g">Imom</span>':"")+'</div><div class="s">'+esc(a.lavozim||"Lavozim yozilmagan")+' · '+esc(sub)+'</div></div></button>'
 });
 s+='</div>';
 var R=j.reja||[];
 if(R.length){
  s+='<div class="mq-sec">Bugungi va bajarilmagan</div><div class="mq-card">';
  R.forEach(function(it,i){
   var pr=it.tur==="topshiriq"?it.bajargan+"/"+it.jami+" bajardi":it.korgan+"/"+it.jami+" ko‘rdi";
   s+='<button class="mq-row" type="button" data-r="'+it.id+'"><div class="m"><div class="n">'+esc(it.sarlavha)+'</div><div class="s">'+esc(TUR[it.tur])+(it.sana&&it.sana!==j.kun?" · "+dayShort(it.sana):"")+(it.vaqt?" · "+it.vaqt.slice(0,5):"")+'</div></div><span class="mq-tag m">'+esc(pr)+'</span></button>'
  });
  s+='</div>'
 }
 return s
}
/* ----- Imom: tarix ----- */
function vTarix(t){
 var s=errBox()+msgBox();
 s+='<button class="mq-btn pr w" id="mqadd" type="button">Vaqt qo‘shish</button>';
 if(!t.d)return s+'<div class="mq-lo">Yuklanmoqda…</div>';
 if(!t.d.length)return s+'<div class="mq-emp">Oxirgi 31 kunda yozuv yo‘q.</div>';
 var by={},ord=[];
 t.d.forEach(function(d,i){d._i=i;var k=ymd(ts(d.kirdi));if(!by[k]){by[k]=[];ord.push(k)}by[k].push(d)});
 ord.forEach(function(k){
  var tot=0;by[k].forEach(function(d){if(d.chiqdi)tot+=(ts(d.chiqdi)-ts(d.kirdi))/1000});
  s+='<div class="mq-sec">'+esc(dayLabel(k))+' · '+dur(tot)+'</div><div class="mq-card">';
  by[k].slice().reverse().forEach(function(d){
   var open=!d.chiqdi,stale=open&&now()-ts(d.kirdi)>16*36e5;
   s+='<button class="mq-row" type="button" data-s="'+d._i+'"><div class="m"><div class="n">'+hm(d.kirdi)+' – '+(d.chiqdi?hm(d.chiqdi):"…")+'</div><div class="s">'+(open?(stale?"Yopilmagan":"Hozir masjidda"):dur((ts(d.chiqdi)-ts(d.kirdi))/1000))+(d.manba==="imom"?" · imom kiritgan":"")+(d.izoh?" · "+esc(d.izoh):"")+'</div></div>'+(stale?'<span class="mq-tag r">Tuzating</span>':"")+'</button>'
  });
  s+='</div>'
 });
 return s
}
function loadTarix(){
 var t=top();
 call("mq_imom_tarix",{p_azo:t.azo,p_kun:31}).then(function(r){
  if(!r)return;
  if(r.ok===false){st.err=err(r.e);render();return}
  t.d=r.royxat;st.skew=ts(r.vaqt)-Date.now();if(top()===t)render()
 })
}
function openTarix(id,ism){push("tarix",{azo:id,ism:ism,load:loadTarix})}
/* ----- Imom: vaqtni tuzatish ----- */
function vSes(t){
 var d=t.row,kirdi=d?toInput(d.kirdi):"",chiqdi=d&&d.chiqdi?toInput(d.chiqdi):"";
  var s=errBox();
 s+='<div class="mq-card"><div class="mq-mut">Vaqtlar Toshkent vaqti bilan. Yozuv “imom kiritgan” deb belgilanadi.</div></div>';
 s+='<label class="mq-l" for="mqa">Kirgan vaqt</label><input class="mq-in" type="datetime-local" id="mqa" value="'+esc(t.fk!=null?t.fk:kirdi)+'">';
 s+='<label class="mq-l" for="mqb2">Chiqqan vaqt'+(d&&!d.chiqdi?" (hozir masjidda bo‘lsa, bo‘sh qoldiring)":"")+'</label><input class="mq-in" type="datetime-local" id="mqb2" value="'+esc(t.fc!=null?t.fc:chiqdi)+'">';
 s+='<label class="mq-l" for="mqz">Izoh (ixtiyoriy)</label><input class="mq-in" id="mqz" maxlength="200" value="'+esc(t.fz!=null?t.fz:(d?d.izoh||"":""))+'">';
 s+='<div class="mq-acts"><button class="mq-btn pr" id="mqsv" type="button">Saqlash</button></div>';
 if(d){
  s+=t.del?'<div class="mq-warn" style="margin-top:16px">Bu yozuv o‘chiriladi. Ishonchingiz komilmi?</div><div class="mq-acts" style="margin-top:0"><button class="mq-btn" id="mqdn" type="button">Yo‘q</button><button class="mq-btn dn" id="mqdy" type="button">Ha, o‘chirish</button></div>'
   :'<div class="mq-acts"><button class="mq-btn dn" id="mqdl" type="button">Yozuvni o‘chirish</button></div>'
 }
 return s
}
function keepSes(t){
 var a=g("mqa"),b=g("mqb2"),z=g("mqz");
 if(a)t.fk=a.value;if(b)t.fc=b.value;if(z)t.fz=z.value
}
function doSes(){
 var t=top();keepSes(t);
 var k=t.fk!=null?t.fk:"",c=t.fc!=null?t.fc:"";
 if(t.fk==null&&t.row)k=toInput(t.row.kirdi);
 if(t.fc==null&&t.row&&t.row.chiqdi)c=toInput(t.row.chiqdi);
 if(!k){st.err="Kirgan vaqtni tanlang.";render();return}
 if(!t.row&&!c){st.err="Chiqqan vaqtni ham tanlang.";render();return}
 if(t.row&&t.row.chiqdi&&!c){st.err="Chiqqan vaqtni tanlang.";render();return}
 var b=g("mqsv");if(b)b.disabled=true;
 call("mq_imom_sessiya",{p_id:t.sid||null,p_azo:t.sid?null:t.azo,p_kirdi:fromInput(k),p_chiqdi:c?fromInput(c):null,p_izoh:(t.fz||"")}).then(function(r){
  if(r&&r.ok){st.stack.pop();st.err="";st.msg="Saqlandi.";render();var p=top();if(p.load)p.load();loadJamoa();return}
  st.err=err(r&&r.e||"tarmoq");render()
 })
}
function doSesDel(){
 var t=top();
 call("mq_imom_sessiya_ochir",{p_id:t.sid}).then(function(r){
  if(r&&r.ok){st.stack.pop();st.err="";st.msg="Yozuv o‘chirildi.";render();var p=top();if(p.load)p.load();loadJamoa();return}
  t.del=0;st.err=err(r&&r.e||"tarmoq");render()
 })
}
/* ----- Imom: reja ro'yxati ----- */
function vReja(){
 var r=st.rj;
 var s=errBox()+msgBox()+'<button class="mq-btn pr w" id="mqnew" type="button">Yangi qo‘shish</button>';
 if(!r)return s+'<div class="mq-lo">Yuklanmoqda…</div>';
 var k=r.kun,g1=[],g2=[],g3=[],g4=[];
 r.royxat.forEach(function(it){
  if(!it.sana)g3.push(it);else if(it.sana===k)g1.push(it);else if(it.sana>k)g2.push(it);
  else if(it.sana>=ymd(ymdParse(k)-7*864e5)||(it.tur==="topshiriq"&&it.kimlar.some(function(x){return x.holat!=="bajargan"})))g4.push(it)
 });
 var srt=function(a,b){return(a.sana||"").localeCompare(b.sana||"")||(a.vaqt||"").localeCompare(b.vaqt||"")};
 g1.sort(srt);g2.sort(srt);g4.sort(function(a,b){return srt(b,a)});
 function grp(title,A){
  if(!A.length)return"";
  return'<div class="mq-sec">'+title+'</div><div class="mq-card">'+A.map(function(it){
   var done=it.kimlar.filter(function(x){return x.holat==="bajargan"}).length,seen=it.kimlar.filter(function(x){return x.holat!=="yangi"}).length;
   var pr=it.tur==="topshiriq"?done+"/"+it.kimlar.length+" bajardi":seen+"/"+it.kimlar.length+" ko‘rdi";
   return'<button class="mq-row" type="button" data-r="'+it.id+'"><div class="m"><div class="n">'+esc(it.sarlavha)+'</div><div class="s">'+esc(TUR[it.tur])+(it.sana&&it.sana!==k?" · "+dayShort(it.sana):"")+(it.vaqt?" · "+it.vaqt.slice(0,5):"")+(it.kimga?" · "+it.kimga.length+" kishi":" · hammaga")+'</div></div><span class="mq-tag m">'+esc(pr)+'</span></button>'
  }).join("")+'</div>'
 }
 s+=grp("Bugun",g1)+grp("Kelgusi",g2)+grp("Muddatsiz topshiriqlar",g3)+grp("O‘tgan",g4);
 if(!r.royxat.length)s+='<div class="mq-emp">Hozircha yozuv yo‘q.</div>';
 return s
}
function findR(id){var a=(st.rj&&st.rj.royxat)||[];for(var i=0;i<a.length;i++)if(a[i].id===id)return a[i];return null}
function openR(id){
 var go=function(){var it=findR(id);if(!it){st.err=err("topilmadi");render();return}push("ritem",{id:id})};
 if(findR(id))go();else loadReja().then(go)
}
var STH={yangi:["Ko‘rmagan","m"],korgan:["Ko‘rgan","g"],bajargan:["Bajargan",""]};
function vRItem(t){
 var it=findR(t.id);if(!it)return'<div class="mq-emp">Topilmadi.</div>';
 var s=errBox()+msgBox();
 s+='<div class="mq-card hi"><div style="margin-bottom:8px"><span class="mq-tag g">'+esc(TUR[it.tur])+'</span></div><div style="font:600 20px var(--fd,Georgia,serif);line-height:1.3">'+esc(it.sarlavha)+'</div>';
 s+='<div class="mq-mut" style="margin-top:6px">'+esc((it.sana?dayLabel(it.sana):"Muddatsiz")+(it.vaqt?" · "+it.vaqt.slice(0,5):""))+'</div>';
 if(it.matn)s+='<div style="margin-top:12px;white-space:pre-wrap">'+esc(it.matn)+'</div>';
 s+='</div><div class="mq-sec">Kimlarga</div><div class="mq-card">';
 if(!it.kimlar.length)s+='<div class="mq-emp" style="padding:8px">Xodim yo‘q.</div>';
 it.kimlar.forEach(function(x){
  var h=STH[x.holat]||STH.yangi;
  if(it.tur!=="topshiriq"&&x.holat==="bajargan")h=STH.korgan;
  s+='<div class="mq-row" style="cursor:default"><div class="m"><div class="n">'+esc(x.ism)+'</div></div><span class="mq-tag '+h[1]+'">'+h[0]+'</span></div>'
 });
 s+='</div><div class="mq-acts"><button class="mq-btn" id="mqed" type="button">Tahrirlash</button></div>';
 s+=t.del?'<div class="mq-warn" style="margin-top:16px">Yozuv bekor qilinadi va xodimlarda ko‘rinmaydi. Ishonchingiz komilmi?</div><div class="mq-acts" style="margin-top:0"><button class="mq-btn" id="mqdn" type="button">Yo‘q</button><button class="mq-btn dn" id="mqdy" type="button">Ha, bekor qilish</button></div>'
  :'<div class="mq-acts"><button class="mq-btn dn" id="mqdl" type="button">Bekor qilish</button></div>';
 return s
}
function doRDel(){
 var t=top();
 call("mq_imom_bekor",{p_id:t.id}).then(function(r){
  if(r&&r.ok){st.stack.pop();st.msg="Yozuv bekor qilindi.";st.rj=null;render();loadReja();loadJamoa();return}
  t.del=0;st.err=err(r&&r.e||"tarmoq");render()
 })
}
/* ----- Imom: yozuv formasi ----- */
function openForm(id){
 var it=id?findR(id):null;
 var f={tur:it?it.tur:"reja",sarlavha:it?it.sarlavha:"",matn:it?it.matn:"",sana:it?(it.sana||""):today(),vaqt:it&&it.vaqt?it.vaqt.slice(0,5):"",hamma:it?!it.kimga:true,sel:it&&it.kimga?it.kimga.slice():[]};
 if(id&&!it)return;
 var go=function(){push("rform",{id:id||null,f:f,az:st.az})};
 if(st.az)go();else call("mq_imom_azolar").then(function(r){if(r&&r.ok){st.az=r.royxat;go()}else{st.err=err(r&&r.e||"tarmoq");render()}})
}
function vRForm(t){
 var f=t.f,s=errBox();
 s+='<label class="mq-l">Turi</label><div class="mq-seg" id="mqtur">'+["reja","tadbir","topshiriq"].map(function(k){return'<button type="button" data-k="'+k+'" class="'+(f.tur===k?"on":"")+'">'+TUR[k]+'</button>'}).join("")+'</div>';
 s+='<label class="mq-l" for="mqf1">Sarlavha</label><input class="mq-in" id="mqf1" maxlength="100" value="'+esc(f.sarlavha)+'">';
 s+='<label class="mq-l" for="mqf2">Matn (ixtiyoriy)</label><textarea class="mq-ta" id="mqf2" maxlength="1000">'+esc(f.matn)+'</textarea>';
 var need=f.tur!=="topshiriq";
 s+='<label class="mq-l" for="mqf3">Sana'+(need?"":" (ixtiyoriy, muddat)")+'</label><input class="mq-in" type="date" id="mqf3" value="'+esc(f.sana)+'">';
 s+='<label class="mq-l" for="mqf4">Vaqt (ixtiyoriy)</label><input class="mq-in" type="time" id="mqf4" value="'+esc(f.vaqt)+'">';
 s+='<label class="mq-l">Kimlarga</label><div class="mq-card" style="padding:4px 12px"><label class="mq-chk"><input type="checkbox" id="mqall"'+(f.hamma?" checked":"")+'><span>Hamma xodimga</span></label>';
 if(!f.hamma)(t.az||[]).forEach(function(a){s+='<label class="mq-chk"><input type="checkbox" class="mqsel" value="'+a.id+'"'+(f.sel.indexOf(a.id)>=0?" checked":"")+'><span>'+esc(a.ism)+(a.lavozim?' <span class="mq-mut">· '+esc(a.lavozim)+'</span>':"")+'</span></label>'});
 s+='</div><div class="mq-acts"><button class="mq-btn pr" id="mqfs" type="button">Saqlash</button></div>';
 return s
}
function readForm(t){
 var f=t.f,a=g("mqf1");if(!a)return;
 f.sarlavha=a.value;f.matn=g("mqf2").value;f.sana=g("mqf3").value;f.vaqt=g("mqf4").value;
 var sl=document.querySelectorAll(".mqsel");if(sl.length){f.sel=[].slice.call(sl).filter(function(x){return x.checked}).map(function(x){return+x.value})}
}
function doForm(){
 var t=top();readForm(t);var f=t.f;
 if(f.sarlavha.trim().length<2){st.err=err("sarlavha");render();return}
 if(f.tur!=="topshiriq"&&!f.sana){st.err="Reja va tadbir uchun sanani tanlang.";render();return}
 if(!f.hamma&&!f.sel.length){st.err=err("kimga");render();return}
 var b=g("mqfs");if(b)b.disabled=true;
 call("mq_imom_saqla",{p_id:t.id,p_tur:f.tur,p_sarlavha:f.sarlavha,p_matn:f.matn,p_sana:f.sana||null,p_vaqt:f.vaqt||null,p_kimga:f.hamma?null:f.sel}).then(function(r){
  if(r&&r.ok){
   if(st.stack.length>1)st.stack.pop();st.msg="Saqlandi.";st.rj=null;
   var pp=top();if(t.id&&pp&&pp.v==="ritem"&&st.stack.length>1){st.stack.pop()}
   render();loadReja();loadJamoa();loadMe();return
  }
  st.err=err(r&&r.e||"tarmoq");render()
 })
}
/* ----- Imom: hisobot ----- */
function vHisobot(){
 var t=top();if(!t.ym)t.ym=ymNow();
 var s=errBox();
 s+='<div class="mq-card" style="display:flex;align-items:center;gap:8px;padding:8px"><button class="mq-btn" id="mqpm" type="button">‹</button><b style="flex:1;text-align:center;font:600 17px var(--fd,Georgia,serif)">'+MON[t.ym.m-1]+' '+t.ym.y+'</b><button class="mq-btn" id="mqnm" type="button">›</button></div>';
 if(!t.data)return s+'<div class="mq-lo">Yuklanmoqda…</div>';
 if(!t.data.length)return s+'<div class="mq-emp">Xodim yo‘q.</div>';
 s+='<div class="mq-card">';
 t.data.forEach(function(a,i){
  s+='<button class="mq-row" type="button" data-h="'+i+'"><div class="m"><div class="n">'+esc(a.ism)+'</div><div class="s">'+esc(a.lavozim||"Lavozim yozilmagan")+' · '+a.kunlar+' kun'+(a.yopilmagan?' · <span style="color:#f08c7e">'+a.yopilmagan+' ta yopilmagan</span>':"")+'</div></div><b>'+dur(a.jami_s)+'</b></button>'
 });
 s+='</div><div class="mq-mut" style="margin:0 2px">Yopilmagan kirishlar hisobga olinmaydi. Tuzatish uchun xodimni bosing.</div>';
 return s
}
/* ---------- Hodisalar ---------- */
function bind(t){
 var c=g("mqc"),e;
 if(g("mqre"))g("mqre").onclick=function(){st.err="";if(!st.me){loadMe()}else refresh();render()};
 if(t.v==="kirish"){
  g("mqgo").onclick=doKirish;
  var fk=function(ev){if(ev.key==="Enter")doKirish()};g("mqk").onkeydown=fk;g("mqi").onkeydown=fk;
  return
 }
 if(t.v==="bosh"){
  var ab=g("mqact");if(ab)ab.onclick=function(){doAct(ab.getAttribute("data-a"))};
  if((e=g("mqundo")))e.onclick=doUndo;
  var ob=g("mqout");if(ob)ob.onclick=function(){
   if(ob.getAttribute("data-c")!=="1"){ob.setAttribute("data-c","1");ob.textContent="Rostdan chiqasizmi? Yana bosing";return}
   save({ism:st.ism});st.tok=null;st.me=null;st.hist=null;st.jam=null;st.rj=null;st.auth="";st.stack=[{v:"kirish"}];render()
  };
  [].forEach.call(c.querySelectorAll("[data-i]"),function(b){b.onclick=function(){openItem(+b.getAttribute("data-i"))}})
 }
 var bj=t.v==="item"?g("mqbj"):null;if(bj)bj.onclick=function(){doBajardim(bj.getAttribute("data-h")==="1")};
 if(t.v==="jamoa"){
  [].forEach.call(c.querySelectorAll("[data-m]"),function(b){b.onclick=function(){var a=st.jam.azolar[+b.getAttribute("data-m")];openTarix(a.id,a.ism)}});
  [].forEach.call(c.querySelectorAll("[data-r]"),function(b){b.onclick=function(){openR(+b.getAttribute("data-r"))}})
 }
 if(t.v==="reja"){
  if((e=g("mqnew")))e.onclick=function(){openForm(null)};
  [].forEach.call(c.querySelectorAll("[data-r]"),function(b){b.onclick=function(){openR(+b.getAttribute("data-r"))}})
 }
 if(t.v==="ritem"){
  if((e=g("mqed")))e.onclick=function(){openForm(t.id)};
  if((e=g("mqdl")))e.onclick=function(){t.del=1;render()};
  if((e=g("mqdn")))e.onclick=function(){t.del=0;render()};
  if((e=g("mqdy")))e.onclick=doRDel
 }
 if(t.v==="rform"){
  [].forEach.call(g("mqtur").querySelectorAll("button"),function(b){b.onclick=function(){readForm(t);t.f.tur=b.getAttribute("data-k");render()}});
  g("mqall").onchange=function(){readForm(t);t.f.hamma=g("mqall").checked;if(!t.f.hamma&&!t.f.sel.length)t.f.sel=[];render()};
  g("mqfs").onclick=doForm
 }
 if(t.v==="tarix"){
  if((e=g("mqadd")))e.onclick=function(){push("ses",{azo:t.azo,row:null,sid:null})};
  [].forEach.call(c.querySelectorAll("[data-s]"),function(b){b.onclick=function(){var d=t.d[+b.getAttribute("data-s")];push("ses",{azo:t.azo,row:d,sid:d.id})}})
 }
 if(t.v==="ses"){
  g("mqsv").onclick=doSes;
  if((e=g("mqdl")))e.onclick=function(){keepSes(t);t.del=1;render()};
  if((e=g("mqdn")))e.onclick=function(){t.del=0;render()};
  if((e=g("mqdy")))e.onclick=doSesDel;
  if(!t.row&&t.fk==null){var ia=g("mqa");if(ia&&!ia.value){var nw=nowInput(),d8=nw.slice(0,11)+"08:00";ia.value=d8<=nw?d8:nw;t.fk=ia.value}}
 }
 if(t.v==="hisobot"){
  g("mqpm").onclick=function(){shiftM(-1)};g("mqnm").onclick=function(){shiftM(1)};
  [].forEach.call(c.querySelectorAll("[data-h]"),function(b){b.onclick=function(){var a=t.data[+b.getAttribute("data-h")];openTarix(a.id,a.ism)}})
 }
 var nv=g("mqn");
 if(nv&&!nv.hidden)[].forEach.call(nv.querySelectorAll("button"),function(b){b.onclick=function(){tab(b.getAttribute("data-t"))}})
}
function shiftM(d){
 var t=top(),y=t.ym.y,m=t.ym.m+d;if(m<1){m=12;y--}if(m>12){m=1;y++}
 var cur=ymNow();if(y>cur.y||(y===cur.y&&m>cur.m))return;
 t.ym={y:y,m:m};t.data=null;render();loadHisobot()
}
/* ---------- Admin bo'limi ---------- */
var AD={d:null,ed:{},kodOpen:0,msg:"",err:"",conf:0};
function adHtml(){return'<div id="mqad"><div class="mq-lo" style="color:var(--mut);padding:20px 4px">Yuklanmoqda…</div></div>'}
function adInit(){
 ensureCss();AD.d=null;AD.ed={};AD.kodOpen=0;AD.msg="";AD.err="";AD.conf=0;adLoad()
}
function ensureCss(){if(!g("mqcss")){var s=document.createElement("style");s.id="mqcss";s.textContent=CSS;document.head.appendChild(s)}}
function adLoad(){
 rpc("mq_admin",{},true).then(function(r){
  var b=g("mqad");if(!b)return;
  if(!r||!r.ok){AD.err=r&&r.e==="ruxsat"?"Admin sifatida kiring.":err(r&&r.e||"tarmoq");AD.d=null;adDraw();return}
  AD.d=r;AD.err="";adDraw()
 })
}
function genKod(){
 var A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",s="";
 var b=new Uint32Array(8);(window.crypto||window.msCrypto).getRandomValues(b);
 for(var i=0;i<8;i++)s+=A[b[i]%A.length];return s
}
function adDraw(){
 var b=g("mqad");if(!b)return;
 var d=AD.d,s="";
 if(AD.err)s+='<div class="mq-warn">'+esc(AD.err)+'</div>';
 if(AD.msg)s+='<div class="mq-ok">'+esc(AD.msg)+'</div>';
 if(!d){b.innerHTML=s+'<button class="mq-btn w" id="mqar">Qayta urinish</button>';g("mqar").onclick=adLoad;return}
 s+='<div class="mq-sec" style="margin-top:4px">Kirish kodi</div><div class="mq-card">';
 s+='<div class="mq-kod">'+(d.kod?esc(d.kod):"O‘rnatilmagan")+'</div>';
 s+='<div class="mq-mut" style="margin-top:10px">Xodimlar shu kod va ismi bilan kiradi. Kodni almashtirsangiz, hamma xodim yangi kodni bir marta kiritadi.</div>';
 if(AD.kodOpen){
  s+='<label class="mq-l" for="mqnk">Yangi kod (6–20 ta harf yoki raqam)</label><input class="mq-in" id="mqnk" maxlength="20" autocomplete="off" autocapitalize="characters" value="'+esc(AD.nk||"")+'">';
  s+='<div class="mq-acts"><button class="mq-btn" id="mqrk" type="button">Tasodifiy</button><button class="mq-btn pr" id="mqsk" type="button">Saqlash</button></div>';
  s+='<div style="text-align:center"><button class="mq-link" id="mqck">Bekor qilish</button></div>'
 }else s+='<div class="mq-acts"><button class="mq-btn w" id="mqok" type="button">'+(d.kod?"Kodni almashtirish":"Kod o‘rnatish")+'</button></div>';
 s+='</div>';
 s+='<div class="mq-sec">Xodimlar ('+d.azolar.length+')</div>';
 if(!d.azolar.length)s+='<div class="mq-emp">Hali hech kim kirmagan. Kodni xodimlarga bering, ular ism yozib kiradi.</div>';
 d.azolar.forEach(function(a){
  var e=AD.ed[a.id]||{lav:a.lavozim,imom:a.imom,ism:a.ism},ch=e.lav!==a.lavozim||e.imom!==a.imom||e.ism!==a.ism;
  s+='<div class="mq-card" data-id="'+a.id+'">';
  s+='<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b style="flex:1;min-width:0;word-break:break-word">'+esc(a.ism)+'</b>'+(!a.lavozim?'<span class="mq-tag r">Lavozim yo‘q</span>':"")+(a.yangi_qurilma?'<span class="mq-tag g">Yangi telefon</span>':"")+(a.kod_eski?'<span class="mq-tag m">Eski kod</span>':"")+'</div>';
  s+='<label class="mq-l">Ismi</label><input class="mq-in mqe" data-f="ism" maxlength="60" value="'+esc(e.ism)+'">';
  s+='<label class="mq-l">Lavozimi</label><input class="mq-in mqe" data-f="lav" maxlength="60" value="'+esc(e.lav)+'">';
  s+='<div style="display:flex;align-items:center;gap:10px;margin-top:14px"><span style="flex:1">Imom (boshqaruvchi)</span><button class="mq-tg mqim'+(e.imom?" on":"")+'" type="button" aria-label="Imom"><i></i></button></div>';
  s+='<div class="mq-acts"><button class="mq-btn pr mqsv" type="button"'+(ch||a.yangi_qurilma?"":" disabled")+'>Saqlash</button>';
  s+=AD.conf===a.id?'<button class="mq-btn dn mqdy" type="button">Ha, olib tashlash</button>':'<button class="mq-btn dn mqdl" type="button">Olib tashlash</button>';
  s+='</div></div>'
 });
 b.innerHTML=s;
 var e;
 if((e=g("mqok")))e.onclick=function(){AD.kodOpen=1;AD.nk=genKod();adDraw()};
 if((e=g("mqck")))e.onclick=function(){AD.kodOpen=0;adDraw()};
 if((e=g("mqrk")))e.onclick=function(){g("mqnk").value=genKod()};
 var sk=g("mqsk");if(sk)sk.onclick=function(){
  var v=g("mqnk").value.trim();AD.nk=v;
  if(!/^[A-Za-z0-9]{6,20}$/.test(v)){AD.err="Kod 6–20 ta harf yoki raqamdan iborat bo‘lsin (bo‘sh joysiz).";AD.msg="";adDraw();return}
  sk.disabled=true;
  rpc("mq_admin_kod",{p_kod:v},true).then(function(r){
   if(r&&r.ok){AD.msg="Kod saqlandi. Xodimlarga yangi kodni bering.";AD.err="";AD.kodOpen=0;adLoad()}
   else{AD.err=r&&r.e==="kod"?"Kod 6–20 ta harf yoki raqamdan iborat bo‘lsin.":err(r&&r.e||"tarmoq");AD.msg="";adDraw()}
  })
 };
 [].forEach.call(b.querySelectorAll(".mq-card[data-id]"),function(card){
  var id=+card.getAttribute("data-id"),a=d.azolar.filter(function(x){return x.id===id})[0];
  var get=function(){return AD.ed[id]||(AD.ed[id]={lav:a.lavozim,imom:a.imom,ism:a.ism})};
  var sv=card.querySelector(".mqsv");
  var upd=function(){var x=get();sv.disabled=!(x.lav!==a.lavozim||x.imom!==a.imom||x.ism!==a.ism||a.yangi_qurilma)};
  [].forEach.call(card.querySelectorAll(".mqe"),function(inp){inp.oninput=function(){get()[inp.getAttribute("data-f")]=inp.value;upd()}});
  card.querySelector(".mqim").onclick=function(){var x=get();x.imom=!x.imom;this.classList.toggle("on",x.imom);upd()};
  sv.onclick=function(){
   var x=get();sv.disabled=true;
   rpc("mq_admin_azo",{p_id:id,p_ism:x.ism,p_lavozim:x.lav,p_imom:x.imom,p_faol:true},true).then(function(r){
    if(r&&r.ok){delete AD.ed[id];AD.msg="Saqlandi.";AD.err="";adLoad()}
    else{AD.err=err(r&&r.e||"tarmoq");AD.msg="";adDraw()}
   })
  };
  var dl=card.querySelector(".mqdl"),dy=card.querySelector(".mqdy");
  if(dl)dl.onclick=function(){AD.conf=id;adDraw()};
  if(dy)dy.onclick=function(){
   rpc("mq_admin_azo",{p_id:id,p_ism:a.ism,p_lavozim:a.lavozim,p_imom:a.imom,p_faol:false},true).then(function(r){
    AD.conf=0;
    if(r&&r.ok){AD.msg=a.ism+" olib tashlandi.";AD.err="";delete AD.ed[id];adLoad()}
    else{AD.err=err(r&&r.e||"tarmoq");AD.msg="";adDraw()}
   })
  }
 })
}
window.MQ={enter:enter,back:function(){if(st.open)back()},isOpen:function(){return!!st.open},adHtml:adHtml,adInit:adInit,
 _s:st};
})();
