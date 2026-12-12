(()=>{
const {fa,norm,fields}=EXAM;let Q=[],F=[],qb=false,qsig='';const $=id=>document.getElementById(id);
const CL={humanities:{n:'یازدهم انسانی',c:18},math:{n:'یازدهم ریاضی',c:17}};
let TOK=sessionStorage.getItem('tt')||'',tc='math',O=null,opn=new Set(),kb={},off=0;
const el=(t,x)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;return e};
const fmt=r=>{const s=Math.max(0,Math.ceil(r));return fa(String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'))};
async function api(p,b){const o={cache:'no-store',headers:{'x-auth':TOK}};if(b){o.method='POST';o.headers['Content-Type']='application/json';o.body=JSON.stringify(b)}
 const r=await fetch(p,o);const j=await r.json().catch(()=>({}));if(r.status===401&&TOK){TOK='';sessionStorage.removeItem('tt');location.reload()}if(!r.ok)throw new Error(j.error||'خطا');return j}
function arm(b,fn){let a=0;const o=b.textContent;b.onclick=()=>{if(!a){a=1;b.textContent='مطمئنید؟ دوباره بزنید';setTimeout(()=>{a=0;b.textContent=o},4000);return}a=0;b.textContent=o;fn()}}
function dl(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+text],{type}));a.download=name;a.click()}
const mxOf=(f,k)=>(k&&+k.mx>0)?+k.mx:f.mx;
$('lgb').onclick=async()=>{try{const j=await fetch('/api/t/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:$('pw').value})}).then(async r=>{const x=await r.json();if(!r.ok)throw new Error(x.error);return x});TOK=j.token;sessionStorage.setItem('tt',TOK);start()}catch(e){$('lgm').textContent=e.message}};
$('pw').addEventListener('keydown',e=>{if(e.key==='Enter')$('lgb').click()});
function start(){$('lg').classList.add('hid');$('tp').classList.remove('hid');
 const tb=$('tabs');Object.keys(CL).forEach(k=>{const b=el('button',CL[k].n);b.dataset.k=k;b.style.margin='0 4px';b.style.opacity=k===tc?1:.55;b.onclick=()=>{tc=k;kb={};O=null;tb.querySelectorAll('button').forEach(x=>x.style.opacity=x===b?1:.55);poll()};tb.appendChild(b)});
 $('bs').onclick=()=>api('/api/t/start',{cls:tc,delay:15}).then(poll);
 arm($('be'),()=>api('/api/t/end',{cls:tc}).then(poll));
 $('rsv').onclick=async()=>{await api('/api/t/roster',{cls:tc,names:$('ros').value.split('\n')});$('rsv').textContent='ذخیره شد ✓';poll()};
 $('ksv').onclick=async()=>{const k={};document.querySelectorAll('#kf [data-f]').forEach(r=>{k[r.dataset.f]={a:r.querySelector('.ka').value.trim(),mx:+r.querySelector('.km').value||0}});await api('/api/t/key',{cls:tc,key:k});$('ksv').textContent='پاسخ‌نامه ذخیره شد ✓'};
 $('cp').onclick=async()=>{try{await navigator.clipboard.writeText($('rep').value)}catch(e){$('rep').select();try{document.execCommand('copy')}catch(x){}}$('cp').textContent='کپی شد ✓'};
 $('qadd').onclick=()=>{QE.push({t:'',m:1,k:'text',p:[]});drawQE()};
 $('qsv').onclick=async()=>{try{await api('/api/t/questions',{questions:QE});$('qm').textContent='سؤال‌ها ذخیره شد ✓';qb=false;poll()}catch(e){$('qm').textContent='خطا: '+e.message}};
 $('gr').onclick=()=>api('/api/t/grade',{cls:tc}).then(poll).catch(e=>$('gm').textContent=e.message);
 $('csv').onclick=()=>{const rows=[['ردیف','نام','حضور','صحیح','غلط','بدون پاسخ','نمره','حداکثر','خروج از صفحه']];sorted().forEach((s,i)=>{const c=cnt(s);rows.push([i+1,s.name,'حاضر',c.ok,c.wr,c.bl,s.grade?+s.grade.total.toFixed(2):'',s.grade?+s.grade.max.toFixed(2):'',s.leaves])});
  dl('scores-'+tc+'.csv',rows.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\r\n'),'text/csv')};
 $('bk').onclick=async()=>dl('backup.json',JSON.stringify(await api('/api/t/backup?cls=math'),null,1),'application/json');
 arm($('rs'),()=>api('/api/t/reset',{cls:tc,confirm:true}).then(poll));
 poll();setInterval(poll,3000)}
let QE=[];
const ser=q=>q.k==='mc'?(q.p||[]).map(a=>a.join('\n')).join('\n\n'):(q.p||[]).join('\n');
const par=(k,v)=>k==='mc'?v.split(/\n\s*\n/).map(b=>b.split('\n').map(x=>x.trim()).filter(Boolean)).filter(a=>a.length):v.split('\n').map(x=>x.trim()).filter(Boolean);
function drawQE(){const box=$('qe');box.textContent='';
 QE.forEach((q,i)=>{const c=el('div');c.style.cssText='border:1px solid var(--bd);border-radius:12px;padding:10px;margin:10px 0';
  const h=el('div',fa(i+1)+') ');h.style.fontWeight='800';
  const mk=(t,fn)=>{const b=el('button',t);b.style.cssText='padding:2px 10px;min-height:0;margin:0 4px';b.onclick=fn;h.appendChild(b)};
  mk('↑',()=>{if(i>0){[QE[i-1],QE[i]]=[QE[i],QE[i-1]];drawQE()}});mk('↓',()=>{if(i<QE.length-1){[QE[i+1],QE[i]]=[QE[i],QE[i+1]];drawQE()}});mk('حذف',()=>{QE.splice(i,1);drawQE()});c.appendChild(h);
  const t=el('textarea');t.value=q.t;t.style.minHeight='60px';t.oninput=()=>q.t=t.value;c.appendChild(t);
  const sel=el('select');[['tf','صحیح/غلط'],['fill','جای خالی'],['mc','چندگزینه‌ای'],['text','تشریحی']].forEach(([v,l])=>{const o=el('option',l);o.value=v;sel.appendChild(o)});sel.value=q.k;sel.style.cssText='font:inherit;margin:6px 0';sel.onchange=()=>{q.k=sel.value;q.p=[];drawQE()};
  const m=el('input');m.type='number';m.step='0.05';m.min='0';m.value=q.m;m.style.cssText='width:80px;margin:0 8px';m.oninput=()=>q.m=+m.value;c.append(sel,el('span',' بارم: '),m);
  if(q.k!=='text'){const hint={tf:'هر عبارت در یک خط',fill:'هر بخش در یک خط؛ جای خالی را با ___ (سه زیرخط) مشخص کنید',mc:'هر بخش: خط اول متن سؤال، خط‌های بعد گزینه‌ها. بخش‌ها را با یک خط خالی جدا کنید'}[q.k];
   c.appendChild(el('div',hint)).className='mu';const p=el('textarea');p.value=ser(q);p.oninput=()=>q.p=par(q.k,p.value);c.appendChild(p)}
  box.appendChild(c)})}
const sorted=()=>(O?O.students:[]).slice().sort((a,b)=>a.name.localeCompare(b.name,'fa'));
function cnt(s){let ok=0,wr=0,bl=0,fl=false;if(s.grade)Object.values(s.grade.items).forEach(x=>{if(x.blank)bl++;else if(x.s>=x.mx/2)ok++;else wr++;if(x.flag)fl=true});return{ok,wr,bl,fl}}
async function poll(){try{const t0=Date.now();O=await api('/api/t/overview?cls='+tc);off=O.now-(t0+Date.now())/2;Q=O.questions;F=fields(Q);const sg=JSON.stringify(Q);if(sg!==qsig){qsig=sg;kb={};qb=false}if(!qb){qb=true;QE=JSON.parse(sg);drawQE()}paint()}catch(e){}}
function buildKF(){const k=O.key||{};const box=$('kf');box.textContent='';
 const hint={tf:'صحیح یا غلط',mc:'متن گزینه درست',fill:'پاسخ‌های قابل‌قبول (با | جدا کنید)',text:'پاسخ نمونه / معیار نمره‌دهی'};
 F.forEach(f=>{const r=el('div');r.dataset.f=f.id;r.style.margin='8px 0';r.append(el('div',f.lb+' — '+hint[f.k]));
  const a=el('input');a.type='text';a.className='ka';a.value=(k[f.id]||{}).a||'';const m=el('input');m.type='number';m.step='0.05';m.className='km';m.style.cssText='width:80px;margin-top:4px';m.value=mxOf(f,k[f.id]);
  r.append(a,el('span',' بارم: '),m);box.appendChild(r)});$('ros').value=(O.roster||[]).join('\n')}
function paint(){if(!O)return;if(!kb[tc]){kb[tc]=1;buildKF()}
 document.querySelectorAll('.tn').forEach(e=>e.textContent=CL[tc].n);
 const w=O.exam,t=Date.now()+off;let s='آزمون هنوز شروع نشده است.',r='';
 if(w.startAt){if(t<w.startAt){s='شروع تا لحظاتی دیگر';r=fmt((w.startAt-t)/1000)}else if(t<w.end){s='آزمون در حال برگزاری است';r=fmt((w.end-t)/1000)}else s='آزمون پایان یافته است.'}
 $('tst').textContent=s;$('trm').textContent=r;
 const P=sorted(),ros=O.roster||[],pn=new Set(P.map(x=>norm(x.name))),ab=ros.filter(n=>!pn.has(norm(n))),nAb=ros.length?ab.length:Math.max(0,CL[tc].c-P.length);
 $('cnt').textContent=`واردشده: ${fa(P.length)} نفر از ${fa(CL[tc].c)} نفر — غایب: ${fa(nAb)} نفر`+(ros.length?'':' (برای نام غایبان، فهرست کلاس را ثبت کنید)');
 const L=['گزارش حضور و غیاب آزمون انسان و محیط زیست (درس ۱ تا ۴) — '+CL[tc].n,'',`حاضر: ${fa(P.length)} نفر از ${fa(CL[tc].c)} — غایب: ${fa(nAb)} نفر`,'حاضران: '+(P.map(x=>x.name).join('، ')||'—')];
 if(ros.length)L.push('غایبان: '+(ab.join('، ')||'—'));
 const G=P.filter(x=>x.grade);if(G.length){L.push('','نمرات:');G.forEach(x=>L.push(`${x.name}: ${fa(+x.grade.total.toFixed(2))} از ${fa(+x.grade.max.toFixed(2))}`))}
 $('rep').value=L.join('\n');
 const j=O.job;$('gm').textContent=j&&j.running?`در حال تصحیح ${fa(j.done)} از ${fa(j.total)}…`:'';
 const pl=$('pl');pl.textContent='';P.forEach(x=>pl.appendChild(el('div',`${x.name} — ${x.final?'پاسخ‌ها ثبت شد':w.startAt?'در حال پاسخ‌گویی ('+fa(x.answered)+' از '+fa(F.length)+')':'حاضر'}`+(x.leaves?` — خروج از صفحه: ${fa(x.leaves)} بار ⚠`:''))));
 if(document.activeElement&&document.activeElement.tagName==='INPUT'&&$('rt').contains(document.activeElement))return;
 const tb=$('rt');tb.textContent='';const hr=el('tr');['ردیف','نام و نام خانوادگی','وضعیت حضور','صحیح','غلط','بدون پاسخ','نمره نهایی','پاسخ‌ها'].forEach(h=>hr.appendChild(el('th',h)));tb.appendChild(hr);
 let ix=0;P.forEach(x=>{ix++;const g=x.grade,c=cnt(x),tr=el('tr');
  tr.append(el('td',fa(ix)),el('td',x.name),el('td','حاضر'),el('td',g?fa(c.ok):'—'),el('td',g?fa(c.wr):'—'),el('td',g?fa(c.bl):'—'),el('td',g?fa(+g.total.toFixed(2))+' از '+fa(+g.max.toFixed(2))+(c.fl?' ⚠':''):'تصحیح نشده'));
  const td=el('td'),b=el('button',opn.has(x.id)?'بستن':'مشاهده');b.style.cssText='padding:4px 10px;min-height:0';b.onclick=()=>{opn.has(x.id)?opn.delete(x.id):opn.add(x.id);paint()};td.appendChild(b);tr.appendChild(td);tb.appendChild(tr);
  if(opn.has(x.id)){const d=el('tr'),cc=el('td');cc.colSpan=8;
   F.forEach(f=>{const it=g&&g.items[f.id],row=el('div');row.style.cssText='border-top:1px solid var(--bd);padding:6px 0';row.append(el('div',f.lb+': '+Q[f.qi].t),el('div','پاسخ: '+((x.answers||{})[f.id]||'—')),el('div','پاسخ‌نامه: '+(((O.key||{})[f.id]||{}).a||'—')));
    if(it){const n=el('input');n.type='number';n.step='0.05';n.value=+it.s.toFixed(2);n.style.width='80px';n.onchange=()=>api('/api/t/score',{sid:x.id,field:f.id,s:+n.value}).then(poll);row.append(el('span','نمره (از '+fa(+it.mx.toFixed(2))+'): '),n);if(it.flag)row.append(el('div','⚠ نیاز به بررسی: '+(it.note||'')))}
    cc.appendChild(row)});d.appendChild(cc);tb.appendChild(d)}});
 ab.forEach(n=>{ix++;const tr=el('tr');tr.append(el('td',fa(ix)),el('td',n),el('td','غایب'),el('td','—'),el('td','—'),el('td','—'),el('td','—'),el('td',''));tb.appendChild(tr)})}
if(TOK)start();
})();
