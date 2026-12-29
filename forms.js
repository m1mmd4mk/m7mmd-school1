/* نماذج موحدة: صفحة واحدة دائماً، يصغر المحتوى تلقائياً عند الحاجة */
async function page(date,titleText,parts){
 $('#sheet')?.remove();const s=el('div'),fit=el('div','','fit'),head=el('div','','fh'),img=new Image();s.id='sheet';
 const loaded=new Promise(ok=>{img.onload=img.onerror=ok});img.src='logo.jpeg';
 head.append(el('div',`المملكة العربية السعودية\nوزارة التعليم\nإدارة التعليم بمنطقة ${cfg.region}`),img,el('div',`${cfg.school}\nالتاريخ: ${hijri(date)}`));
 fit.append(head,el('h3',titleText),...parts);s.append(fit);document.body.append(s);
 await loaded;await Promise.all(['400','700'].map(w=>document.fonts.load(w+' 12pt Cairo','اب')));await document.fonts.ready;
 const max=s.clientHeight-2*parseFloat(getComputedStyle(s).paddingTop);let k=1;
 while(fit.offsetHeight*k>max&&k>.08){k*=.95;fit.style.width=100/k+'%';fit.style.transform=`scale(${k})`}
 fit.style.minHeight=max/k+'px';preview(s)}
function preview(s){$('#pv')?.remove();const bar=el('div'),go=el('button','طباعة الآن','main'),no=el('button','إغلاق');bar.id='pv';
 go.onclick=()=>window.print();no.onclick=()=>{bar.remove();s.remove()};bar.append(go,no);document.body.append(bar);if($('#dlg').open)$('#dlg').close();
 s.classList.add('show');s.style.zoom=Math.min(1,(innerWidth-16)/s.offsetWidth)}
const sign=(...list)=>{const d=el('div','','signs');for(const[role,name]of list){const b=el('div','','sg');b.append(el('b',role),el('span','الاسم: '+(name||'............................')),el('span','التوقيع: ........................'));d.append(b)}return d};
print1=r=>page(r.date,title(r.step),[el('div',r.text,'body'),r.step==6?sign(['مدير المدرسة',cfg.boss]):sign(['الموظف',r.teacher],['مدير المدرسة',cfg.boss])]);
printMeet=m=>{const info=el('div','','info'),d=new Date(m.date+'T12:00');
 for(const[k,v]of[['اليوم',d.toLocaleDateString('ar-SA',{weekday:'long'})],['التاريخ',hijri(m.date)],['الساعة',m.time||'..........'],['الموظف',m.name],['الحضور',[m.a&&'وكيل الشؤون التعليمية',m.b&&'وكيل شؤون الطلاب'].filter(Boolean).join('، ')||'..........']]){const x=el('div');x.append(el('b',k),el('span',v));info.append(x)}
 const list=(h,a)=>{const w=el('div'),o=el('ol');w.append(el('h4',h),o);for(let i=0;i<Math.max(3,a.length);i++)o.append(el('li',a[i]||'.'.repeat(60)));return w};
 const who=[['الموظف',m.name]];if(m.a)who.push(['وكيل الشؤون التعليمية']);if(m.b)who.push(['وكيل شؤون الطلاب']);who.push(['مدير المدرسة',cfg.boss]);
 return page(m.date,'محضر اجتماع',[info,list('محاور الاجتماع',m.top),list('التوصيات',m.rec),sign(...who)])};
printCirc=c=>{const t=el('table'),h=t.insertRow(),half=Math.ceil(c.names.length/2);['م','اسم الموظف','التوقيع','م','اسم الموظف','التوقيع'].forEach(x=>h.append(el('th',x)));
 for(let i=0;i<half;i++){const row=t.insertRow();for(const j of[i,half+i]){const n=c.names[j];[n?ar(j+1):'',n||'',''].forEach(v=>row.insertCell().textContent=v)}}
 return page(c.date,c.title,[el('div',c.text,'body'),t,sign(['مدير المدرسة',cfg.boss])])};
