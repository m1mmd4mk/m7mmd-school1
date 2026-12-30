/* تبويب النماذج، محضر الواقعة، سجل الموظفين، المعاينة وتصدير PDF */
$('[data-v=search]').remove();$('#search').hidden=true;$('[data-v=proc]').click();
document.querySelectorAll('#set>h2,#set>p,#syn,#saveSyn').forEach(x=>x.hidden=true);
$('#f_kind').onchange=()=>['meet','tam','inc'].forEach(i=>$('#'+i).hidden=i!==$('#f_kind').value);
const today=()=>new Date().toLocaleDateString('en-CA');
const need=(ok,msg)=>{if(!cfg.school||!cfg.boss)return alert('عبّئ بيانات المدرسة أولاً من تبويب الإجراءات.'),false;if(!ok)return alert(msg),false;return true};
let autoPdf=false;
function actions(after,read){const show=pdf=>{const o=read();if(o){autoPdf=pdf;o[1](o[0])}};
 const a=el('button','معاينة'),b=el('button','تصدير PDF');a.onclick=()=>show(false);b.onclick=()=>show(true);after.after(a,' ',b)}
/* الإجراءات */
P('go').remove();P('only').textContent='حفظ';P('only').className='main';
actions(P('only'),()=>{const teacher=P('name').value.trim();return need(teacher&&P('date').value,'اكتب اسم الموظف والتاريخ.')&&[{teacher,step:+P('step').value,date:P('date').value,text:P('text').value},print1]});
actions(M('go'),()=>{const name=M('name').value.trim();return need(name&&M('date').value,'اكتب اسم الموظف والتاريخ.')&&[{name,date:M('date').value,time:M('time').value,a:M('a').checked,b:M('b').checked,top:lines(M('top').value),rec:lines(M('rec').value)},printMeet]});
actions(T('go'),()=>{const names=window.staffNames().filter(n=>picked.has(n));return need(names.length&&T('text').value.trim()&&T('date').value,'اكتب النص والتاريخ واختر موظفين.')&&[{title:T('title').value,text:T('text').value,date:T('date').value,names},printCirc]});
/* محضر الواقعة */
let incs=[];const F=[['type','نوع الواقعة'],['place','مكانها'],['who','أطراف الواقعة',2],['wit','الشهود',2],['desc','وصف الواقعة',5],['act','الإجراء المتخذ',3],['rec','التوصيات',3]];
$('#inc').innerHTML=`<label>التاريخ<input type="date" id="i_date"></label><label>الساعة<input type="time" id="i_time"></label>${F.map(([k,t,r])=>`<label>${t}${r?`<textarea id="i_${k}" rows="${r}"></textarea>`:`<input id="i_${k}"${k==='type'?' list="i_types"':''}>`}</label>`).join('')}<datalist id="i_types"><option>شجار بين طلاب<option>ضرب معلم لطالب<option>إصابة طالب<option>إتلاف ممتلكات</datalist><button id="i_go" class="main">حفظ</button><h2>الوقائع المسجلة</h2><div id="i_log"></div>`;
const I=k=>$('#i_'+k);I('date').value=today();
const readInc=()=>{const o={date:I('date').value,time:I('time').value};F.forEach(([k])=>o[k]=I(k).value.trim());return need(o.date&&o.type&&o.desc,'اكتب التاريخ ونوع الواقعة ووصفها.')&&o};
const printInc=o=>{const info=el('div','','info');for(const[k,v]of[['اليوم',new Date(o.date+'T12:00').toLocaleDateString('ar-SA',{weekday:'long'})],['التاريخ',hijri(o.date)],['الساعة',o.time||'..........'],['نوع الواقعة',o.type],['المكان',o.place||'..........']]){const x=el('div');x.append(el('b',k),el('span',v));info.append(x)}
 const parts=F.slice(2).map(([k,t])=>{const w=el('div');w.append(el('h4',t),el('div',o[k]||('.'.repeat(90)),'body'));return w});
 return page(o.date,'محضر واقعة',[info,...parts,sign(['وكيل شؤون الطلاب'],['الموجه الطلابي'],['مدير المدرسة',cfg.boss])])};
function drawInc(){I('log').replaceChildren(...[...incs].reverse().map(o=>{const a=el('article');a.append(el('b',o.type),el('small',hijri(o.date)));const v=el('button','معاينة'),x=el('button','حذف');v.onclick=()=>{autoPdf=false;printInc(o)};
 x.onclick=async()=>{if(!confirm('حذف هذا المحضر؟'))return;incs=incs.filter(y=>y.id!==o.id);await put(incs,'incs');drawInc();toast('تم الحذف')};a.append(v,' ',x);return a}))}
I('go').onclick=async()=>{const o=readInc();if(!o)return;incs.push({...o,id:crypto.randomUUID()});await put(incs,'incs');drawInc();toast('تم الحفظ')};
actions(I('go'),()=>{const o=readInc();return o&&[o,printInc]});
/* سجل الموظفين: خانة لكل موظف */
render=()=>{const names=[...new Set([...recs.map(r=>r.teacher),...meets.map(m=>m.name)])];
 P('names').replaceChildren(...[...new Set([...window.staffNames(),...names])].map(n=>new Option(n)));
 const cur=P('name').value.trim(),open=new Set([...P('log').querySelectorAll('details[open]')].map(d=>d.dataset.n));
 P('log').replaceChildren(...names.sort((a,b)=>a.localeCompare(b,'ar')).map(n=>{const mineR=recs.filter(r=>r.teacher===n).sort((a,b)=>a.date.localeCompare(b.date)||a.step-b.step),ms=meets.filter(m=>m.name===n),d=el('details','','emp');d.dataset.n=n;d.open=n===cur||open.has(n);
  d.append(el('summary',`${n} (${mineR.length+ms.length})`));
  for(const r of mineR){const a=el('article');a.append(el('b',STEPS[r.step][0]),el('small',`${hijri(r.date)}، ${r.violation}`));const v=el('button','معاينة'),x=el('button','حذف');v.onclick=()=>{autoPdf=false;print1(r)};
   x.onclick=async()=>{if(!confirm('حذف هذا الإجراء من السجل؟'))return;await req(ps('recs','readwrite').delete(r.id));await reload();toast('تم الحذف')};a.append(v,' ',x);d.append(a)}
  d.append(...ms.map(card));const nb=el('button','إجراء جديد لهذا الموظف','main');nb.onclick=()=>{P('name').value=n;P('name').dispatchEvent(new Event('change'));suggest();P('name').scrollIntoView()};d.append(nb);return d}))};
(async()=>{while(!pdb)await new Promise(r=>setTimeout(r,50));incs=await req(ps('cfg').get('incs'))||[];window.incidents=()=>incs;drawInc()})();
