const STEPS=[['تنبيه شفوي','تم تنبيه الموظف شفوياً بشأن {م}.'],
['تنبيه خطي','نظراً لما لوحظ من {م}، ننبهكم إلى ضرورة الالتزام وعدم تكرار ذلك.'],
['تعهد خطي أول','أتعهد أنا الموقع أدناه بعدم {م}، وإذا تكرر ذلك مني أتحمل ما يترتب على ذلك من إجراءات.'],
['تعهد خطي ثاني','أتعهد للمرة الثانية أنا الموقع أدناه بعدم {م}، وإذا تكرر ذلك مني أتحمل ما يترتب على ذلك من إجراءات.'],
['لفت نظر','نظراً لتكرار {م} رغم التنبيه والتعهد السابقين، نلفت نظركم إلى ضرورة الالتزام بأنظمة العمل.'],
['مساءلة ولفت نظر','نظراً لتكرار {م}، نأمل الإفادة خطياً عن أسباب ذلك، مع لفت نظركم إلى ضرورة الالتزام.\n\nإفادة الموظف:\n..................................................................\n..................................................................'],
['الرفع لإدارة الموارد البشرية','سعادة مدير إدارة الموارد البشرية (وحدة متابعة دوام الموظفين)\nالسلام عليكم ورحمة الله وبركاته، وبعد:\nنرفع لكم ما تكرر من الموظف من {م}، رغم اتخاذ الإجراءات السابقة معه. نأمل الاطلاع واتخاذ ما يلزم.']];
const title=i=>i==6?'خطاب رفع':STEPS[i][0]+' لموظف';
let pdb,recs=[],cfg={school:'',region:'القصيم',boss:'',year:'1448',texts:[]};
const ps=(n,m='readonly')=>pdb.transaction(n,m).objectStore(n);
const arNum=v=>parseInt(v,10).toLocaleString('ar-SA',{useGrouping:false});
const hijri=iso=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric',year:'numeric'}).formatToParts(new Date(iso+'T12:00')).map(x=>[x.type,x.value]));return`${arNum(p.day)} / ${arNum(p.month)} / ${arNum(p.year)} هـ`};
const P=id=>$('#p_'+id);
$('#proc').innerHTML=`<details><summary>بيانات المدرسة (تعبأ مرة واحدة)</summary><label>اسم المدرسة<input id="p_school"></label><label>المنطقة<input id="p_region"></label><label>اسم المدير<input id="p_boss"></label><label>العام الدراسي (يبدأ العد من جديد عند تغييره)<input id="p_year"></label><button id="p_save">حفظ</button> <button id="p_exp">نسخة احتياطية للإجراءات</button><label>استعادتها<input type="file" id="p_imp" accept=".json"></label></details>
<label>اسم الموظف<input id="p_name" list="p_names" autocomplete="off"></label><datalist id="p_names"></datalist><p id="p_next"></p>
<label>الإجراء<select id="p_step">${STEPS.map((s,i)=>`<option value="${i}">${i+1}. ${s[0]}</option>`).join('')}</select></label>
<label>المخالفة<input id="p_v" value="التأخر عن دخول الحصة"></label><label>التاريخ<input type="date" id="p_date"></label>
<label>نص النموذج (عدّل عليه كما تريد)<textarea id="p_text" rows="6"></textarea></label>
<button id="p_ai">نسخ طلب صياغة للذكاء الاصطناعي</button> <button id="p_def">اعتمد هذا النص دائماً لهذا الإجراء</button>
<button id="p_go" class="main">حفظ في السجل وطباعة</button> <button id="p_only">حفظ بدون طباعة</button><h2>السجل</h2><div id="p_log"></div>`;
const tpl=()=>cfg.texts[+P('step').value]||STEPS[+P('step').value][1];
const fill=()=>P('text').value=tpl().replaceAll('{م}',P('v').value.trim()||'..........');
const mine=()=>recs.filter(r=>r.teacher===P('name').value.trim()&&r.year===cfg.year);
function render(){P('names').replaceChildren(...[...new Set([...(window.staffNames?.()||[]),...recs.map(r=>r.teacher)])].map(n=>new Option(n)));
 const name=P('name').value.trim(),box=P('log');box.textContent='';
 for(const r of recs.filter(r=>!name||r.teacher===name).sort((a,b)=>b.date.localeCompare(a.date)||b.step-a.step)){const a=el('article');a.append(el('b',r.teacher),el('small',`${STEPS[r.step][0]}، ${hijri(r.date)}، ${r.violation}، عام ${r.year}`));
  const p=el('button','طباعة'),x=el('button','حذف');p.onclick=()=>print1(r);x.onclick=async()=>{if(!confirm('حذف هذا الإجراء من السجل؟'))return;await req(ps('recs','readwrite').delete(r.id));await reload();toast('تم الحذف')};a.append(p,' ',x);box.append(a)}}
function suggest(){const m=mine(),last=m.length?Math.max(...m.map(r=>r.step)):-1,n=Math.min(last+1,6);
 P('next').textContent=!P('name').value.trim()?'':last<0?'لا يوجد إجراء سابق هذا العام. المقترح: '+STEPS[0][0]:`آخر إجراء: ${STEPS[last][0]}. المقترح: ${STEPS[n][0]}`;P('step').value=n;fill();render()}
function print1(r){const s=el('div','','sheet'),head=el('div','','head'),img=new Image();
 head.append(el('div',`المملكة العربية السعودية\nوزارة التعليم\nإدارة التعليم بمنطقة ${cfg.region}`),img,el('div',`${cfg.school}\nالتاريخ : ${hijri(r.date)}`));
 s.append(head,el('h3',title(r.step)),el('p',r.text,'body'));
 if(r.step!=6)s.append(el('p',`اسم الموظف / ${r.teacher}\nالتوقيع / ..........................................`,'emp'));
 s.append(el('p',`المدير / ${cfg.boss}\nالتوقيع/`,'boss'));$('#print')?.remove();$('#tprint')?.remove();s.id='print';document.body.append(s);
 img.onload=img.onerror=()=>document.fonts.ready.then(()=>window.print());img.src='logo.jpeg'}
async function save(doPrint){const teacher=P('name').value.trim();if(!teacher||!P('date').value)return alert('اكتب اسم الموظف والتاريخ.');
 if(doPrint&&(!cfg.school||!cfg.boss))return alert('عبّئ بيانات المدرسة أولاً (أعلى الصفحة).');
 const r={id:crypto.randomUUID(),teacher,step:+P('step').value,date:P('date').value,violation:P('v').value,text:P('text').value,year:cfg.year};
 if(mine().some(x=>x.step===r.step)&&!confirm('هذا الإجراء مسجل له هذا العام. تسجيله مرة ثانية؟'))return;
 await req(ps('recs','readwrite').put(r));await reload();toast('تم الحفظ');if(doPrint)print1(r)}
async function reload(){recs=await req(ps('recs').getAll());render()}
const putCfg=()=>req(ps('cfg','readwrite').put(cfg,'cfg'));
const show=()=>['school','region','boss','year'].forEach(k=>P(k).value=cfg[k]);
P('name').onchange=suggest;P('step').onchange=P('v').oninput=fill;P('go').onclick=()=>save(true);P('only').onclick=()=>save(false);
P('save').onclick=async()=>{['school','region','boss','year'].forEach(k=>cfg[k]=P(k).value.trim());await putCfg();suggest();toast('تم الحفظ')};
P('def').onclick=async()=>{const v=P('v').value.trim();cfg.texts[+P('step').value]=v?P('text').value.replaceAll(v,'{م}'):P('text').value;await putCfg();toast('تم اعتماد النص')};
P('ai').onclick=async()=>{const n=P('name').value.trim();let t=P('text').value;if(n)t=t.replaceAll(n,'الموظف');
 const q=`أعد صياغة نص "${STEPS[+P('step').value][0]}" لموظف في مدرسة ابتدائية سعودية بأسلوب رسمي مختصر، دون إضافة وقائع أو مواد نظامية. المخالفة: ${P('v').value}. النص الحالي: ${t}`;
 try{await navigator.clipboard.writeText(q);toast('نُسخ الطلب، الصقه في المحادثة')}catch{prompt('انسخ الطلب:',q)}};
P('exp').onclick=()=>{const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({recs,cfg})],{type:'application/json'}));a.download='ijraat-backup.json';a.click()};
P('imp').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!Array.isArray(j.recs))throw 0;if(!confirm('استعادة النسخة؟'))return;
 for(const r of j.recs)await req(ps('recs','readwrite').put(r));cfg=j.cfg;await putCfg();show();await reload();toast('تمت الاستعادة')}catch{alert('ملف غير صالح')}e.target.value=''};
(async()=>{const o=indexedDB.open('ijraat',1);o.onupgradeneeded=()=>{o.result.createObjectStore('recs',{keyPath:'id'});o.result.createObjectStore('cfg')};pdb=await req(o);
 cfg=await req(ps('cfg').get('cfg'))||cfg;show();const d=new Date();P('date').value=new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);fill();await reload()})();
