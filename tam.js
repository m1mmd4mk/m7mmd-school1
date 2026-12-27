let staffText='',circs=[],picked=new Set();
const staff=()=>staffText.split('\n').map(l=>l.split(/[,،]/).map(x=>x.trim())).filter(x=>x[0]).map(([name,group])=>({name,group:group||''}));
window.staffNames=()=>staff().map(s=>s.name);
$('#tam').innerHTML=`<details><summary>أسماء الموظفين (تُدخل مرة واحدة)</summary><p>كل اسم في سطر. وللمجموعات أضف فاصلة ثم المجموعة، مثل: فلان الفلاني، معلم</p><textarea id="t_staff" rows="8"></textarea><button id="t_save">حفظ الأسماء</button></details>
<label>عنوان التعميم<input id="t_title" value="تعميم داخلي"></label><label>نص التعميم<textarea id="t_text" rows="4"></textarea></label><label>التاريخ<input type="date" id="t_date"></label>
<h2 id="t_count"></h2><div id="t_groups"></div><div id="t_list"></div><button id="t_go" class="main">حفظ وطباعة</button>
<h2>الأرشيف</h2><div id="t_log"></div><button id="t_exp">نسخة احتياطية للأسماء والتعاميم</button><label>استعادتها<input type="file" id="t_imp" accept=".json"></label>`;
const T=id=>$('#t_'+id);
const put=(v,k)=>req(ps('cfg','readwrite').put(v,k));
const count=()=>T('count').textContent=`المختارون: ${picked.size} من ${staff().length}`;
function drawStaff(){const all=staff();const btn=(t,f)=>{const b=el('button',t);b.onclick=()=>{picked=new Set(all.filter(f).map(s=>s.name));drawStaff()};return b};
 T('groups').replaceChildren(btn('الجميع',()=>true),btn('لا أحد',()=>false),...[...new Set(all.map(s=>s.group).filter(Boolean))].map(g=>btn(g,s=>s.group===g)));
 T('list').replaceChildren(...all.map(s=>{const l=el('label'),c=el('input');c.type='checkbox';c.checked=picked.has(s.name);c.onchange=()=>{c.checked?picked.add(s.name):picked.delete(s.name);count()};l.append(c,' '+s.name);return l}));count()}
function drawLog(){T('log').replaceChildren(...[...circs].reverse().map(c=>{const a=el('article');a.append(el('b',c.title),el('small',`${hijri(c.date)}، ${c.names.length} موظف`),el('p',c.text.slice(0,120)));
 const p=el('button','طباعة'),u=el('button','استخدامه من جديد'),x=el('button','حذف');p.onclick=()=>printCirc(c);
 u.onclick=()=>{T('title').value=c.title;T('text').value=c.text;picked=new Set(c.names);drawStaff();scrollTo(0,0)};
 x.onclick=async()=>{if(!confirm('حذف هذا التعميم؟'))return;circs=circs.filter(y=>y.id!==c.id);await put(circs,'circs');drawLog();toast('تم الحذف')};a.append(p,' ',u,' ',x);return a}))}
const ar=n=>n.toLocaleString('ar-SA',{useGrouping:false});
function printCirc(c){$('#print')?.remove();$('#tprint')?.remove();const root=el('div');root.id='tprint';const half=c.text.length>300?20:24;let logos=[];
 for(let at=0;at<c.names.length;at+=half*2){const pg=el('div','','pg'),head=el('div','','head'),img=new Image();logos.push(new Promise(ok=>{img.onload=img.onerror=ok}));img.src='logo.jpeg';
  head.append(el('div',`المملكة العربية السعودية\nوزارة التعليم\nإدارة التعليم بمنطقة ${cfg.region}`),img,el('div',`${cfg.school}\nالتاريخ : ${hijri(c.date)}`));
  const table=el('table'),h=table.insertRow();['م','اسم الموظف','التوقيع','م','اسم الموظف','التوقيع'].forEach(x=>h.append(el('th',x)));
  for(let i=0;i<half;i++){const r=table.insertRow();for(const k of [at+i,at+half+i]){[ar(k+1),c.names[k]||'',''].forEach((v,j)=>{const td=r.insertCell();td.textContent=v;if(!j)td.className='n'})}}
  pg.append(head,el('h3',c.title),el('p',c.text),table,el('p',`مدير المدرسة / ${cfg.boss}`,'sig'));root.append(pg)}
 document.body.append(root);Promise.all(logos).then(()=>window.print())}
T('save').onclick=async()=>{staffText=T('staff').value;await put(staffText,'staff');picked=new Set(staff().map(s=>s.name));drawStaff();toast('تم حفظ الأسماء')};
T('go').onclick=async()=>{const names=staff().map(s=>s.name).filter(n=>picked.has(n));
 if(!cfg.school||!cfg.boss)return alert('عبّئ بيانات المدرسة أولاً من تبويب الإجراءات.');
 if(!T('text').value.trim()||!names.length||!T('date').value)return alert('اكتب النص والتاريخ واختر موظفاً واحداً على الأقل.');
 const c={id:crypto.randomUUID(),title:T('title').value,text:T('text').value,date:T('date').value,names};circs.push(c);await put(circs,'circs');drawLog();toast('تم الحفظ');printCirc(c)};
T('exp').onclick=()=>{const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({staffText,circs})],{type:'application/json'}));a.download='taameem-backup.json';a.click()};
T('imp').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!Array.isArray(j.circs))throw 0;if(!confirm('ستستبدل الأسماء والتعاميم الحالية. متابعة؟'))return;
 staffText=T('staff').value=j.staffText;circs=j.circs;await put(staffText,'staff');await put(circs,'circs');drawStaff();drawLog();toast('تمت الاستعادة')}catch{alert('ملف غير صالح')}e.target.value=''};
(async()=>{while(!pdb)await new Promise(r=>setTimeout(r,50));staffText=await req(ps('cfg').get('staff'))||'';circs=await req(ps('cfg').get('circs'))||[];
 T('staff').value=staffText;T('date').value=new Date().toLocaleDateString('en-CA');picked=new Set(staff().map(s=>s.name));drawStaff();drawLog()})();
