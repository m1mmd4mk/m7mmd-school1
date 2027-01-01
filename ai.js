/* التوليد بالذكاء الاصطناعي. المفتاح يبقى في هذا الجهاز فقط */
const KINDS={let:'الخطابات',tam:'التعاميم',mah:'المحاضر',proc:'الإجراءات'};
let ai={model:'claude-sonnet-5-6',style:{},ex:{}};
const getKey=(k='apiKey')=>{try{return localStorage[k]||''}catch{return''}};
const isG=()=>ai.model.startsWith('gemini');
const saveAi=()=>put(ai,'ai');
const box=el('div');box.innerHTML=`<h2 class="ai-h">الذكاء الاصطناعي</h2><label>مفتاح Claude<input type="password" id="ai_key" autocomplete="off" placeholder="sk-ant-..."></label><label>مفتاح Google (Gemini)<input type="password" id="ai_gkey" autocomplete="off"></label>
<label>النموذج<select id="ai_model"><option value="gemini-3.8-flash">Gemini Flash (مجاني، حد يومي قليل)</option><option value="gemini-3.5-flash-lite">Gemini Flash-Lite (مجاني، حد أكبر)</option><option value="claude-sonnet-5-6">Sonnet (أجود)</option><option value="claude-haiku-5-5">Haiku (أرخص)</option></select></label>
<label>نوع الأسلوب<select id="ai_kind">${Object.entries(KINDS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
<label>أسلوبي وتعليماتي<textarea id="ai_style" rows="3"></textarea></label><label>أمثلة من كتابتي (بدون أسماء)<textarea id="ai_ex" rows="6"></textarea></label><button class="main" id="ai_save">حفظ إعدادات الذكاء</button>`;
$('#set').prepend(box);
const showStyle=()=>{const k=$('#ai_kind').value;$('#ai_style').value=ai.style[k]||'';$('#ai_ex').value=ai.ex[k]||''};
$('#ai_kind').onchange=showStyle;
$('#ai_save').onclick=async()=>{const k=$('#ai_kind').value;ai.model=$('#ai_model').value;ai.style[k]=$('#ai_style').value;ai.ex[k]=$('#ai_ex').value;
 try{localStorage.apiKey=$('#ai_key').value.trim();localStorage.gKey=$('#ai_gkey').value.trim()}catch{}await saveAi();toast('تم الحفظ')};

function mask(text){const names=[...new Set([...window.staffNames(),...recs.map(r=>r.teacher),P('name').value.trim()])].filter(Boolean).sort((a,b)=>b.length-a.length),used=[];
 for(const n of names)if(text.includes(n)){text=text.replaceAll(n,`[موظف${used.length+1}]`);used.push(n)}
 return{text,back:t=>used.reduce((s,n,i)=>s.replaceAll(`[موظف${i+1}]`,n),t)}}
async function google(key,system,user){
 const res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${ai.model}:generateContent`,{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':key},
  body:JSON.stringify({systemInstruction:{parts:[{text:system}]},contents:[{role:'user',parts:[{text:user}]}]})});
 const data=await res.json().catch(()=>({}));
 if(res.status===429)throw Error('وصلت حد الاستخدام المجاني. انتظر دقيقة، وإذا استمر فجرّب Flash-Lite أو انتظر تجدد الحد اليومي.');
 if(!res.ok)throw Error(data.error?.message||'خطأ '+res.status);
 const text=(data.candidates?.[0]?.content?.parts||[]).filter(p=>!p.thought).map(p=>p.text||'').join('').trim();
 if(!text)throw Error('لم يرجع النموذج نصاً، جرّب صياغة أخرى.');return text}
async function ask(kind,prompt){const g=isG(),key=getKey(g?'gKey':'apiKey');if(!key)throw Error('أضف مفتاح '+(g?'Google':'Claude')+' من تبويب الإعدادات.');
 const system=`أنت تساعد مدير مدرسة ابتدائية سعودية في الكتابة الرسمية بالعربية. لا تخترع وقائع أو أسماء أو تواريخ أو أرقام تعاميم أو مواد نظامية. اكتب النص فقط دون ترويسة أو توقيع أو تنسيق Markdown. أبق الرموز مثل [موظف1] كما هي.\nأسلوب المدير: ${ai.style[kind]||'رسمي مختصر'}\nأمثلة من كتابته للأسلوب فقط:\n${ai.ex[kind]||'لا توجد'}`;
 const m=mask(prompt);
 if(g)return m.back(await google(key,mask(system).text,m.text));
 const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
  body:JSON.stringify({model:ai.model,max_tokens:4000,system:mask(system).text,messages:[{role:'user',content:m.text}]})});
 const data=await res.json().catch(()=>({}));
 if(!res.ok)throw Error(res.status===401?'مفتاح API غير صحيح.':data.error?.message||'خطأ '+res.status);
 if(data.stop_reason==='refusal')throw Error('لم يقبل النموذج هذا الطلب، جرّب صياغة أخرى.');
 return m.back(data.content.filter(c=>c.type==='text').map(c=>c.text).join('')).trim()}

function panel(before,kind,get,set,format='',ctx=()=>''){const d=el('div','','ai');d.innerHTML=`<label>وش تبي؟<textarea rows="2" placeholder="مثال: تعميم عن الالتزام بالإشراف. أو: اختصره"></textarea></label>`;
 const ta=d.querySelector('textarea'),out=el('div');
 const btn=(t,f,c)=>{const b=el('button',t,c);b.onclick=f;d.append(b,' ');return b};
 const run=async(count,edit)=>{const want=ta.value.trim();if(!want)return alert('اكتب وش تبي أولاً.');if(edit&&!get().trim())return alert('لا يوجد نص لتعديله.');
  if(isG()&&(kind==='mah'||kind==='proc')&&!confirm('الباقة المجانية من Google قد تستخدم النصوص لتحسين خدماتها. لا ترسل أسماء طلاب أو وقائع حساسة. متابعة؟'))return;
  const bs=d.querySelectorAll('button');bs.forEach(b=>b.disabled=true);toast('جارٍ التوليد…');
  try{const q=`النوع: ${KINDS[kind]}.\n${edit?`عدّل النص التالي حسب الطلب.\nالنص:\n${get()}\n`:''}الطلب: ${want}\n${ctx()}\n${format}\n${count>1?'اكتب 3 صيغ (مختصرة، رسمية مفصلة، لطيفة) وافصل بينها بسطر فيه ### فقط، دون عناوين.':'اكتب صيغة واحدة.'}`;
   const texts=(await ask(kind,q)).split(/^\s*###\s*$/m).map(t=>t.trim()).filter(Boolean);
   out.replaceChildren(...texts.map(t=>{const a=el('article');a.append(el('p',t));const u=el('button','اختيار هذا','main');u.onclick=()=>{set(t);toast('تم وضع النص')};a.append(u);return a}))}
  catch(e){alert(e.message==='Failed to fetch'?'تأكد من الاتصال بالإنترنت.':e.message)}
  bs.forEach(b=>b.disabled=false)};
 btn('ولّد',()=>run(1),'main');btn('3 صيغ',()=>run(3));btn('عدّل النص الحالي',()=>run(1,true));
 btn('احفظ كمثال لأسلوبي',async()=>{const t=get().trim();if(!t)return;ai.ex[kind]=[ai.ex[kind],mask(t).text].filter(Boolean).join('\n---\n').slice(-4000);await saveAi();showStyle();toast('حُفظ المثال')});
 d.append(out);before.before(d)}
const lab=x=>x.closest('label');
$('#p_ai').remove();M('ai').remove();lab(M('sub')).remove();lab(M('paste')).hidden=true;
const history=()=>{const h=mine().filter(r=>r.step<+P('step').value).sort((a,b)=>a.step-b.step);
 return`الإجراء المطلوب: ${STEPS[+P('step').value][0]}. المخالفة: ${P('v').value}.`+(h.length?'\nابنِ على الإجراءات السابقة لنفس الموظف، وأشر إليها بتواريخها، وتدرّج في اللهجة:\n'+h.map(r=>`- ${STEPS[r.step][0]} (${hijri(r.date)}): ${r.text}`).join('\n'):'')};
panel(lab(P('text')),'proc',()=>P('text').value,t=>P('text').value=t,'',history);
P('name').addEventListener('change',()=>{const h=mine().sort((a,b)=>b.step-a.step)[0];if(h?.violation){P('v').value=h.violation;fill()}});
panel(lab(M('top')),'mah',()=>M('top').value||M('rec').value?`المحاور:\n${M('top').value}\nالتوصيات:\n${M('rec').value}`:'',t=>{M('paste').value=t;M('paste').oninput()},'التزم بهذا الشكل لكل صيغة: سطر "المحاور:" ثم 3 أسطر، ثم سطر "التوصيات:" ثم 3 أسطر.');
panel(lab(T('text')),'tam',()=>T('text').value,t=>T('text').value=t);
panel(lab(I('text')),'mah',()=>I('text').value,t=>I('text').value=t);
$('#let').innerHTML='<label>نص الخطاب<textarea id="l_text" rows="12"></textarea></label><button class="main" id="l_copy">نسخ النص إلى Word</button>';
panel(lab($('#l_text')),'let',()=>$('#l_text').value,t=>$('#l_text').value=t);
$('#l_copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#l_text').value);toast('تم النسخ')}catch{$('#l_text').select()}};
window.aiData=()=>ai;
(async()=>{while(!pdb)await new Promise(r=>setTimeout(r,50));ai=await req(ps('cfg').get('ai'))||ai;$('#ai_model').value=ai.model;$('#ai_key').value=getKey();$('#ai_gkey').value=getKey('gKey');showStyle()})();
