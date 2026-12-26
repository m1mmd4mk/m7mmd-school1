pdfjsLib.GlobalWorkerOptions.workerSrc='lib/pdf.worker.min.js';
const $=s=>document.querySelector(s);
const SYN='تأخر, تأخير\nغياب, غائب, تغيب\nمعلم, معلمين, معلمون\nطالب, طلاب, طلبة\nمخالفة, مخالفات\nاختبار, اختبارات, تقويم';
let db,docs=[],syn=SYN;
const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const store=(n,m='readonly')=>db.transaction(n,m).objectStore(n);
const el=(t,text,cls)=>{const e=document.createElement(t);if(text)e.textContent=text;if(cls)e.className=cls;return e};
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(t.h);t.h=setTimeout(()=>t.style.display='none',3000)}

/* توحيد الكتابة مع خريطة تربط كل حرف بموضعه الأصلي */
function norm(s){let out='',map=[];for(let i=0;i<s.length;i++){
 for(let c of s[i].normalize('NFKC').toLowerCase()){
  if(/[\u064B-\u065F\u0670\u0640\u200C-\u200F]/.test(c))continue;
  c=c.replace(/[أإآٱ]/,'ا').replace('ى','ي').replace('ة','ه').replace('ؤ','و').replace('ئ','ي').replace(/[٠-٩]/,d=>d.charCodeAt(0)-1632);
  if(/\s/.test(c)){c=' ';if(out.endsWith(' '))continue}
  out+=c;map.push(i)}}
 return{out,map}}
const STOP=new Set('ما ماذا هو هي هل في من على عن الى كيف متى كم اذا او ثم مع التي الذي حكم'.split(' '));
const stem=w=>w.replace(/^(وال|بال|فال|كال|ال|لل)(?=..)/,'');
function groups(q){const sy=syn.split('\n').map(l=>l.split(/[,،]/).map(w=>stem(norm(w.trim()).out)).filter(Boolean));
 return norm(q).out.split(/[^\p{L}\p{N}]+/u).filter(w=>w.length>1&&!STOP.has(w)).map(stem).map(w=>[...new Set([w,...(sy.find(g=>g.includes(w))||[])])])}

function search(){const box=$('#results');box.textContent='';
 if(!docs.length){box.append(el('p','المكتبة فارغة. أضف أول لائحة من تبويب «الملفات».'));return}
 const bad=docs.filter(d=>d.empty);if(bad.length)box.append(el('p','تنبيه: صفحات لم يشملها البحث (مصورة أو بلا نص): '+bad.map(d=>`${d.title} (${d.empty})`).join('، '),'warn'));
 const g=groups($('#q').value);if(!g.length)return;const any=$('#any').checked;let total=0;const found=[];
 for(const d of [...docs].sort((a,b)=>(b.date||'').localeCompare(a.date||''))){
  d.pages.forEach((text,p)=>{const n=norm(text);const has=g.map(x=>x.some(w=>n.out.includes(w)));
   if(any?!has.some(Boolean):!has.every(Boolean))return;
   const hits=[];g.flat().forEach(w=>{for(let i=n.out.indexOf(w);i>-1;i=n.out.indexOf(w,i+1))hits.push([n.map[i],n.map[i+w.length-1]+1])});
   hits.sort((a,b)=>a[0]-b[0]);total++;found.push({d,p,text,hits})})}
 box.append(el('p',total?`عدد المواضع المطابقة: ${total} ${d0()}`:'لم أجد نصاً يجمع كل الكلمات. جرّب خيار «أي كلمة» أو كلمات أقل.'));
 for(const f of found){const a=el('article');a.append(el('b',f.d.title),el('small',[place(f.d,f.p),f.d.cat,f.d.date].filter(Boolean).join('، ')));
  const win=[];for(const[s,e]of f.hits){const x=Math.max(0,s-150),y=Math.min(f.text.length,e+200),l=win.at(-1);if(l&&x<=l[1])l[1]=Math.max(l[1],y);else win.push([x,y])}
  for(const[x,y]of win){const para=el('p');paint(para,f.text,f.hits,x,y);a.append(para)}
  const b=el('button','عرض النص كاملاً');b.onclick=()=>{const h=el('div');paint(h,f.text,f.hits,0,f.text.length);$('#dbody').replaceChildren(el('b',f.d.title+'، '+place(f.d,f.p)),h);$('#dlg').showModal()};a.append(b);if(f.d.paged&&f.d.file){const v=el('button','صورة الصفحة الأصلية','main');v.onclick=()=>showPage(f.d,f.p);a.append(v)}box.append(a)}}
const d0=()=>'(كل النتائج معروضة، الأحدث تاريخاً أولاً)';
const place=(d,p)=>d.paged?'صفحة '+(p+1):'المستند كاملاً';
function paint(node,t,hits,x,y){let at=x;for(const[s,e]of hits){if(e<=at||s>=y)continue;const from=Math.max(s,at);node.append(t.slice(at,from),el('mark',t.slice(from,Math.min(e,y))));at=Math.min(e,y)}node.append(t.slice(at,y))}

async function read(file){const ext=file.name.split('.').pop().toLowerCase();
 if(ext==='txt')return{pages:[await file.text()]};
 if(ext==='docx')return{pages:[(await mammoth.extractRawText({arrayBuffer:await file.arrayBuffer()})).value]};
 if(ext!=='pdf')throw Error('نوع غير مدعوم');
 const pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise,pages=[];
 for(let i=1;i<=pdf.numPages;i++){const c=await(await pdf.getPage(i)).getTextContent();let s='',prev;
  for(const it of c.items){if(prev&&it.str){const a=prev.transform[4],b=it.transform[4],gap=Math.max(b-(a+prev.width),a-(b+it.width));
     if(Math.abs(it.transform[5]-prev.transform[5])>3)s+='\n';else if(gap>1.5)s+=' '}
   s+=it.str;if(it.str)prev=it}
  pages.push(s.normalize('NFKC'))}
 return{pages,paged:true}}

function list(){const box=$('#list');box.textContent='';
 for(const d of docs){const a=el('article');a.append(el('b',d.title),el('small',[d.cat,d.date,d.paged?d.pages.length+' صفحة':''].filter(Boolean).join('، ')));
  if(d.empty)a.append(el('p',d.empty===d.pages.length?'لم أستطع قراءة أي نص من هذا الملف (غالباً مصوّر).':`${d.empty} صفحة بلا نص مقروء.`,'warn'));
  if(d.file&&d.paged){const r=el('button',d.ocr?'أعيد قراءته ضوئياً ✓':'تحسين القراءة (ضوئياً)');r.onclick=()=>ocr(d,r);a.append(r,' ')}
  if(d.file){const o=el('button','فتح الأصل');o.onclick=()=>{const l=el('a');l.href=URL.createObjectURL(d.file);l.download=d.name;l.click()};a.append(o,' ')}
  const x=el('button','حذف');x.onclick=async()=>{if(!confirm(`حذف «${d.title}» من المكتبة؟`))return;await req(store('docs','readwrite').delete(d.id));await load();toast('تم الحذف')};a.append(x);box.append(a)}}
const openPdf=async f=>pdfjsLib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise;
async function draw(pdf,n,scale){const page=await pdf.getPage(n),vp=page.getViewport({scale}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;
 await page.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;return c}
async function showPage(d,p){try{toast('جارٍ عرض الصفحة');const c=await draw(await openPdf(d.file),p+1,2);c.style.width='100%';$('#dbody').replaceChildren(el('b',d.title+'، صفحة '+(p+1)),c);$('#dlg').showModal()}catch(e){alert('تعذر عرض الصفحة: '+e.message)}}
let busy=false;
async function ocr(d,btn){if(busy)return alert('انتظر حتى تنتهي القراءة الحالية.');
 if(!confirm('القراءة الضوئية قد تأخذ عدة دقائق (الأفضل على الكمبيوتر). أبقِ الصفحة مفتوحة. متابعة؟'))return;
 busy=true;btn.disabled=true;let w;const url=x=>new URL(x,location.href).href;
 try{btn.textContent='جارٍ التجهيز…';
  if(!window.Tesseract)await new Promise((ok,no)=>{const t=el('script');t.src='ocr/tesseract.min.js';t.onload=ok;t.onerror=()=>no(Error('تعذر تحميل أداة القراءة، تأكد من مجلد ocr'));document.head.append(t)});
  w=await Tesseract.createWorker('ara',1,{workerPath:url('ocr/worker.min.js'),corePath:url('ocr'),langPath:url('ocr')});
  const pdf=await openPdf(d.file),pages=[];
  for(let i=1;i<=pdf.numPages;i++){btn.textContent=`قراءة صفحة ${i} من ${pdf.numPages}`;const c=await draw(pdf,i,2.5);pages.push((await w.recognize(c)).data.text);c.width=0}
  Object.assign(d,{pages,ocr:true,empty:pages.filter(t=>t.trim().length<20).length});
  await req(store('docs','readwrite').put(d));toast('تم تحسين القراءة');await load()}
 catch(e){alert('تعذرت القراءة: '+(e.message||e));btn.disabled=false;btn.textContent='تحسين القراءة (ضوئياً)'}
 finally{busy=false;w?.terminate()}}
async function load(){docs=await req(store('docs').getAll());list();search()}

$('#add').onsubmit=async e=>{e.preventDefault();for(const f of $('#file').files){try{toast('جارٍ قراءة '+f.name);const r=await read(f);
   await req(store('docs','readwrite').put({id:crypto.randomUUID(),title:f.name.replace(/\.\w+$/,''),name:f.name,cat:$('#cat').value,date:$('#date').value,file:f,empty:r.pages.filter(p=>p.trim().length<20).length,...r}));toast('تم الحفظ')}
  catch(err){alert('تعذرت إضافة '+f.name+': '+err.message)}}
 e.target.reset();load()};
$('#q').oninput=$('#any').onchange=search;$('#close').onclick=()=>$('#dlg').close();
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('section').forEach(s=>s.hidden=s.id!==b.dataset.v)});
$('#saveSyn').onclick=async()=>{syn=$('#syn').value;await req(store('set','readwrite').put(syn,'syn'));search();toast('تم الحفظ')};
$('#exp').onclick=()=>{const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({syn,docs:docs.map(({file,...d})=>d)})],{type:'application/json'}));a.download='lawaeh-backup.json';a.click()};
$('#imp').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!Array.isArray(j.docs))throw 0;
  if(!confirm('ستضاف ملفات النسخة وتستبدل المرادفات. متابعة؟'))return;
  for(const d of j.docs){const old=docs.find(x=>x.id===d.id);await req(store('docs','readwrite').put({...d,file:old?.file}))}
  syn=$('#syn').value=j.syn||SYN;await req(store('set','readwrite').put(syn,'syn'));await load();toast('تمت الاستعادة')}catch{alert('ملف النسخة غير صالح')}e.target.value=''};

(async()=>{const o=indexedDB.open('lawaeh',1);o.onupgradeneeded=()=>{const d=o.result;d.createObjectStore('docs',{keyPath:'id'}).put({id:'demo',title:'مثال تجريبي (ليس لائحة رسمية)',cat:'تجربة',date:'',empty:0,pages:['هذا نص وهمي للتجربة فقط. عند تأخر المعلم عن الحصة يسجل ذلك في السجل. يمكنك حذف هذا المثال.']});d.createObjectStore('set')};
 db=await req(o);syn=await req(store('set').get('syn'))||SYN;$('#syn').value=syn;await load();
 navigator.storage?.persist?.();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js')})();
