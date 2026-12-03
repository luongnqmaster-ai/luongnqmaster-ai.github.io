(function(){var LS=PB.LS,now=new Date();
var TH=['Chủ nhật','Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy'];
document.getElementById('tSolar').textContent=TH[now.getDay()]+', '+now.getDate()+' tháng '+(now.getMonth()+1);
var I=AmLich.info(now);document.getElementById('tLunar').textContent=(I.L.d<=10?'Mùng ':'Ngày ')+I.L.d+' tháng '+I.L.m+(I.L.leap?' nhuận':'')+' năm '+I.cc+', Phật lịch '+I.pl;
if(I.ev.length){var t=document.getElementById('tTag');t.textContent=I.ev.map(function(e){return e.t}).join(', ');t.hidden=false}
// ngày lễ sắp tới
for(var i=1;i<60;i++){var d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i),J=AmLich.info(d);if(J.up||J.le){document.getElementById('nextEv').textContent=(J.le?J.ev.filter(function(e){return e.k==='le'})[0].t:'Ngày giới')+(i===1?' vào ngày mai':' sau '+i+' ngày');break}}
// lời Phật hôm nay
fetch('/data/dhp.json').then(function(r){return r.json()}).then(function(V){var day=Math.floor((Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))/864e5);
var hist=[Math.floor(Math.random()*V.length)],pos=0,bq=document.getElementById('vText'),src=document.getElementById('vSrc'),P=document.getElementById('vPrev'),N=document.getElementById('vNext');
function show(k){var v=V[k];bq.classList.add('fade');setTimeout(function(){bq.textContent=v.l.join('\n').replace(/\s*"\s*$/,'');src.innerHTML='Kinh Pháp Cú, kệ '+v.n+(v.ph?', '+v.ph.replace(/^[IVXL]+[.\s-]+/,''):'')+'<br>Hòa thượng Thích Minh Châu dịch – <a class="vlink" href="/k1/u-kinh-tieubo1-tieubo-00/'+(v.c!=null?v.c+'.html#kc-'+v.n:'')+'">đọc câu này trong kinh</a>';bq.classList.remove('fade')},pos||hist.length>1?160:0);P.disabled=false}
function next(){if(pos<hist.length-1){pos++}else{var k;do{k=Math.floor(Math.random()*V.length)}while(hist.indexOf(k)>=0&&hist.length<V.length);hist.push(k);pos=hist.length-1}show(hist[pos])}
function rnd(){var k;do{k=Math.floor(Math.random()*V.length)}while(hist.indexOf(k)>=0&&hist.length<V.length);return k}
function prev(){if(pos>0){pos--}else{hist.unshift(rnd())}show(hist[pos])}
P.hidden=N.hidden=false;P.onclick=prev;N.onclick=next;show(hist[0]);
var b=document.querySelector('#verse .board'),sx=null,sy=null,dx=0,swiping=false;
function tstart(x,y){sx=x;sy=y;dx=0;swiping=false}
function tmove(x,y,e){if(sx===null)return;dx=x-sx;var dy=y-sy;if(!swiping&&Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.2)swiping=true;if(swiping){if(e&&e.cancelable)e.preventDefault();bq.style.transition='none';bq.style.transform='translateX('+dx*0.6+'px)';bq.style.opacity=String(Math.max(.3,1-Math.abs(dx)/300))}}
function tend(){if(sx===null)return;var d=dx;sx=null;bq.style.transition='';bq.style.transform='';bq.style.opacity='';if(swiping&&Math.abs(d)>40){d<0?next():prev()}swiping=false}
b.addEventListener('touchstart',function(e){var t=e.touches[0];tstart(t.clientX,t.clientY)},{passive:true});
b.addEventListener('touchmove',function(e){var t=e.touches[0];tmove(t.clientX,t.clientY,e)},{passive:false});
b.addEventListener('touchend',tend);b.addEventListener('touchcancel',tend);
b.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse'&&!e.target.closest('.vnav'))tstart(e.clientX,e.clientY)});
window.addEventListener('pointermove',function(e){if(e.pointerType==='mouse')tmove(e.clientX,e.clientY)});
window.addEventListener('pointerup',function(e){if(e.pointerType==='mouse')tend()});
}).catch(function(){0});
var r=LS.get('pb-rec',[])[0];if(r){var a=document.getElementById('homeResume');a.href=r.u;a.innerHTML='<small>Sách bạn đang đọc dở'+(r.c&&r.c!==r.t?' – '+r.t.replace(/</g,'&lt;'):'')+'</small><b>'+(r.c||r.t).replace(/</g,'&lt;')+'</b>';a.hidden=false}
var h=now.getHours();})();
