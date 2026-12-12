(()=>{
const {fa}=EXAM;let Q=[],QS=null,fq=false;const $=id=>document.getElementById(id);
const CL={humanities:{n:'یازدهم انسانی',f:'انسانی'},math:{n:'یازدهم ریاضی',f:'ریاضی'}};
const cls=location.pathname.replace(/\//g,'');
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
const K=k=>k+'_'+cls,tok=()=>ls(K('tok'))||'';
const fmt=r=>{const s=Math.max(0,Math.ceil(r));return fa(String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'))};
async function api(p,b){const o=b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b),cache:'no-store'}:{cache:'no-store'};const r=await fetch(p,o);const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.error||'خطا'),{status:r.status});return j}
function show(id){['wait','pick','reg','exam'].forEach(x=>$(x).classList.toggle('hid',x!==id))}
let S={},off=0,FINAL=false,MSG='',built=false,dirty=false,busy=false,leaves=0,left=0,SERVER=null;
const now=()=>Date.now()+off;
function build(){
 const box=$('qs');box.textContent='';
 Q.forEach((q,i)=>{
  const c=document.createElement('div');c.className='card';
  const h=document.createElement('div');h.className='q';
  h.innerHTML='<span class="n"></span><span style="flex:1"></span><span class="m"></span>';
  h.children[0].textContent=fa(i+1);h.children[1].textContent=q.t;h.children[2].textContent=fa(q.m)+' نمره';
  c.appendChild(h);
  if(q.k==='tf')q.p.forEach((s,j)=>{const d=document.createElement('div');d.append(s+' ');['صحیح','غلط'].forEach(v=>{const l=document.createElement('label');l.className='o';const r=document.createElement('input');r.type='radio';r.name=`q${i}_${j}`;r.value=v;l.append(r,' '+v);d.appendChild(l)});c.appendChild(d)});
  else if(q.k==='fill')q.p.forEach((s,j)=>{const d=document.createElement('div');const[a,b]=s.split('___');const inp=document.createElement('input');inp.type='text';inp.className='b';inp.name=`q${i}_${j}`;d.append(a,inp,b);c.appendChild(d)});
  else if(q.k==='mc')q.p.forEach((o,j)=>{const d=document.createElement('div');d.append(o[0]);d.appendChild(document.createElement('br'));o.slice(1).forEach((v,x)=>{const l=document.createElement('label');l.className='o';const r=document.createElement('input');r.type='radio';r.name=`q${i}_${j}`;r.value=v;l.append(r,` ${fa(x+1)}) ${v}`);d.appendChild(l)});c.appendChild(d)});
  else{const t=document.createElement('textarea');t.name='q'+i;t.placeholder='پاسخ خود را اینجا بنویسید…';c.appendChild(t)}
  box.appendChild(c)});
 const sv=ls(K('ans'));if(sv)try{const o=JSON.parse(sv);document.querySelectorAll('#qs [name]').forEach(e=>{const v=o[e.name];if(v==null)return;if(e.type==='radio')e.checked=e.value===v;else e.value=v})}catch(e){}
 box.addEventListener('input',()=>ls(K('ans'),JSON.stringify(collect())));
}
function collect(){const o={};document.querySelectorAll('#qs [name]').forEach(e=>{if(e.type==='radio'){if(e.checked)o[e.name]=e.value}else o[e.name]=e.value});return o}
function lock(){document.querySelectorAll('#qs [name]').forEach(e=>e.disabled=true)}
function guard(on){window.onbeforeunload=on?(e=>{e.preventDefault();e.returnValue='';return ''}):null}
function apply(){let o=SERVER;if(!o||!Object.keys(o).length)try{o=JSON.parse(ls(K('ans'))||'{}')}catch(e){o={}}
 document.querySelectorAll('#qs [name]').forEach(e=>{const v=o[e.name];if(v==null)return;if(e.type==='radio')e.checked=e.value===v;else e.value=v});
 $('qs').addEventListener('input',()=>{dirty=true})}
async function submit(auto){
 if(busy||FINAL)return;busy=true;lock();$('sub').disabled=true;$('submsg').textContent='در حال ثبت…';
 try{await api('/api/submit',{token:tok(),answers:collect(),auto:!!auto});FINAL=true;MSG=auto?'زمان آزمون به پایان رسید. پاسخ‌های شما ثبت شد.':'پاسخ‌های شما با موفقیت ثبت شد. موفق باشید.'}
 catch(e){if(e.status===403){FINAL=true;MSG='زمان آزمون به پایان رسید. آخرین پاسخ‌های ذخیره‌شده شما ثبت شد.'}
  else{$('submsg').textContent='ثبت انجام نشد؛ اتصال اینترنت را بررسی کنید. دوباره تلاش می‌شود…';setTimeout(()=>{busy=false;if(!auto){$('sub').disabled=false;document.querySelectorAll('#qs [name]').forEach(x=>x.disabled=false)}},4000);return}}
 busy=false;render()}
function render(){
 if(!tok()){if(S.end&&now()>=S.end){show('wait');$('wmsg').textContent='آزمون پایان یافته و سایت بسته شده است.';$('wclk').textContent=''}return}
 if(FINAL){guard(false);show('wait');$('wmsg').textContent=MSG||'پاسخ‌های شما قبلاً ثبت شده است و امکان ورود مجدد وجود ندارد.';$('wclk').textContent='';return}
 if(!S.startAt){show('wait');$('wmsg').textContent='حضور شما ثبت شد. منتظر اعلام شروع آزمون توسط دبیر باشید…';$('wclk').textContent='';return}
 const t=now();
 if(t<S.startAt){show('wait');$('wmsg').textContent='آزمون تا لحظاتی دیگر شروع می‌شود';$('wclk').textContent=fmt((S.startAt-t)/1000);return}
 if(t>=S.end&&!built){show('wait');$('wmsg').textContent='زمان آزمون به پایان رسید.';$('wclk').textContent='';return}
 show('exam');guard(true);
 if(!built){if(!QS){loadQ();return}built=true;build();apply();try{history.pushState(null,'',location.href)}catch(e){}}
 const r=(S.end-t)/1000;$('clock').textContent=fmt(r);$('clock').classList.toggle('low',r<300);
 if(r<=0)submit(true)}
async function loadQ(){if(fq)return;fq=true;try{QS=(await api(`/api/questions?cls=${cls}&token=${tok()}`)).questions;Q=QS}catch(e){fq=false}}
async function poll(){try{const t0=Date.now();const j=await api(`/api/state?cls=${cls}&token=${tok()}`);off=j.now-(t0+Date.now())/2;S=j;
  if(tok()&&!j.me){ls(K('tok'),'');route();return}
  if(j.me&&j.me.final)FINAL=true;if(j.me&&!built)SERVER=j.me.answers}catch(e){}
 render()}
function route(){
 if(!CL[cls]){show('pick');return}
 document.querySelectorAll('.cn').forEach(e=>e.textContent=CL[cls].n);document.querySelectorAll('.fd').forEach(e=>e.textContent=CL[cls].f);
 if(tok()){$('who').textContent=ls(K('name'));poll()}else{show('reg');poll()}}
$('go').onclick=async()=>{const n=$('nm').value.trim();if(n.length<3){$('regmsg').textContent='لطفاً نام و نام خانوادگی کامل را وارد کنید.';return}
 $('go').disabled=true;try{document.documentElement.requestFullscreen().catch(()=>{})}catch(e){}
 try{const j=await api('/api/register',{cls,name:n});ls(K('tok'),j.token);ls(K('name'),j.name);route()}
 catch(e){$('regmsg').textContent=e.message||'ثبت حضور انجام نشد؛ دوباره تلاش کنید.';$('go').disabled=false}};
$('sub').onclick=()=>submit(false);
setInterval(()=>{if(!FINAL)poll()},2000);
setInterval(()=>{if(built&&!FINAL&&dirty){dirty=false;api('/api/answers',{token:tok(),answers:collect()}).catch(()=>{dirty=true})}},3000);
setInterval(()=>{if(built&&!FINAL)render()},400);
window.addEventListener('popstate',()=>{if(built&&!FINAL){try{history.pushState(null,'',location.href)}catch(e){}}});
document.addEventListener('visibilitychange',()=>{if(!built||FINAL)return;if(document.hidden)left=Date.now();else if(left){leaves++;left=0;const w=$('warn');w.classList.remove('hid');w.textContent='⚠ خروج شما از صفحه آزمون ثبت شد و به دبیر گزارش می‌شود ('+fa(leaves)+' بار). تا زمان ثبت نهایی، صفحه را ترک نکنید.';api('/api/leave',{token:tok()}).catch(()=>{})}});
route();
})();
