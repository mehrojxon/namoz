/* Birgalikda xatm: faqat bo‘lim ochilganda yuklanadi (index.html ga og‘irlik qo‘shmaydi) */
(function(){
"use strict";
if(window.KH)return;
const NS=2; /* 30 pora = 60 yarim pora */
const LSK="khl",TKK="khtk",NMK="khnm";
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const B=()=>document.getElementById("xtbody");
const SHEET=()=>document.getElementById("xt");
const E=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* ---------- hisob-kitob (sof funksiyalar) ---------- */
const f=u=>String(u/2).replace(".",",");
const cnt=u=>f(u)+" pora";
const pora=u=>Math.ceil(u/2);
function rng(a,b){
  const s=pora(a),e=pora(b);
  if(a===b)return s+"-poraning "+(a%2?"birinchi":"ikkinchi")+" yarmi";
  if(a%2===1&&b%2===0&&s===e)return s+"-pora";
  return (a%2===0?s+"-pora yarmidan":s+"-poradan")+" "+(b%2===1?e+"-pora yarmigacha":e+"-poragacha");
}
function runs(us){const r=[];for(const u of us){const l=r[r.length-1];if(l&&u===l[1]+1)l[1]=u;else r.push([u,u])}return r}
const txt=us=>runs(us).map(r=>rng(r[0],r[1])).join(" va ");
/* R yarim pora n kishiga: ulush yarim poradan; ortig‘i oxirgi odamlarga (+1 poradan oshmaydi) */
function split(n,R){
  const base=Math.floor(R/n);let r=R-base*n;const a=Array(n).fill(base);let i=n-1;
  while(r>=2){a[i--]+=2;r-=2}
  if(r===1)a[i]+=1;
  return a;
}
function chunk(us,sz){let i=0;return sz.map(s=>{const o=us.slice(i,i+s);i+=s;return o})}

/* ---------- qurilma, ro‘yxat, so‘rovlar ---------- */
function tok(){
  let t=ls.get(TKK);
  if(!t||t.length<16){
    try{const a=new Uint8Array(16);crypto.getRandomValues(a);t=Array.from(a,x=>x.toString(16).padStart(2,"0")).join("")}
    catch(e){t=(Math.random().toString(16).slice(2)+Date.now().toString(16)+Math.random().toString(16).slice(2)).padEnd(32,"0")}
    ls.set(TKK,t);
  }
  return t;
}
function lst(){try{const a=JSON.parse(ls.get(LSK)||"[]");return Array.isArray(a)?a.filter(x=>x&&typeof x.c==="string"):[]}catch(e){return[]}}
function saveLst(a){ls.set(LSK,JSON.stringify(a.slice(0,30)))}
function upLst(c,patch){
  const a=lst(),i=a.findIndex(x=>x.c===c);
  if(i<0)a.unshift(Object.assign({c},patch,{t:Date.now()}));
  else{a[i]=Object.assign(a[i],patch,{t:Date.now()})}
  saveLst(a);
}
function dropLst(c){saveLst(lst().filter(x=>x.c!==c))}
const MSG={
  code_taken:"Bu kod band. Boshqasini tanlang",no_group:"Bunday xatm topilmadi",full:"Xatm to‘lgan: 60 kishidan ortiq bo‘lmaydi",
  not_member:"Siz bu xatmda emassiz",bad_code:"Kod 6–24 ta belgi: lotin harf, raqam, - yoki _",bad_name:"Ism 1–24 harf bo‘lsin",
  bad_pin:"PIN 4 ta raqam bo‘lsin",limit:"Bu telefon juda ko‘p xatmda ishtirok etmoqda",not_sardor:"Bu amal faqat Sardorga ruxsat etiladi",
  not_allowed:"Bu amalga ruxsat yo‘q",locked:"Ko‘p urinish bo‘ldi. 15 daqiqadan keyin qayta urinib ko‘ring",net:"Internet yo‘q yoki sekin. Qayta urinib ko‘ring",
  incomplete:"Hamma poralar taqsimlanmadi",bad_member:"Ishtirokchilar ro‘yxati o‘zgardi. Qaytadan urinib ko‘ring",already_member:"Siz allaqachon qo‘shilgansiz",
  no_member:"Ishtirokchi topilmadi",no_share:"Bu ishtirokchida ulush yo‘q",is_sardor:"Bu ism Sardorniki"
};
const errText=e=>{const m=String(e&&e.message||"");return MSG[m]||"Xatolik yuz berdi. Qayta urinib ko‘ring"};
async function rpc(fn,a){
  const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),12000);
  try{
    const r=await fetch(SB+"/rest/v1/rpc/"+fn,{method:"POST",headers:H(),body:JSON.stringify(a),signal:ctl.signal,cache:"no-store"});
    let j=null;try{j=await r.json()}catch(e){}
    if(!r.ok)throw new Error((j&&j.message)||"http");
    return j;
  }catch(e){
    if(e&&e.name==="AbortError"||e instanceof TypeError)throw new Error("net");
    throw e;
  }finally{clearTimeout(t)}
}
const tcall=(fn,a)=>rpc(fn,Object.assign({p_token:tok()},a));

/* ---------- holat ---------- */
let V="home",CUR=null,S=null,POLL=0,BUSY=0,DLG=0,JN=null,DS=null,NEWC=null,CHK=0;
const sheetOn=()=>SHEET()&&SHEET().classList.contains("on");

function derive(s){
  const byId={};s.members.forEach(m=>{byId[m.id]=m});
  const act=s.members.filter(m=>!m.removed);
  const by={};s.units.forEach(x=>{if(x.m!=null)(by[x.m]=by[x.m]||[]).push(x)});
  const undone=s.units.filter(x=>!x.d).map(x=>x.u);
  const D={code:s.code,me:s.me,sardor:s.sardor,byId,act,by,undone,doneU:s.units.length-undone.length,total:s.units.length,
    assigned:s.units.some(x=>x.m!=null),isS:s.me===s.sardor};
  D.share=mid=>{const a=by[mid]||[];const un=a.filter(x=>!x.d).map(x=>x.u);return{n:a.length,un,all:a.map(x=>x.u),done:a.length>0&&un.length===0}};
  D.fin=D.assigned&&undone.length===0;
  D.free=s.units.filter(x=>x.m==null&&!x.d).length; /* egasiz (chiqarilganlardan bo‘shagan) */
  return D;
}

/* ---------- umumiy chizish ---------- */
const ICON_X='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const ICON_B='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const CK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function head(t,s,back){
  document.getElementById("xtti").textContent=t;
  document.getElementById("xtsb").textContent=s||"";
  const b=document.getElementById("xtcl");b.innerHTML=back?ICON_B:ICON_X;b.setAttribute("aria-label",back?"Orqaga":"Yopish");
}
function put(html){
  const box=SHEET().querySelector(".box"),y=box?box.scrollTop:0;
  B().innerHTML=html;
  if(box)box.scrollTop=y;
}
const av=(name,d)=>`<span class="kav${d?" ok":""}">${E(String(name).trim().charAt(0).toUpperCase())}${d?`<i>${CK}</i>`:""}</span>`;
function note(msg){return`<div class="khn0">${msg}</div>`}
function stopPoll(){clearInterval(POLL);POLL=0}
function startPoll(){
  stopPoll();
  POLL=setInterval(()=>{if(!document.hidden&&sheetOn()&&(V==="xatm")&&!DLG&&!BUSY)load(CUR,true)},20000);
}
function toView(v){stopPoll();V=v;if(v==="xatm")startPoll()}

/* ---------- 1. bosh oyna ---------- */
function summaryOf(x){
  if(x.fin)return`<small>${x.n||0} ishtirokchi · yakunlangan</small><div class="kbar"><i style="width:100%"></i></div><small>30 / 30 pora o‘qildi</small>`;
  if(!x.a)return`<small>${x.n||1} ishtirokchi · hali taqsimlanmagan</small>`;
  const p=Math.round((x.d||0)/60*100);
  return`<small>${x.n||1} ishtirokchi</small><div class="kbar"><i style="width:${p}%"></i></div><small>${f(x.d||0)} / 30 pora o‘qildi</small>`;
}
function home(){
  toView("home");CUR=null;S=null;
  drawHome();
  /* eskirgan kartalarni sekin yangilash: eng ko‘pi bilan 4 ta, 90 soniyadan eski bo‘lsa */
  lst().filter(x=>Date.now()-(x.t||0)>90000).slice(0,4).forEach(x=>{
    tcall("kh_state",{p_code:x.c}).then(s=>{cache(derive(s));if(V==="home"&&sheetOn())drawHome()})
      .catch(e=>{const m=String(e&&e.message);if(m==="not_member"||m==="no_group"){dropLst(x.c);if(V==="home"&&sheetOn())drawHome()}});
  });
}
function drawHome(){
  head("Birgalikda xatm","Qur’onni do‘stlar bilan bo‘lib o‘qing",false);
  const a=lst();
  put(`<button type="button" class="khb" data-k="new">Xatm ochish</button>
   <button type="button" class="khb s" data-k="join">Kod bilan qo‘shilish</button>
   ${a.length?`<div class="khl">Mening xatmlarim</div>`+a.map(x=>`<button type="button" class="khx" data-k="open" data-c="${E(x.c)}"><div class="r"><b data-nolc>${E(x.c)}</b>${x.s?'<span class="ktag">Sardor</span>':""}</div>${summaryOf(x)}</button>`).join(""):""}`);
}
function cache(D){upLst(D.code,{s:D.isS?1:0,n:D.act.length,d:D.doneU,a:D.assigned?1:0,fin:D.fin?1:0})}

/* ---------- 2. xatm ochish ---------- */
const CODE_RE=/^[a-z0-9_-]{6,24}$/;
function pinBoxes(id){return`<div class="kpin" id="${id}">${[0,1,2,3].map(i=>`<input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="1" autocomplete="off" aria-label="PIN ${i+1}">`).join("")}</div>`}
function pinWire(root,onChange){
  const ins=[...root.querySelectorAll("input")];
  ins.forEach((el,i)=>{
    el.addEventListener("input",()=>{
      el.value=el.value.replace(/\D/g,"").slice(-1);
      if(el.value&&i<3)ins[i+1].focus();
      onChange&&onChange();
    });
    el.addEventListener("keydown",e=>{if(e.key==="Backspace"&&!el.value&&i>0){ins[i-1].focus();ins[i-1].value="";onChange&&onChange()}});
    el.addEventListener("paste",e=>{
      const d=((e.clipboardData||window.clipboardData).getData("text")||"").replace(/\D/g,"").slice(0,4);
      if(!d)return;e.preventDefault();ins.forEach((x,k)=>{x.value=d[k]||""});(ins[Math.min(d.length,3)]).focus();onChange&&onChange();
    });
  });
}
const pinVal=root=>[...root.querySelectorAll("input")].map(x=>x.value).join("");
function newView(){
  toView("new");NEWC={free:null};
  head("Xatm ochish","",true);
  put(`<div class="khc">
   <div class="kf"><label for="khcode">Xatm kodi</label><input id="khcode" data-nolc maxlength="24" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Masalan: ramazon2027"><p class="kn" id="khcm" data-nolc></p></div>
   <div class="kf"><label for="khname">Ismingiz</label><input id="khname" maxlength="24" autocomplete="off" autocapitalize="words" value="${E(ls.get(NMK)||"")}"></div>
   <div class="kf" style="margin:0"><label>Sardor PIN-kodi (4 xonali)</label>${pinBoxes("khpin")}<p class="kn">Sardorlikni boshqa telefonda qaytarish uchun</p></div>
  </div>
  <button type="button" class="khb" id="khgo" disabled>Xatmni ochish</button>`);
  const code=document.getElementById("khcode"),nm=document.getElementById("khname"),pn=document.getElementById("khpin"),msg=document.getElementById("khcm"),go=document.getElementById("khgo");
  const upd=()=>{
    const c=code.value;
    if(!c){msg.textContent="";msg.className="kn"}
    else if(!CODE_RE.test(c)){msg.textContent="Kamida 6 ta belgi: lotin harf, raqam, - yoki _";msg.className="kn"}
    else if(NEWC.free===true){msg.textContent="Kod bo‘sh. Do‘stlaringizga shu kodni yuborasiz";msg.className="kn ok"}
    else if(NEWC.free===false){msg.textContent="Bu kod band. Boshqasini tanlang";msg.className="kn bad"}
    else{msg.textContent="";msg.className="kn"}
    go.disabled=!(CODE_RE.test(c)&&NEWC.free!==false&&nm.value.trim().length>=1&&/^\d{4}$/.test(pinVal(pn)));
  };
  code.addEventListener("input",()=>{
    code.value=code.value.toLowerCase().replace(/[^a-z0-9_-]/g,"");
    NEWC.free=null;upd();clearTimeout(CHK);
    if(CODE_RE.test(code.value)){
      const c=code.value;
      CHK=setTimeout(()=>{
        rpc("kh_peek",{p_code:c}).then(()=>{if(code.value===c){NEWC.free=false;upd()}})
          .catch(e=>{if(code.value===c&&String(e.message)==="no_group"){NEWC.free=true;upd()}});
      },450);
    }
  });
  nm.addEventListener("input",upd);pinWire(pn,upd);upd();
  go.onclick=()=>run(go,async()=>{
    const c=code.value,n=nm.value.trim();
    await rpc("kh_create",{p_code:c,p_name:n,p_pin:pinVal(pn),p_token:tok()});
    ls.set(NMK,n);upLst(c,{s:1,n:1,d:0,a:0,fin:0});
    toast("Xatm ochildi");openX(c);
  },e=>{if(String(e.message)==="code_taken"){NEWC.free=false;upd()}});
}

/* ---------- 3. kod bilan qo‘shilish ---------- */
function joinView(){
  toView("join");JN={pk:null};
  head("Kod bilan qo‘shilish","",true);
  put(`<div class="khc"><div class="kf" style="margin:0"><label for="khcode">Xatm kodi</label><input id="khcode" data-nolc maxlength="24" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false"><p class="kn" id="khcm"></p></div></div><div id="khjx"></div>`);
  const code=document.getElementById("khcode"),msg=document.getElementById("khcm");let tm=0,last="";
  code.addEventListener("input",()=>{
    code.value=code.value.toLowerCase().replace(/[^a-z0-9_-]/g,"");
    clearTimeout(tm);JN.pk=null;document.getElementById("khjx").innerHTML="";msg.textContent="";msg.className="kn";
    if(code.value.length<4)return;
    const c=code.value;
    tm=setTimeout(()=>{
      rpc("kh_peek",{p_code:c}).then(p=>{if(code.value!==c)return;JN.pk=p;msg.textContent="";joinRest()})
        .catch(e=>{if(code.value!==c)return;msg.textContent=String(e.message)==="no_group"?(c.length>=6?"Bunday xatm topilmadi":""):errText(e);msg.className="kn bad"});
    },450);
  });
  code.focus();
}
function joinRest(){
  const p=JN.pk,box=document.getElementById("khjx");if(!p||!box)return;
  const sar=p.members.find(m=>m.id===p.sardor);
  box.innerHTML=`<div class="khc"><div class="khin"><b data-nolc>${E(p.code)}</b><span>Sardor: ${E(sar?sar.name:"")} · ${p.members.length} ishtirokchi</span></div>
   <div class="kf" style="margin:14px 0 0"><label for="khname">Ismingiz</label><input id="khname" maxlength="24" autocomplete="off" autocapitalize="words" placeholder="Masalan: Abdulloh" value="${E(ls.get(NMK)||"")}"><p class="kn">Ro‘yxatda shu ism ko‘rinadi</p></div></div>
   <button type="button" class="khb" id="khgo" ${(ls.get(NMK)||"").trim()?"":"disabled"}>Qo‘shilish</button>
   <div class="khl">Oldin qo‘shilganmisiz? Ismingizni tanlang</div>
   <div class="khc flush"><ul class="kpl">${p.members.map(m=>`<li class="tap" data-k="claim" data-id="${m.id}"><span class="kav">${E(m.name.charAt(0).toUpperCase())}</span><div class="nm"><b>${E(m.name)}</b>${m.id===p.sardor?'<small>Sardor · PIN kerak bo‘ladi</small>':""}</div><span class="chev">›</span></li>`).join("")}</ul></div>`;
  const nm=document.getElementById("khname"),go=document.getElementById("khgo");
  nm.addEventListener("input",()=>{go.disabled=nm.value.trim().length<1});
  go.onclick=()=>run(go,async()=>{
    const n=nm.value.trim();
    await rpc("kh_join",{p_code:p.code,p_name:n,p_token:tok()});
    ls.set(NMK,n);upLst(p.code,{s:0});toast("Xatmga qo‘shildingiz");openX(p.code);
  });
}
async function claim(id){
  const p=JN&&JN.pk;if(!p)return;const m=p.members.find(x=>x.id===id);if(!m)return;
  if(id===p.sardor){
    dlg(`<h3>Sardor PIN-kodi</h3><p>Xatmni ochganda kiritgan 4 xonali PIN-kodni yozing</p>${pinBoxes("khpin2")}<div class="ker" id="kher"></div>
      <div class="kdb"><button type="button" class="khb s" data-d="x">Bekor qilish</button><button type="button" class="khb" id="khok" disabled>Tasdiqlash</button></div>`,d=>{
      const pn=d.querySelector("#khpin2"),ok=d.querySelector("#khok"),er=d.querySelector("#kher");
      pinWire(pn,()=>{ok.disabled=!/^\d{4}$/.test(pinVal(pn));er.textContent=""});pn.querySelector("input").focus();
      ok.onclick=async()=>{
        ok.disabled=true;
        try{
          const r=await rpc("kh_recover",{p_code:p.code,p_pin:pinVal(pn),p_token:tok()});
          if(!r||!r.ok){er.textContent="PIN noto‘g‘ri";ok.disabled=false;pn.querySelectorAll("input").forEach(x=>{x.value=""});pn.querySelector("input").focus();return}
          closeDlg();upLst(p.code,{s:1});toast("Sardorlik qaytarildi");openX(p.code);
        }catch(e){er.textContent=errText(e);ok.disabled=false}
      };
    });
    return;
  }
  if(!await uConfirm("«"+m.name+"» ismi bilan kirasizmi? Boshqa telefonda bu ism ishlamay qoladi.","Ha, kiraman"))return;
  try{
    await rpc("kh_claim",{p_code:p.code,p_member:id,p_token:tok()});
  }catch(e){if(String(e.message)!=="already_member"){toast(errText(e));return}}
  upLst(p.code,{s:0});openX(p.code);
}

/* ---------- 4. xatm oynasi ---------- */
async function openX(code){
  CUR=code;S=null;toView("xatm");
  head(code,"",false);
  put(`<div class="khn0">Yuklanmoqda…</div>`);
  await load(code,false);
}
async function load(code,quiet){
  try{
    const s=await tcall("kh_state",{p_code:code});
    if(CUR!==code)return;
    S=derive(s);cache(S);
    if(V==="xatm"&&!DLG)drawX();
  }catch(e){
    const m=String(e&&e.message);
    if(m==="not_member"||m==="no_group"){
      dropLst(code);if(CUR!==code)return;
      toast(m==="no_group"?"Xatm topilmadi. 60 kundan ortiq harakatsiz xatmlar o‘chiriladi":"Siz bu xatmda emassiz");
      home();return;
    }
    if(!quiet&&CUR===code&&!S){put(`<div class="khn0">${E(errText(e))}</div><button type="button" class="khb s" data-k="retry">Qayta urinish</button>`)}
  }
}
function shareText(code){return"Jannat sari ilovasida birga xatm qilamiz. «Birgalikda xatm» bo‘limida kodni kiriting: "+code+"\nhttps://mehrojxon.github.io/namoz/"}
function codeCard(D){return`<div class="khc"><div class="kcode"><b data-nolc>${E(D.code)}</b><button type="button" class="kmini" data-k="copy">Nusxalash</button></div></div>`}
function ring(D){
  const C=2*Math.PI*38,p=D.doneU/D.total;
  return`<div class="kring"><svg viewBox="0 0 92 92" aria-hidden="true"><circle class="bg" cx="46" cy="46" r="38"/><circle class="fg" cx="46" cy="46" r="38" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${(C*(1-p)).toFixed(2)}"/></svg><div><b>${f(D.doneU)}</b><small>/ ${f(D.total)} pora</small></div></div>`;
}
function rowTap(D,m){return D.isS||m.id===D.me}
function drawX(){
  const D=S;if(!D)return;
  const sar=D.byId[D.sardor];
  if(D.fin)return drawFin(D);
  head(D.code,D.isS?"Siz Sardorsiz":"Sardor: "+(sar?sar.name:""),false);
  if(!D.assigned){
    put(`${codeCard(D)}
     <div class="khl">Ishtirokchilar · ${D.act.length}</div>
     <div class="khc flush"><ul class="kpl">${D.act.map(m=>`<li class="${rowTap(D,m)?"tap":""}" ${rowTap(D,m)?`data-k="mem" data-id="${m.id}"`:""}>${av(m.name)}<div class="nm"><b>${E(m.name)}${m.id===D.sardor?'<span class="ktag">Sardor</span>':""}${m.id===D.me?'<span class="ktag me">Siz</span>':""}</b></div>${rowTap(D,m)?'<span class="chev">›</span>':""}</li>`).join("")}</ul></div>
     ${D.isS?`<button type="button" class="khb" data-k="dist">Poralarni taqsimlash</button>`:`<div class="khn0">Sardor poralarni taqsimlaguncha kuting</div>`}`);
    return;
  }
  const holders=D.act.filter(m=>D.share(m.id).n>0);
  const k=holders.filter(m=>D.share(m.id).done).length;
  const me=D.share(D.me);
  const meCard=me.n===0
    ?`<div class="khc ksh"><div class="b">Sizga hali ulush berilmagan</div><div class="b" style="margin:8px 0 0">Sardor qayta taqsimlaganda ulush olasiz</div></div>`
    :me.done
      ?`<div class="khc ksh"><div class="a">${cnt(me.all.length)}</div><div class="ok">${CK}<span>O‘qildi</span></div><button type="button" class="kund" data-k="undo">Bekor qilish</button></div>`
      :`<div class="khc ksh"><div class="a">${cnt(me.un.length)}</div><div class="b">${txt(me.un)}</div><button type="button" class="khb" data-k="read">O‘qidim</button></div>`;
  put(`<div class="khero">${ring(D)}<div style="min-width:0"><h2>${k} / ${holders.length} kishi o‘qidi</h2><p>Qoldi: ${cnt(D.undone.length)}</p></div></div>
   <div class="khl" style="margin-top:6px">Sizning ulushingiz</div>${meCard}
   <div class="khl">Ishtirokchilar</div>
   <div class="khc flush"><ul class="kpl">${D.act.map(m=>{
      const sh=D.share(m.id),t=rowTap(D,m);
      const sub=sh.n===0?"Ulush berilmagan":sh.done?"O‘qildi":txt(sh.un);
      const amt=sh.n===0?"":cnt(sh.done?sh.all.length:sh.un.length);
      return`<li class="${t?"tap":""}" ${t?`data-k="mem" data-id="${m.id}"`:""}>${av(m.name,sh.done)}<div class="nm"><b>${E(m.name)}${m.id===D.sardor?'<span class="ktag">Sardor</span>':""}${m.id===D.me?'<span class="ktag me">Siz</span>':""}</b><small>${sub}</small></div><span class="rt">${amt}</span>${t?'<span class="chev">›</span>':""}</li>`}).join("")}</ul></div>
   ${D.isS&&D.free>0?`<div class="khn0" style="color:var(--gold)">Egasiz qolgan ulush: ${cnt(D.free)}. Qayta taqsimlang</div>`:""}
   ${D.isS?`<button type="button" class="khb s" data-k="redist">O‘qilmaganlarni qayta taqsimlash</button>`:""}
   ${codeCard(D)}`);
}
function drawFin(D){
  head(D.code,"",false);
  const people=Object.keys(D.by).map(id=>D.byId[id]).filter(Boolean);
  put(`<div class="kfin"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.2 2.4 3.2-.5.9 3.1 3 1.3-1 3.1 1 3.1-3 1.3-.9 3.1-3.2-.5L12 21.2l-2.2-2.4-3.2.5-.9-3.1-3-1.3 1-3.1-1-3.1 3-1.3.9-3.1 3.2.5z"/><path d="M8.6 12.2l2.5 2.5 4.4-5"/></svg>
   <h2>Xatm yakunlandi</h2><p>30 / 30 pora o‘qildi</p></div>
   <div class="khl">Ishtirok etganlar</div>
   <div class="khc flush"><ul class="kpl">${people.map(m=>`<li>${av(m.name,true)}<div class="nm"><b>${E(m.name)}</b></div><span class="rt">${cnt(D.by[m.id].length)}</span></li>`).join("")}</ul></div>
   <button type="button" class="khb s" data-k="close">Yopish</button>`);
}

/* ---------- 5. taqsimlash ---------- */
function distView(re){
  const D=S;if(!D||!D.isS)return;
  const U=re?D.undone.slice():Array.from({length:60},(_,i)=>i+1);
  const people=D.act;
  if(!people.length||!U.length)return;
  toView("dist");
  DS={re:!!re,U,people,mode:"auto",man:null,min:re?0:1};
  drawDist();
}
function autoSizes(){return split(DS.people.length,DS.U.length)}
function drawDist(){
  const D=S,d=DS;
  head("Taqsimlash",D.code+" · "+d.people.length+" ishtirokchi",true);
  const seg=`<div class="kseg"><button type="button" data-k="mode" data-m="auto" class="${d.mode==="auto"?"on":""}">Avto</button><button type="button" data-k="mode" data-m="man" class="${d.mode==="man"?"on":""}">Qo‘lda</button></div>`;
  const sizes=d.mode==="auto"?autoSizes():d.man;
  const parts=chunk(d.U,sizes);
  const T=d.U.length,used=sizes.reduce((a,b)=>a+b,0),left=T-used;
  let html=seg;
  if(d.mode==="auto"){
    const g=[];sizes.forEach(s=>{const x=g.find(q=>q.s===s);x?x.c++:g.push({s,c:1})});
    html+=`<div class="kcalc">${g.map(q=>`<div class="l"><span>${q.c} kishi × ${cnt(q.s)}</span><b>${cnt(q.c*q.s)}</b></div>`).join("")}<div class="l t"><span>Jami</span><b>${cnt(T)} ✓</b></div></div>`;
  }else{
    html+=`<div class="krem${left===0?" zero":""}"><div class="t"><b>${f(used)} / ${f(T)} pora</b><small>${left>0?"Hali berilmagan ulush bor":left<0?"Ortiqcha berilgan":"Hammasi taqsimlandi"}</small></div><div class="q">${left>0?"Qoldi":left<0?"Ortiq":"Tayyor"}<b>${left===0?"✓":f(Math.abs(left))}</b></div></div>`;
  }
  html+=`<div class="khc flush"><ul class="kpl">${d.people.map((m,i)=>{
    const sz=sizes[i],sub=sz>0?txt(parts[i]):"Ulush berilmagan";
    const right=d.mode==="auto"?`<span class="rt">${cnt(sz)}</span>`
      :`<div class="kst"><button type="button" data-k="step" data-i="${i}" data-d="-1" aria-label="Kamaytirish" ${sz<=d.min?"disabled":""}>−</button><output>${f(sz)}</output><button type="button" data-k="step" data-i="${i}" data-d="1" aria-label="Ko‘paytirish" ${left<=0?"disabled":""}>+</button></div>`;
    return`<li>${av(m.name)}<div class="nm"><b>${E(m.name)}</b><small>${sub}</small></div>${right}</li>`}).join("")}</ul></div>`;
  const ok=d.mode==="auto"||left===0;
  html+=`<button type="button" class="khb" data-k="dgo" ${ok?"":"disabled"}>Tasdiqlash</button>`;
  html+=d.mode==="auto"?`<button type="button" class="khb s" data-k="mode" data-m="man">Qo‘lda o‘zgartirish</button>`:`<button type="button" class="khb s" data-k="eq">Teng taqsimlash</button>`;
  put(html);
}
async function distGo(btn){
  const d=DS;
  if(d.re&&!await uConfirm(cnt(d.U.length)+" qayta taqsimlanadi. O‘qilganlar o‘zgarmaydi.","Taqsimlash"))return;
  const sizes=d.mode==="auto"?autoSizes():d.man;
  const parts=chunk(d.U,sizes);
  const map=[];parts.forEach((us,i)=>us.forEach(u=>map.push({u,m:d.people[i].id})));
  await run(btn,async()=>{
    await tcall("kh_assign",{p_code:CUR,p_map:map});
    toast("Poralar taqsimlandi");
    DS=null;toView("xatm");await load(CUR,false);drawX();
  });
}

/* ---------- ishtirokchi amallari ---------- */
async function memberSheet(id){
  const D=S;if(!D)return;const m=D.byId[id];if(!m)return;
  const sh=D.share(id),self=id===D.me;
  dlg(`<h3>${E(m.name)}</h3>${sh.n?`<p>${cnt(sh.done?sh.all.length:sh.un.length)}${sh.done?" · o‘qildi":""}</p>`:""}
   <button type="button" class="ka" data-d="rename">Ismni o‘zgartirish</button>
   ${D.isS&&!self&&sh.n>0?`<button type="button" class="ka" data-d="${sh.done?"unmark":"mark"}">${sh.done?"O‘qilmagan deb belgilash":"O‘qildi deb belgilash"}</button>`:""}
   ${D.isS&&!self?`<button type="button" class="ka" data-d="sardor">Sardor qilish</button><button type="button" class="ka red" data-d="remove">Xatmdan chiqarish</button>`:""}
   <button type="button" class="ka" data-d="x">Yopish</button>`,d=>{
    d.onclick2=async a=>{
      closeDlg();
      if(a==="rename")return renameDlg(id,m.name);
      if(a==="mark"||a==="unmark"){try{await tcall("kh_mark_share",{p_code:CUR,p_member:id,p_done:a==="mark"});await load(CUR,false)}catch(e){toast(errText(e))}return}
      if(a==="sardor"){
        if(!await uConfirm("«"+m.name+"» Sardor bo‘ladi. Siz oddiy ishtirokchi bo‘lib qolasiz.","Topshirish"))return;
        try{await tcall("kh_transfer",{p_code:CUR,p_member:id});toast("Sardorlik topshirildi");await load(CUR,false)}catch(e){toast(errText(e))}return}
      if(a==="remove"){
        if(!await uConfirm("«"+m.name+"» xatmdan chiqariladi. Uning o‘qilmagan ulushi bo‘shaydi.","Chiqarish"))return;
        try{await tcall("kh_remove",{p_code:CUR,p_member:id});toast("Chiqarildi");await load(CUR,false)}catch(e){toast(errText(e))}
      }
    };
  });
}
function renameDlg(id,old){
  dlg(`<h3>Ismni o‘zgartirish</h3><div class="kf" style="margin:8px 0 6px"><input id="khrn" maxlength="24" autocomplete="off" autocapitalize="words" value="${E(old)}" aria-label="Ism"></div><div class="ker" id="kher"></div>
   <div class="kdb"><button type="button" class="khb s" data-d="x">Bekor qilish</button><button type="button" class="khb" id="khok">Saqlash</button></div>`,d=>{
    const inp=d.querySelector("#khrn"),ok=d.querySelector("#khok"),er=d.querySelector("#kher");inp.focus();inp.select();
    inp.addEventListener("input",()=>{ok.disabled=!inp.value.trim()});
    ok.onclick=async()=>{
      ok.disabled=true;
      try{const r=await tcall("kh_rename",{p_code:CUR,p_member:id,p_name:inp.value.trim()});
        if(id===S.me)ls.set(NMK,r.name);closeDlg();await load(CUR,false)}
      catch(e){er.textContent=errText(e);ok.disabled=false}
    };
  });
}

/* ---------- dialog ---------- */
function dlg(html,wire){
  closeDlg();DLG=1;
  const o=document.createElement("div");o.className="khd";o.id="khd";
  o.innerHTML=`<div class="khdb">${html}</div>`;
  document.body.appendChild(o);
  o.addEventListener("click",e=>{
    if(e.target===o){closeDlg();return}
    const a=e.target.closest("[data-d]");if(!a)return;
    const v=a.dataset.d;
    if(v==="x"){closeDlg();return}
    if(o.onclick2)o.onclick2(v);
  });
  if(wire)wire(o);
}
function closeDlg(){const o=document.getElementById("khd");if(o)o.remove();DLG=0}

/* ---------- yordamchi: tugmani band qilib bajarish ---------- */
async function run(btn,fn,onErr){
  if(BUSY)return;BUSY=1;const t=btn&&btn.textContent;if(btn){btn.disabled=true;btn.dataset.t=t}
  try{await fn()}
  catch(e){toast(errText(e));if(onErr)try{onErr(e)}catch(x){}}
  finally{BUSY=0;if(btn&&btn.isConnected){btn.disabled=false}}
}
async function copyText(t){
  try{const P=window.Clipboard&&Clipboard.prototype.writeText;if(P&&navigator.clipboard){await P.call(navigator.clipboard,t);return true}}catch(e){}
  try{const a=document.createElement("textarea");a.value=t;a.style.cssText="position:fixed;left:-999px;top:0";document.body.appendChild(a);a.select();const ok=document.execCommand("copy");a.remove();return ok}catch(e){return false}
}

/* ---------- hodisalar ---------- */
function onClick(e){
  const el=e.target.closest("[data-k]");if(!el||!SHEET().contains(el))return;
  const k=el.dataset.k;
  if(k==="new")return newView();
  if(k==="join")return joinView();
  if(k==="open"){return openX(el.dataset.c)}
  if(k==="retry"){return openX(CUR)}
  if(k==="claim"){return claim(+el.dataset.id)}
  if(k==="copy"){return copyText(shareText(S.code)).then(ok=>toast(ok?"Nusxalandi":"Nusxalab bo‘lmadi"))}
  if(k==="dist")return distView(false);
  if(k==="redist")return distView(true);
  if(k==="mem")return memberSheet(+el.dataset.id);
  if(k==="close")return close();
  if(k==="read"||k==="undo"){
    return run(el,async()=>{await tcall("kh_mark_share",{p_code:CUR,p_member:S.me,p_done:k==="read"});await load(CUR,false)});
  }
  if(k==="mode"&&DS){
    if(el.dataset.m==="man"){if(DS.mode!=="man"){DS.man=autoSizes().slice();DS.mode="man"}}else DS.mode="auto";
    return drawDist();
  }
  if(k==="eq"&&DS){DS.man=autoSizes().slice();return drawDist()}
  if(k==="step"&&DS){
    const i=+el.dataset.i,dl=+el.dataset.d,left=DS.U.length-DS.man.reduce((a,b)=>a+b,0);
    if(dl>0&&left<=0)return;if(dl<0&&DS.man[i]<=DS.min)return;
    DS.man[i]+=dl;return drawDist();
  }
  if(k==="dgo")return distGo(el);
}
function back(){
  if(V==="dist"){DS=null;toView("xatm");if(S)drawX();else openX(CUR);return}
  if(V==="new"||V==="join"){home();return}
  close();
}
function close(){stopPoll();closeDlg();SHEET().classList.remove("on");V="home";CUR=null}
function open(){
  if(!SHEET())return;
  tok();SHEET().classList.add("on");
  home();
}
function wire(){
  const sh=SHEET();if(sh.dataset.khw)return;sh.dataset.khw="1";
  sh.addEventListener("click",onClick);
  sh.addEventListener("click",e=>{if(e.target===sh)close()});
  document.getElementById("xtcl").onclick=()=>{(V==="home"||V==="xatm")?close():back()};
  document.addEventListener("visibilitychange",()=>{if(!document.hidden&&sheetOn()&&V==="xatm"&&CUR&&!DLG)load(CUR,true)});
}
window.KH={open(){wire();open()},back(){if(V==='home'||V==='xatm')close();else back()},derive,split,chunk,rng,runs,txt,_t:{cnt,f}};
})();
