/* اللجان، جدول الأعمال، ولي الأمر، توقيع المدير، النسخ الاحتياطي */
let coms=[],comMeets=[],tasks=[],parents=[],sig={img:'',on:true};
const kv=async(k,d)=>await req(ps('cfg').get(k))??d;
const uid=()=>crypto.randomUUID();
const field=(id,label,rows,type='text')=>`<label>${label}${rows?`<textarea id="${id}" rows="${rows}"></textarea>`:`<input id="${id}" type="${type}">`}</label>`;
const row=(title,sub,view,del)=>{const a=el('article');a.append(el('b',title),el('small',sub));if(view){const v=el('button','معاينة');v.onclick=()=>{autoPdf=false;view()};a.append(v,' ')}const x=el('button','حذف');x.onclick=()=>{if(confirm('تأكيد الحذف؟'))del()};a.append(x);return a};
window.sigImg=()=>{if(!sig.on||!sig.img)return null;const i=el('img','','sgn');i.src=sig.img;return i};
const grid=(head,rows,cls)=>{const t=el('table','',cls),h=t.insertRow();head.forEach(x=>h.append(el('th',x)));rows.forEach(r=>{const tr=t.insertRow();r.forEach(v=>{const td=tr.insertCell();v instanceof Node?td.append(v):td.textContent=v})});return t};

/* ولي الأمر */
$('#par').innerHTML=field('g_student','اسم الطالب')+field('g_parent','اسم ولي الأمر')+field('g_date','التاريخ',0,'date')+field('g_text','ما دار في الاجتماع وما تم الاتفاق عليه',8)+'<button class="main" id="g_go">حفظ</button><div id="g_log"></div>';
const readPar=()=>{const o={student:$('#g_student').value.trim(),parent:$('#g_parent').value.trim(),date:$('#g_date').value,text:$('#g_text').value.trim()};return need(o.student&&o.date&&o.text,'اكتب اسم الطالب والتاريخ وما دار.')&&o};
const printPar=o=>page(o.date,'اجتماع مع ولي أمر',[el('div',`اسم الطالب: ${o.student}\nولي الأمر: ${o.parent||'..........'}`,'who'),el('div',o.text,'body'),sign(['ولي الأمر',o.parent],['الموجه الطلابي'],['مدير المدرسة',cfg.boss])]);
const drawPar=()=>$('#g_log').replaceChildren(...[...parents].reverse().map(o=>row(o.student,hijri(o.date),()=>printPar(o),async()=>{parents=parents.filter(x=>x.id!==o.id);await put(parents,'parents');drawPar()})));
$('#g_go').onclick=async()=>{const o=readPar();if(!o)return;parents.push({...o,id:uid()});await put(parents,'parents');drawPar();toast('تم الحفظ')};
actions($('#g_go'),()=>{const o=readPar();return o&&[o,printPar]});
panel(lab($('#g_text')),'mah',()=>$('#g_text').value,t=>$('#g_text').value=t);

/* اللجان: تعريفها في الإعدادات */
const cbox=el('div');cbox.innerHTML='<h2>اللجان</h2>'+field('c_name','اسم اللجنة (مثال: لجنة الأمن والسلامة)')+field('c_mem','الأعضاء: كل عضو في سطر (الاسم، الوصف الوظيفي، العمل المكلف به)',6)+field('c_agenda','جدول الأعمال الثابت (كل سطر بند)',5)+'<button class="main" id="c_save">حفظ اللجنة</button><div id="c_log"></div>';
$('#set').prepend(cbox);
const members=t=>t.split('\n').map(l=>l.split(/[,،]/).map(x=>x.trim())).filter(x=>x[0]).map(([n,j,r])=>[n,j||'',r||'عضو']);
$('#meetings').innerHTML='<label>اللجنة<select id="k_com"></select></label>'+field('k_date','التاريخ',0,'date')+field('k_place','مقر الاجتماع')+field('k_target','الفئة المستهدفة')+'<h2>الحاضرون</h2><div id="k_att"></div>'+field('k_agenda','جدول أعمال الاجتماع (كل سطر بند)',7)+field('k_rec','التوصيات (اختياري، كل سطر توصية)',4)+'<button class="main" id="k_go">حفظ</button><h2>الاجتماعات السابقة</h2><div id="k_log"></div>';
const com=()=>coms.find(c=>c.id===$('#k_com').value);
function pickCom(){const c=com();$('#k_agenda').value=c?.agenda||'';$('#k_att').replaceChildren(...(c?members(c.mem):[]).map(m=>{const l=el('label'),b=el('input');b.type='checkbox';b.checked=true;b.value=m[0];l.append(b,' '+m[0]+' ('+m[2]+')');return l}));if(!c)$('#k_att').textContent='أضف اللجان وأعضاءها من تبويب الإعدادات.'}
function drawComs(){const cur=$('#k_com').value;$('#k_com').replaceChildren(...coms.map(c=>new Option(c.name,c.id)));if(coms.some(c=>c.id===cur))$('#k_com').value=cur;pickCom();
 $('#c_log').replaceChildren(...coms.map(c=>{const a=row(c.name,members(c.mem).length+' أعضاء',null,async()=>{coms=coms.filter(x=>x.id!==c.id);await put(coms,'coms');drawComs()});const e=el('button','تعديل');e.onclick=()=>{$('#c_name').value=c.name;$('#c_mem').value=c.mem;$('#c_agenda').value=c.agenda};a.append(' ',e);return a}))}
$('#c_save').onclick=async()=>{const name=$('#c_name').value.trim(),mem=$('#c_mem').value;if(!name||!members(mem).length)return alert('اكتب اسم اللجنة وعضواً واحداً على الأقل.');
 const c={id:coms.find(x=>x.name===name)?.id||uid(),name,mem,agenda:$('#c_agenda').value};coms=[...coms.filter(x=>x.id!==c.id),c];await put(coms,'coms');drawComs();['name','mem','agenda'].forEach(k=>$('#c_'+k).value='');toast('تم حفظ اللجنة')};
$('#k_com').onchange=pickCom;
const readCom=()=>{const c=com();if(!need(c&&$('#k_date').value&&lines($('#k_agenda').value).length,'اختر اللجنة واكتب التاريخ وجدول الأعمال.'))return;
 return{name:c.name,members:members(c.mem),present:[...$('#k_att').querySelectorAll('input:checked')].map(x=>x.value),date:$('#k_date').value,place:$('#k_place').value,target:$('#k_target').value,agenda:lines($('#k_agenda').value),rec:lines($('#k_rec').value)}};
const printCom=o=>{const num=a=>a.map((x,i)=>[ar(i+1),x]),info=grid(['مقر الاجتماع','الفئة المستهدفة','الحاضرون'],[[o.place||'..........',o.target||'أعضاء اللجنة',ar(o.present.length)]],'g3');
 const mem=grid(['الاسم','الوصف الوظيفي','العمل المكلف به','التوقيع'],o.members.map(([n,j,r])=>[n,j,r,!o.present.includes(n)?'لم يحضر':n===cfg.boss&&window.sigImg()||'']),'g4');
 return page(o.date,'اجتماع '+o.name,[info,el('h4','جدول أعمال الاجتماع'),grid(['م','البند'],num(o.agenda),'g2'),...(o.rec.length?[el('h4','التوصيات'),grid(['م','التوصية'],num(o.rec),'g2')]:[]),el('b','تمت مناقشة وتبادل الآراء والرؤى التطويرية وفقاً لجدول أعمال الاجتماع.'),mem])};
const drawCom=()=>$('#k_log').replaceChildren(...[...comMeets].reverse().map(o=>row(o.name,hijri(o.date),()=>printCom(o),async()=>{comMeets=comMeets.filter(x=>x.id!==o.id);await put(comMeets,'comMeets');drawCom()})));
$('#k_go').onclick=async()=>{const o=readCom();if(!o)return;comMeets.push({...o,id:uid()});await put(comMeets,'comMeets');drawCom();toast('تم الحفظ')};
actions($('#k_go'),()=>{const o=readCom();return o&&[o,printCom]});
panel(lab($('#k_agenda')),'mah',()=>$('#k_agenda').value,t=>$('#k_agenda').value=lines(t).join('\n'),'اكتب بنود جدول الأعمال فقط، كل بند في سطر.',()=>'اللجنة: '+(com()?.name||''));
panel(lab($('#k_rec')),'mah',()=>$('#k_rec').value,t=>$('#k_rec').value=lines(t).join('\n'),'اكتب التوصيات فقط، كل توصية في سطر.',()=>'اللجنة: '+(com()?.name||'')+'\nجدول الأعمال:\n'+$('#k_agenda').value);

/* جدول الأعمال والتذكير */
$('#plan').innerHTML=field('w_title','العمل (مثال: الاختبارات الفترية)')+field('w_date','الموعد',0,'date')+'<label>الفصل<select id="w_term"><option>الفصل الأول</option><option>الفصل الثاني</option></select></label><label>ذكّرني قبله بـ (أيام)<input type="number" id="w_days" value="3" min="0"></label><button class="main" id="w_go">إضافة</button><div id="w_log"></div>';
const left=t=>Math.round((new Date(t.date+'T00:00')-new Date(new Date().toDateString()))/864e5);
const when=n=>n<0?`متأخر ${-n} يوم`:n===0?'اليوم':`بعد ${n} يوم`;
function ics(t){const d=t.date.replaceAll('-',''),text=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//school//ar','BEGIN:VEVENT','UID:'+t.id,'DTSTAMP:'+d+'T000000Z','DTSTART;VALUE=DATE:'+d,'SUMMARY:'+t.title.replace(/[,;\\]/g,' '),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:تذكير',`TRIGGER:-P${t.days}D`,'END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
 const a=el('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/calendar'}));a.download='reminder.ics';a.click()}
function drawTasks(){const box=$('#w_log');box.textContent='';const saveT=async()=>{await put(tasks,'tasks');drawTasks()};
 for(const term of['الفصل الأول','الفصل الثاني']){const list=tasks.filter(t=>t.term===term).sort((a,b)=>a.date.localeCompare(b.date));if(!list.length)continue;box.append(el('h2',term));
  for(const t of list){const a=row(t.title,`${hijri(t.date)}، ${t.done?'تم':when(left(t))}`,null,()=>{tasks=tasks.filter(x=>x.id!==t.id);saveT()});const ok=el('button',t.done?'إلغاء الإنجاز':'تم'),c=el('button','تقويم الجوال');ok.onclick=()=>{t.done=!t.done;saveT()};c.onclick=()=>ics(t);a.append(' ',ok,' ',c);box.append(a)}}
 $('#due')?.remove();const due=tasks.filter(t=>!t.done&&left(t)<=t.days);if(due.length){const d=el('button','تذكير: '+due.map(t=>`${t.title} (${when(left(t))})`).join('، '),'main');d.id='due';d.onclick=()=>$('[data-v=plan]').click();$('main').prepend(d)}}
$('#w_go').onclick=async()=>{const title=$('#w_title').value.trim(),date=$('#w_date').value;if(!title||!date)return alert('اكتب العمل والموعد.');tasks.push({id:uid(),title,date,term:$('#w_term').value,days:Math.max(0,+$('#w_days').value||0),done:false});await put(tasks,'tasks');$('#w_title').value='';drawTasks();toast('تمت الإضافة')};

/* توقيع المدير */
const sb=el('div');sb.innerHTML='<h2>توقيع المدير</h2><input type="file" id="s_file" accept="image/*"><img id="s_prev" class="sgn" alt=""><label class="row"><input type="checkbox" id="s_on"> إظهار التوقيع في النماذج</label><button id="s_del">حذف التوقيع</button>';
$('#set').prepend(sb);
const showSig=()=>{$('#s_prev').src=sig.img;$('#s_prev').hidden=!sig.img;$('#s_on').checked=sig.on};
$('#s_file').onchange=e=>{const f=e.target.files[0];if(!f)return;const i=new Image();i.onload=async()=>{const k=Math.min(1,600/i.width),c=el('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);sig={img:c.toDataURL('image/png'),on:true};await put(sig,'sig');showSig();toast('تم حفظ التوقيع')};i.src=URL.createObjectURL(f)};
$('#s_on').onchange=async()=>{sig.on=$('#s_on').checked;await put(sig,'sig')};
$('#s_del').onclick=async()=>{if(!confirm('حذف التوقيع؟'))return;sig={img:'',on:true};await put(sig,'sig');$('#s_file').value='';showSig()};

/* نسخة احتياطية تشمل كل شيء (وتقبل النسخ القديمة) */
const oldImp=$('#a_imp').onchange;
$('#a_exp').onclick=async()=>{const keys=await req(ps('cfg').getAllKeys()),data={v:2,syn,docs:docs.map(({file,...d})=>d),recs,kv:{}};for(const k of keys)data.kv[k]=await kv(k);
 const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download=`school-backup-${today()}.json`;a.click();try{localStorage.lastBackup=Date.now()}catch{}$('#remind')?.remove()};
$('#a_imp').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(j.v!==2)return oldImp(e);if(!confirm('ستحل بيانات النسخة محل المطابق لها. متابعة؟'))return;
 for(const d of j.docs)await req(store('docs','readwrite').put({...d,file:docs.find(x=>x.id===d.id)?.file}));for(const r of j.recs)await req(ps('recs','readwrite').put(r));for(const[k,v]of Object.entries(j.kv))await put(v,k);location.reload()}catch{alert('ملف النسخة غير صالح')}};

(async()=>{while(!pdb)await new Promise(r=>setTimeout(r,50));[coms,comMeets,tasks,parents,sig]=await Promise.all([kv('coms',[]),kv('comMeets',[]),kv('tasks',[]),kv('parents',[]),kv('sig',sig)]);
 ['g_date','k_date'].forEach(i=>$('#'+i).value=today());drawPar();drawComs();drawCom();drawTasks();showSig()})();
