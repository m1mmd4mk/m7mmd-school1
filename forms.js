/* نماذج موحدة: صفحة واحدة دائماً، يصغر المحتوى تلقائياً عند الحاجة */
let userScale=1;try{userScale=+localStorage.fontScale||1}catch{}
function layout(s){const fit=s.querySelector('.fit'),max=s.querySelector('.fitbox').clientHeight;let k=userScale;
 const apply=()=>{fit.style.width=100/k+'%';fit.style.transform=`scale(${k})`};fit.style.minHeight='';apply();
 while(fit.offsetHeight*k>max&&k>.1){k*=.96;apply()}fit.style.minHeight=max/k+'px'}
async function page(date,titleText,parts){
 $('#sheet')?.remove();const s=el('div'),wrap=el('div','','fitbox'),fit=el('div','','fit'),head=el('div','','fh'),img=new Image();s.id='sheet';
 const loaded=new Promise(ok=>{img.onload=img.onerror=ok});img.src='logo.jpeg';
 head.append(el('div',`المملكة العربية السعودية\nوزارة التعليم\nإدارة التعليم بمنطقة ${cfg.region}`),img,el('div',`${cfg.school}\nالتاريخ: ${hijri(date)}`));
 fit.append(el('h3',titleText),...parts);wrap.append(fit);s.append(head,wrap);document.body.append(s);
 await loaded;await Promise.all(['400','700'].map(w=>document.fonts.load(w+' 12pt Cairo','اب')));await document.fonts.ready;
 await Promise.all([...s.querySelectorAll('img')].map(i=>i.decode().catch(()=>{})));layout(s);preview(s)}
function preview(s){$('#pv')?.remove();const bar=el('div'),go=el('button','جارٍ تجهيز PDF…','main'),no=el('button','إغلاق');bar.id='pv';go.disabled=true;
 no.onclick=()=>{bar.remove();s.remove()};bar.append(go,no);document.body.append(bar);if($('#dlg').open)$('#dlg').close();
 s.classList.add('show');s.style.zoom=Math.min(1,(innerWidth-16)/s.offsetWidth);let turn=0;
 const build=()=>{const mine=++turn;go.disabled=true;go.textContent='جارٍ تجهيز PDF…';makePdf(s).then(file=>{if(mine!==turn)return;
  const share=navigator.canShare?.({files:[file]})&&/iPhone|iPad|Android/.test(navigator.userAgent);
  const save=async()=>{if(share){try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')alert('تعذرت المشاركة: '+e.message)}}else{const a=el('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click()}};
  go.disabled=false;go.textContent='تصدير PDF';go.onclick=save;if(autoPdf&&!share)save()}).catch(e=>{go.textContent='تعذر تجهيز PDF';alert(e.message)})};
 for(const[t,by]of[['أ−',1/1.08],['أ+',1.08]]){const b=el('button',t);b.onclick=()=>{userScale=Math.min(1.8,Math.max(.6,userScale*by));try{localStorage.fontScale=userScale}catch{}layout(s);build()};bar.insertBefore(b,go)}
 build()}
async function makePdf(s){const c=await html2canvas(s,{scale:2.5,backgroundColor:'#fff',onclone:d=>{Object.assign(d.querySelector('#sheet').style,{zoom:1,position:'absolute',top:0,left:0,right:'auto',margin:0})}});
 const pdf=new jspdf.jsPDF({unit:'mm',format:'a4'});pdf.addImage(c.toDataURL('image/jpeg',.95),'JPEG',10,9,190,278);
 return new File([pdf.output('blob')],`نموذج-${new Date().toLocaleDateString('en-CA')}.pdf`,{type:'application/pdf'})}
const bossLine=()=>{const d=el('div','مدير المدرسة : '+cfg.boss,'boss'),i=window.sigImg?.();if(i)d.append(i);return d};
const sign=(...list)=>{const d=el('div','','signs');for(const[role,name]of list){const b=el('div','','sg');b.append(el('b',role),el('span','الاسم: '+(name||'............................')),el('span','التوقيع: ........................'));if(role==='مدير المدرسة'){const i=window.sigImg?.();if(i)b.append(i)}d.append(b)}return d};
print1=r=>page(r.date,title(r.step),[...(r.step===0?[el('div','اسم الموظف: '+r.teacher,'who')]:[]),el('div',r.text,'body'),r.step==6||r.step===0?sign(['مدير المدرسة',cfg.boss]):sign(['الموظف',r.teacher],['مدير المدرسة',cfg.boss])]);
printMeet=m=>{const info=el('div','','info'),d=new Date(m.date+'T12:00');
 for(const[k,v]of[['اليوم',d.toLocaleDateString('ar-SA',{weekday:'long'})],['التاريخ',hijri(m.date)],['الساعة',m.time||'..........'],['الموظف',m.name],['الحضور',[m.a&&'وكيل الشؤون التعليمية',m.b&&'وكيل شؤون الطلاب'].filter(Boolean).join('، ')||'..........']]){const x=el('div');x.append(el('b',k),el('span',v));info.append(x)}
 const list=(h,a)=>{const w=el('div');w.append(el('h4',h));for(let i=0;i<Math.max(3,a.length);i++)w.append(el('div',ar(i+1)+'- '+(a[i]||'.'.repeat(60)),'li'));return w};
 const who=[['الموظف',m.name]];if(m.a)who.push(['وكيل الشؤون التعليمية']);if(m.b)who.push(['وكيل شؤون الطلاب']);who.push(['مدير المدرسة',cfg.boss]);
 return page(m.date,'محضر اجتماع مع موظف',[info,list('محاور الاجتماع',m.top),list('التوصيات',m.rec),sign(...who)])};
printCirc=c=>{const t=el('table'),h=t.insertRow(),half=Math.ceil(c.names.length/2);['م','اسم الموظف','التوقيع','م','اسم الموظف','التوقيع'].forEach(x=>h.append(el('th',x)));
 for(let i=0;i<half;i++){const row=t.insertRow();for(const j of[i,half+i]){const n=c.names[j];[n?ar(j+1):'',n||'',''].forEach(v=>row.insertCell().textContent=v)}}
 return page(c.date,c.title,[el('div',c.text,'body'),t,bossLine()])};
