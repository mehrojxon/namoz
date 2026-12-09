/* Muallimi soniy: sahifalar + audio (faqat ochilganda yuklanadi) */
(function(){
const $=id=>document.getElementById(id);
const L=[["Muqova",1,1],["Muqaddima",2,2],["Harflar",3,16],["Mad",17,21],["Tashdid",21,22],["Tanvin",23,25],["Alif hamza va alif lom",25,30],["Vasl, vaqf, idg‘om va boshqalar",30,33],["Kalimalar",34,35],["Suralar",36,47],["Sano, tashahhud, duolar",48,50]];
const AU=[[1,"Muqova",1,1],[2,"Muqaddima",2,2],[3,"Alifbo",3,3],[4,"Harakat",3,3],[5,"Ro",3,3],[6,"Za",4,4],[7,"Ma",4,4],[8,"Ta",4,5],[9,"Na",5,5],[10,"Ya",5,5],[11,"Ba",6,6],[12,"Ka",6,6],[13,"La",7,7],[14,"Va",7,7],[15,"Ha",8,8],[16,"Fa",8,8],[17,"Qo",9,9],[18,"Sha",9,9],[19,"Sa",10,10],[20,"Sa (2)",10,10],[21,"So",11,11],[22,"To",11,11],[23,"Ja",12,12],[24,"Xo",12,12],[25,"Ha (2)",13,13],[26,"G‘o",13,13],[27,"Ayn",14,14],[28,"Da",14,14],[29,"Zo",15,15],[30,"Za (2)",15,15],[31,"Zo (2)",16,16],[32,"Mad 1",17,17],[33,"Mad 2",18,18],[34,"Tashdid",21,22],[35,"Tanvin",23,23],[36,"Tanvinli tashdid",24,25]];
const NOIMG={1:1,2:1};
const MQ=["Qo'lingizdagi ushbu kitobcha va uning muallifiga chin ma'noda baxtli taqdir nasib etgan. 1868-yilning 26-sentyabrida Qozon uyezdining Toshsuv qishlog'ida tug'ilib, Qozondagi \"Qosimiya\" madrasasida ta'lim olgan Ahmad Hodiy Maqsudiy rahmatullohi alayhi hali ancha yoshligida ushbu qo'llanmani tuzar ekan, u asrlar osha avloddan-avlodga Alloh taoloning Kalomi asosida arab alifbosida xat-savod o'rgatish bilan birga dastlabki qur'oniy saboq berishda davom etishini Parvardigori olamdan so'ragani aniq. Hozirgi paytda bu sohada ko'plab biri-biridan qiziqarli, salmoqli darslik va qo'llanmalar yaratilganiga qaramasdan, muallifning boshqa asarlari, jumladan, \"Ibodati islomiya\" singari bu mo'jaz kitobcha ham sodda, o'zlashtirishga oson va dilga yaqinligi bilan hanuzgacha ko'plab musulmon diyorlarida ilm toliblarini o'ziga tortib kelayotgani, albatta, bu duoning ijobatidir.", "O'zbekiston Respublikasi Fanlar akademiyasi Sharqshunoslik instituti ko'lyozmalar xazinasida saqlanayotgan hujjatlarga va boshqa manbalarga asosan, kitobchaning Markaziy Osiyo hududida tarqalish tarixi quyidagicha kechganini taxmin qilish mumkin.", "1902-yilda Toshkentda rus-tuzem maktablari o'zbek sinflari uchun Saidrasul Saidazizov (1866-1933) \"Ustodi avval\" (\"Birinchi ustoz\") qo'llanmasi nashrdan chiqadi. Bu Urta Osiyoda tovush usuli (usuli savtiya)da tuzilgan birinchi darslik bo'lib, oktyabr inqilobiga qadar rus-tuzem maktablaridagina emas, yangi usuldagi maktablarda ham o'zbek tilidan asosiy savod chiqarish kitobi sifatida qo'llangan. O'sha davrda Rossiyada Ahmad Hodiy Maqsudiyning ruscha-tatarcha \"Muallimi avval\" qo'llanmasi keng shuhrat qozongan edi. Kitobchaning bizning yurtimizda nashr etilgan keyingi barcha nashrlariga asos bo'lib xizmat qilgan nusxasi sarvarg'ida buni tasdiqlovchi rasmiy ma'lumotlar keltiriladi. Ushbu alifbo 1913-yil 9-aprelda muayyan raqamli hujjat bilan tatar va rus-tatar maktablarida sinfda foydalanishga kiritilgani qayd etilgach, yana bunday ta'kidlanadi: \"Un to'rtinchi nashri. Birinchi nashriga 1892-yil 28-yanvarda Petrograd senzurasi ruxsat bergan. \"Umid\" shirkati matbaasi. Qozon, 1917 y.\". Bundan kelib chiqadiki, birinchi nashriga ruxsat berilgach, kitobcha yigirma yildan ko'proq muddat mobaynida norasmiy ravishda xalq ta'limi sohasida obru qozonib ulgurgach, davlat unga maktablar uchun rasmiy qo'llanma maqomini berishga majbur bo'lgan. Shu davrdan e'tiboran kitobcha Rossiya imperiyasi, keyinchalik sobiq Sovet Ittifoqi hududidagi musulmon o'lkalarda avval lotin, so'ngra kirill alifbosi muomalaga kiritilganiga qadar shu vazifani bajarib keldi. Kitobcha 1917-yilga qadar o'n to'rt marta, keyingi davrlarda yana necha o'nlab bora nashr etilganining o'zi buning yorqin isbotidir. Jumladan, 1913-yili Toshkentda ham faqat noshir Ali Asg'ar (Kalinin) ismi ko'rsatilgan \"Muallimi soniy\" kitobchasi paydo bo'ladiki, u mazmunan aynan Maqsudiyning biz fikr yuritayotgan qo'llanmasiga muvofiq kelardi. Albatta, qo'llanmaning keyingi nashrlari muallif ismi sharifi bilan qayta-qayta chiqib turdi. O'shandan buyon u faqat bizdagina emas, balki boshqa ko'plab mamlakatlarda avlodlarga tengsiz beminnat muallimlik qilib keladi.", "Shularni hisobga olgan holda, mazkur qo'llanmani holicha, ya'ni nussa ko'chirilaverishidan xiralashib qolgan xatini tiniqlashtirgan va boshqa juz'iy texnik xatolarni tuzatgan holda, o'quvchilarga taqdim etishga qaror qilindi.", "Albatta, bugungi kunda Madina bosma mushaflar keng ommalashgani bois dastalab ushbu kitobchani ham ularga monand o'zgartirish rejasi ham yo'q emasdi. Birok, bir jihati, uzoq davr davomida xalqlarga qadrdon bo'lib, yaxshi xizmat kilib kelayotgan kitobchani asl xolicha saqlab kolish uni yaratgan va shu asosda ilm maydoniga qadam qo'ygan ajdodlarimiz xotirasiga hurmat va minnatdorlik belgisi bo'lib tuyuldi. Shunga ko'ra, qo'llanmaning asl ruhiyatini saqlab qolish maqsadidan kelib chiqib, kitobga deyarli o'zgarish kiritilmadi. Faqatgina suralarning xati diyorimizda Madina bosma mushaflar ommalashgani bois harflar ko'zga moslashishi oson bo'lishi uchun Madina bosma xatida, harakatlari esa Qozon bosma holatida qoldi.", "Shuningdek, asosiy maqsad o'quvchi arab xatini shunchaki o'qishnigina emas, balki boshdanok har bir harfni maxraji (joy-joyidan) chiqarishni yaxshi o'rganish orqali Qur'on suralari qiroatiga go'zal talaffuz bilan kirishuvini ko'zlab, kitobga ovoz tushirilgan disk ham ilova qilinmoqda. Talaba darsni o'zlashtirish jarayonida diskdagi ovozga diqqat qilgan holda, harflarning talaffuz sifati hamda fatha, kasra, zammadan iborat harakatlarning ado etilishiga e'tibor qaratmog'i lozim. Chunki Qur'on qiroatida aksar xatolar (zod) o'rniga (30) tovushi, (sod) o'rniga (sin) yoki (se) tovushiga o'xshatib, maxrajidan boshqa joydan chiqarilishi; jarangli (be) jarangsiz (pe) tovushiga o'xshatib talaffuz etilishi; sukunli \"mim\", \"nun\" va \"lom\" harflarining qalqala bo'lib tebranib qolishi kabi sifatlar va harakatlarda lablarning keragicha harakatlanmay, ixtilos (harakatning 2/3 qismi yo'qolib, 1/3 qismi talaffuzda namoyon) bo'lishi kabi holatlar yuz berishida kuzatiladi. Shu jihatlarga e'tibor qaratilsa, ushbu ilovali qo'llanma Qur'oni karimni to'g'ri o'qishni o'rganishda yana bir muhim vosita bo'lib xizmat qiladi, degan umiddamiz.", "Garchi Qur'oni karim kalimalaridan boshqa so'zlarni talaffuz qilishda tajvid qoidalariga rioya qilish vojib bo'lmasa-da, maqsad Qur'oni karimni to'g'ri o'qishga odatlantirish bo'lgani uchun imon kalimalari ham tajvid asosida o'qib ko'rsatildi."];
const P1=1,PN=50;
let S={v:"hub",p:1,sec:0,z:0,t:0,th:0};
try{S.th=Math.min(2,Math.max(0,+localStorage.getItem("msth")||0))}catch(e){}
const TH=["Oq","Qog‘oz","Tun"];
const au=new Audio();au.preload="none";
const trk=p=>AU.filter(a=>a[2]<=p&&p<=a[3]);
const fmt=s=>{s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
const ic={pl:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',pa:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5.5h3.6v13H7zM13.4 5.5H17v13h-3.6z"/></svg>',l:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',r:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'};
function stop(){try{au.pause()}catch(e){}S.t=0}
function title(p){return p===1?"Muqova":p===2?"Muqaddima":p+"-sahifa"}
function secOf(p){const c=L[S.sec];if(c&&c[1]<=p&&p<=c[2])return S.sec;const i=L.findIndex(s=>s[1]<=p&&p<=s[2]);return i<0?0:i}
function hub(){
  return'<div class="ms-in">Arab alifbosi va Qur’on o‘qishning dastlabki saboqlari: sahifalar va ovozli darslar.</div><div class="ms-l">'+L.map((s,i)=>{
    const n=AU.filter(a=>a[2]>=s[1]&&a[3]<=s[2]).length,pg=s[1]===s[2]?s[1]+"-sahifa":s[1]+"–"+s[2]+"-sahifalar";
    return'<button type="button" class="ms-r" data-sec="'+i+'"><span><b>'+s[0]+'</b><small>'+pg+(n?" · "+n+" ta audio":"")+'</small></span>'+ic.r+'</button>'}).join("")+'</div>';
}
function body(p){
  if(p===1)return'<div class="ms-cv"><div class="ms-ct">Muallimi soniy</div></div>';
  if(p===2)return'<div class="ms-tx">'+MQ.map(x=>"<p>"+x.replace(/&/g,"&amp;").replace(/</g,"&lt;")+"</p>").join("")+"</div>";
  if(NOIMG[p])return'<div class="ms-em">Bu sahifaning rasmi mavjud emas.</div>';
  return'<div class="ms-im t'+S.th+(S.z?" z":"")+'" id="msim"><img src="ms-p'+String(p).padStart(2,"0")+'.jpg?v='+APPV+'" alt="'+title(p)+'" decoding="async"></div><div class="ms-zh">'+(S.z?"Kichraytirish uchun rasmga bosing":"Kattalashtirish uchun rasmga bosing")+'</div><div class="ms-th" role="tablist" aria-label="Sahifa rangi">'+TH.map((n,i)=>'<button type="button" role="tab" data-th="'+i+'" class="'+(i===S.th?"on":"")+'" aria-selected="'+(i===S.th)+'">'+n+'</button>').join("")+'</div>';
}
function reader(){
  const p=S.p,t=trk(p),cur=t.find(a=>a[0]===S.t);
  return'<div class="ms-hd"><button type="button" class="ms-nb" data-d="-1" aria-label="Oldingi sahifa"'+(p<=P1?" disabled":"")+'>'+ic.l+'</button><div class="ms-ht"><b>'+title(p)+'</b><small>'+L[secOf(p)][0]+'</small></div><button type="button" class="ms-nb" data-d="1" aria-label="Keyingi sahifa"'+(p>=PN?" disabled":"")+'>'+ic.r+'</button></div>'+body(p)+
  (t.length?'<div class="ms-pl" id="mspl"><div class="ms-ch" role="tablist" aria-label="Audio darslar">'+t.map(a=>'<button type="button" role="tab" data-a="'+a[0]+'" class="'+(a[0]===S.t?"on":"")+'" aria-selected="'+(a[0]===S.t)+'">'+a[1]+'</button>').join("")+'</div><div class="ms-ct2"><button type="button" class="ms-pb" id="mspb" aria-label="'+(au.paused?"Ijro":"To‘xtatish")+'">'+(cur&&!au.paused?ic.pa:ic.pl)+'</button><input type="range" id="msrg" min="0" max="1000" value="0" aria-label="Audio o‘rni"><span id="mstm" class="ms-tm">0:00</span></div></div>':"");
}
function draw(){
  const r=$("msr");if(!r)return;
  r.innerHTML=S.v==="hub"?hub():reader();
  if(S.v!=="hub")sync();
}
function sync(){
  const rg=$("msrg"),tm=$("mstm"),pb=$("mspb");if(!pb)return;
  const d=au.duration;
  if(rg&&S.t){rg.value=d>0?Math.round(au.currentTime/d*1000):0}
  if(tm)tm.textContent=S.t?fmt(au.currentTime)+" / "+fmt(d):"";
  pb.innerHTML=S.t&&!au.paused?ic.pa:ic.pl;
  pb.setAttribute("aria-label",S.t&&!au.paused?"To‘xtatish":"Ijro");
}
function play(n){
  const a=AU.find(x=>x[0]===n);if(!a)return;
  if(S.t!==n){S.t=n;au.src="ms-a"+String(n).padStart(2,"0")+".mp3?v="+APPV}
  const pr=au.play();if(pr&&pr.catch)pr.catch(()=>{try{toast("Audio ochilmadi. Internetni tekshiring")}catch(e){}});
  draw();
}
function go(p,push,sec){
  stop();S.p=p;S.sec=sec==null?secOf(p):sec;S.z=0;S.v="page";
  if(push)history.pushState({r:"tm",ms:1},"");
  draw();scrollTo(0,0);
}
au.addEventListener("timeupdate",()=>{if(S.v==="page")sync()});
au.addEventListener("pause",()=>{if(S.v==="page")sync()});
au.addEventListener("play",()=>{if(S.v==="page")sync()});
au.addEventListener("error",()=>{if(S.t){S.t=0;try{toast("Audio ochilmadi. Internetni tekshiring")}catch(e){}draw()}});
au.addEventListener("ended",()=>{
  const t=trk(S.p),i=t.findIndex(a=>a[0]===S.t);
  if(i>=0&&i<t.length-1){play(t[i+1][0])}else{S.t=0;draw()}
});
document.addEventListener("click",e=>{
  if(typeof CUR==="undefined"||CUR!=="tm")return;
  const t=e.target;
  let b=t.closest("[data-sec]");
  if(b){go(L[+b.dataset.sec][1],true,+b.dataset.sec);return}
  b=t.closest("[data-th]");
  if(b){S.th=+b.dataset.th;try{localStorage.setItem("msth",S.th)}catch(e){}draw();return}
  b=t.closest(".ms-nb");
  if(b&&!b.disabled){go(S.p+(+b.dataset.d),false);scrollTo(0,0);return}
  b=t.closest(".ms-ch button");
  if(b){const n=+b.dataset.a;if(S.t===n){au.paused?au.play():au.pause();draw()}else play(n);return}
  if(t.closest("#mspb")){
    if(!S.t){const k=trk(S.p);if(k.length)play(k[0][0]);return}
    au.paused?au.play():au.pause();draw();return}
  if(t.closest("#msim")){S.z=S.z?0:1;draw();if(S.z){const m=$("msim");if(m)m.scrollLeft=m.scrollWidth}return}
});
document.addEventListener("input",e=>{
  if(e.target&&e.target.id==="msrg"&&S.t&&au.duration>0)au.currentTime=au.duration*(+e.target.value/1000);
});
addEventListener("popstate",()=>{
  if(typeof CUR==="undefined"||CUR!=="tm")return;
  if(S.v==="page"&&!(history.state&&history.state.ms)){stop();S.v="hub";draw();scrollTo(0,0)}
});
window.MS={enter(){stop();S.v="hub";draw()},stop(){stop();if(S.v==="page"){S.v="hub"}}};
})();
