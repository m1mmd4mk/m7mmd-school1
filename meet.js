let meets=[];
$('#meet').innerHTML=`<label>اسم الموظف<input id="m_name" list="p_names" autocomplete="off"></label><label>التاريخ<input type="date" id="m_date"></label><label>الساعة<input type="time" id="m_time"></label>
<label class="row"><input type="checkbox" id="m_a"> وكيل الشؤون التعليمية</label><label class="row"><input type="checkbox" id="m_b"> وكيل شؤون الطلاب</label>
<label>موضوع الاجتماع (للذكاء الاصطناعي، لا ينطبع)<input id="m_sub" placeholder="مثال: تكرر التأخر عن الحصص"></label><button id="m_ai">نسخ طلب الصياغة</button>
<label>الصق رد الذكاء الاصطناعي هنا ليتوزع تلقائياً<textarea id="m_paste" rows="3"></textarea></label>
<label>المحاور (كل سطر محور)<textarea id="m_top" rows="4"></textarea></label><label>التوصيات (كل سطر توصية)<textarea id="m_rec" rows="4"></textarea></label>
<button id="m_go" class="main">حفظ</button><h2>الاجتماعات السابقة</h2><div id="m_log"></div>`;
const M=id=>$('#m_'+id);
const lines=t=>t.split('\n').map(x=>x.replace(/^\s*([0-9٠-٩]+\s*[-.)]|[-•*])\s*/,'').trim()).filter(Boolean);
function card(m){const a=el('article');a.append(el('b',m.name),el('small',`اجتماع مع موظف، ${hijri(m.date)}`));const p=el('button','معاينة'),x=el('button','حذف');p.onclick=()=>printMeet(m);
 x.onclick=async()=>{if(!confirm('حذف هذا المحضر؟'))return;meets=meets.filter(y=>y.id!==m.id);await put(meets,'meets');drawMeets();render();toast('تم الحذف')};a.append(p,' ',x);return a}
const drawMeets=()=>M('log').replaceChildren(...[...meets].reverse().map(card));
function printMeet(m){$('#print')?.remove();$('#tprint')?.remove();const s=el('div','','meet'),head=el('div','','head'),img=new Image(),d=new Date(m.date+'T12:00'),dots='.'.repeat(70);s.id='print';
 head.append(el('div',`المملكة العربية السعودية\nوزارة التعليم\nإدارة التعليم بمنطقة ${cfg.region}`),img,el('div',`${cfg.school}\nالتاريخ : ${hijri(m.date)}`));
 const list=a=>Array.from({length:Math.max(3,a.length)},(_,i)=>el('p',`${ar(i+1)}-  ${a[i]||dots}`,'item'));
 s.append(head,el('h3','اجتماع مع موظف'),el('p',`تم بحمد الله وتوفيقه في يوم ${d.toLocaleDateString('ar-SA',{weekday:'long'})} وتاريخ ${hijri(m.date)} الساعة ${m.time||'..........'}`),
  el('p',`الاجتماع بالموظف : ${m.name}`),el('p',`بحضور كلا من     ${m.a?'☒':'☐'} وكيل الشؤون التعليمية     ${m.b?'☒':'☐'} وكيل شؤون الطلاب`),
  el('b','لمناقشة المحاور التالية :'),...list(m.top),el('b','التوصيات :'),...list(m.rec),
  el('p','توقيع وكيل المدرسة للشؤون التعليمية : .............................................'),el('p','توقيع وكيل المدرسة لشؤون الطلاب : .............................................'),el('p',`مدير المدرسة\n${cfg.boss}`,'boss'));
 if([...m.top,...m.rec].join('').length>450)s.style.fontSize='12.5pt';
 document.body.append(s);img.onload=img.onerror=()=>document.fonts.ready.then(()=>window.print());img.src='logo.jpeg'}
M('ai').onclick=async()=>{const q=`صغ محضر اجتماع مدير مدرسة ابتدائية سعودية مع موظف. الموضوع: ${M('sub').value}. أعطني بأسلوب رسمي مختصر، دون أسماء أو مواد نظامية، وبهذا الشكل فقط:\nالمحاور:\n(3 أسطر)\nالتوصيات:\n(3 أسطر)`;
 try{await navigator.clipboard.writeText(q);toast('نُسخ الطلب، الصقه في المحادثة')}catch{prompt('انسخ الطلب:',q)}};
M('paste').oninput=()=>{const t=M('paste').value.replace(/\*/g,''),x=t.match(/المحاور\s*:?([\s\S]*?)التوصيات\s*:?([\s\S]*)/);if(x){M('top').value=lines(x[1]).join('\n');M('rec').value=lines(x[2]).join('\n');toast('تم توزيع النص')}};
M('go').onclick=async()=>{const name=M('name').value.trim();if(!cfg.school||!cfg.boss)return alert('عبّئ بيانات المدرسة أولاً من تبويب الإجراءات.');if(!name||!M('date').value)return alert('اكتب اسم الموظف والتاريخ.');
 const m={id:crypto.randomUUID(),name,date:M('date').value,time:M('time').value,a:M('a').checked,b:M('b').checked,top:lines(M('top').value),rec:lines(M('rec').value),year:cfg.year};
 meets.push(m);await put(meets,'meets');drawMeets();render();toast('تم الحفظ')};

/* المحضر خطوة بين التعهد الثاني ولفت النظر */
const baseRender=render;render=()=>{baseRender();const n=P('name').value.trim();$('#p_log').prepend(...meets.filter(m=>!n||m.name===n).map(card))};
P('name').addEventListener('change',()=>{const r=mine(),n=P('name').value.trim();if(r.length&&Math.max(...r.map(x=>x.step))===3&&!meets.some(m=>m.name===n&&m.year===cfg.year)){
 const b=el('button','فتح نموذج الاجتماع','main');b.onclick=()=>{M('name').value=n;$('[data-v=forms]').click();$('#f_kind').value='meet';$('#f_kind').onchange()};P('next').replaceChildren('آخر إجراء: تعهد خطي ثاني. المقترح: اجتماع مع الموظف، ثم لفت نظر. ',b)}});

/* نسخة احتياطية موحدة */
document.querySelectorAll('#exp,#p_exp,#t_exp').forEach(x=>x.remove());document.querySelectorAll('#imp,#p_imp,#t_imp').forEach(x=>x.parentElement.remove());
$('#set h2:last-of-type')?.nextElementSibling?.remove();$('#set h2:last-of-type')?.remove();
const all=el('div');all.innerHTML='<h2>النسخة الاحتياطية</h2><p>ملف واحد يحفظ كل بياناتك. احفظه خارج الجهاز، واحتفظ بملفات اللوائح الأصلية.</p><button class="main" id="a_exp">تنزيل نسخة من كل شيء</button><label>استعادة نسخة<input type="file" id="a_imp" accept=".json"></label>';$('#set').append(all);
$('#a_exp').onclick=async()=>{const data={syn,docs:docs.map(({file,...d})=>d),recs,cfg,staffText:await req(ps('cfg').get('staff'))||'',circs:await req(ps('cfg').get('circs'))||[],meets,incs:window.incidents?.()||[],ai:window.aiData?.()};
 const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download=`school-backup-${new Date().toLocaleDateString('en-CA')}.json`;a.click();try{localStorage.lastBackup=Date.now()}catch{}$('#remind')?.remove()};
$('#a_imp').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!j.docs&&!j.recs&&!j.circs)throw 0;if(!confirm('ستحل بيانات النسخة محل المطابق لها. متابعة؟'))return;
 for(const d of j.docs||[])await req(store('docs','readwrite').put({...d,file:docs.find(x=>x.id===d.id)?.file}));if(j.syn)await req(store('set','readwrite').put(j.syn,'syn'));
 for(const r of j.recs||[])await req(ps('recs','readwrite').put(r));if(j.cfg)await put(j.cfg,'cfg');if(j.staffText!=null)await put(j.staffText,'staff');if(j.circs)await put(j.circs,'circs');if(j.meets)await put(j.meets,'meets');if(j.incs)await put(j.incs,'incs');if(j.ai)await put(j.ai,'ai');location.reload()}
 catch{alert('تعذرت الاستعادة، تأكد من ملف النسخة')}e.target.value=''};
(async()=>{while(!pdb)await new Promise(r=>setTimeout(r,50));meets=await req(ps('cfg').get('meets'))||[];M('date').value=new Date().toLocaleDateString('en-CA');drawMeets();render();
 let last=0;try{last=+localStorage.lastBackup||0}catch{}if(Date.now()-last>6048e5){const b=el('button','لم تأخذ نسخة احتياطية منذ أسبوع. اضغط هنا','main');b.id='remind';b.onclick=()=>$('[data-v=set]').click();$('main').prepend(b)}})();
