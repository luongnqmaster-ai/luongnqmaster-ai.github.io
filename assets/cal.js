(function(){var LS=PB.LS,today=new Date();today.setHours(0,0,0,0);var cur=new Date(today.getFullYear(),today.getMonth(),1),sel=new Date(today);
var opt=LS.get('pb-calopt',{nam:1,bac:1});var oB=document.getElementById('optBac'),oN=document.getElementById('optNam');oB.checked=!!opt.bac;oN.checked=!!opt.nam;
oB.onchange=oN.onchange=function(){opt={nam:oN.checked?1:0,bac:oB.checked?1:0};LS.set('pb-calopt',opt);draw()};
var TH=['Chủ nhật','Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy'];
function same(a,b){return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate()}
function draw(){var y=cur.getFullYear(),m=cur.getMonth();document.getElementById('calTitle').textContent='Tháng '+(m+1)+' / '+y;
var a=AmLich.info(new Date(y,m,1),opt).L,b=AmLich.info(new Date(y,m+1,0),opt).L;document.getElementById('calSub').textContent='tháng '+a.m+(a.m!==b.m?' – '+b.m:'')+' âm lịch, năm '+AmLich.canchi(b.y);
var g=document.getElementById('calGrid');g.innerHTML='';var start=new Date(y,m,1);var off=(start.getDay()+6)%7;start.setDate(1-off);
for(var i=0;i<42;i++){var d=new Date(start.getFullYear(),start.getMonth(),start.getDate()+i);if(i>=35&&d.getMonth()!==m)break;var I=AmLich.info(d,opt);var bt=document.createElement('button');
bt.className=(d.getMonth()!==m?'out ':'')+(same(d,today)?'td ':'')+(same(d,sel)?'sel ':'');
var ph=I.up?(I.last?'p30':'p'+I.L.d):'';
bt.innerHTML='<span class="s">'+d.getDate()+'</span><span class="l'+(I.L.d===1?' m1':'')+'">'+(I.L.d===1?I.L.d+'/'+I.L.m:I.L.d)+'</span>'+(ph?'<i class="moon '+ph+'"></i>':'')+(I.le?'<i class="petal"></i>':'');bt.setAttribute('aria-label',d.toLocaleDateString('vi-VN'));
(function(dd){bt.onclick=function(){sel=dd;draw();day()}})(d);g.appendChild(bt)}}
function day(){var I=AmLich.info(sel,opt);var el=document.getElementById('calDay');
el.innerHTML='<h2 class="h3">'+TH[sel.getDay()]+', '+sel.getDate()+'/'+(sel.getMonth()+1)+'/'+sel.getFullYear()+'</h2><p class="muted" style="margin:0">Ngày '+I.L.d+' tháng '+I.L.m+(I.L.leap?' nhuận':'')+' năm '+I.cc+', Phật lịch '+I.pl+'</p>'+
(I.ev.length?'<ul class="evs" style="margin-top:8px">'+I.ev.map(function(e){return '<li><div class="tx">'+e.t+(e.g?'<small>'+e.g+'</small>':'')+'</div></li>'}).join('')+'</ul>':'<p class="muted">Không có ngày lễ.</p>')+
(I.up?'<p style="margin:8px 0 0"><a href="/k3/bat-quan-trai-uposatha/">Tìm hiểu ngày Uposatha & Bát quan trai ›</a></p>':'')}
function upcoming(){var ul=document.getElementById('calNext30'),out=[],ics=[];for(var i=0;i<370&&out.length<12;i++){var d=new Date(today.getFullYear(),today.getMonth(),today.getDate()+i),I=AmLich.info(d,opt);
if(I.le||(I.up&&i<45)){out.push('<li><div class="dt"><b>'+d.getDate()+'/'+(d.getMonth()+1)+'</b><small>'+I.L.d+'/'+I.L.m+' ÂL</small></div><div class="tx">'+I.ev.map(function(e){return e.t}).join('<br>')+'<small>'+(i===0?'Hôm nay':i===1?'Ngày mai':i+' ngày nữa')+'</small></div></li>')}}
ul.innerHTML=out.join('')}
function icsDl(){var L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//TangKinhCac//Lich Phat giao//VI','CALSCALE:GREGORIAN','X-WR-CALNAME:Lịch Phật giáo (Tàng Kinh Các)'];
for(var i=0;i<366;i++){var d=new Date(today.getFullYear(),today.getMonth(),today.getDate()+i),I=AmLich.info(d,opt);if(!I.ev.length)continue;var p=function(n){return(n<10?'0':'')+n},ds=d.getFullYear()+p(d.getMonth()+1)+p(d.getDate()),n2=new Date(d.getTime()+864e5),de=n2.getFullYear()+p(n2.getMonth()+1)+p(n2.getDate());
L.push('BEGIN:VEVENT','UID:pb-'+ds+'@tangkinhcac','DTSTAMP:'+ds+'T000000Z','DTSTART;VALUE=DATE:'+ds,'DTEND;VALUE=DATE:'+de,'SUMMARY:'+I.ev.map(function(e){return e.t}).join(' · '),'DESCRIPTION:Âm lịch '+I.L.d+'/'+I.L.m,'BEGIN:VALARM','TRIGGER:-PT3H','ACTION:DISPLAY','DESCRIPTION:Nhắc','END:VALARM','END:VEVENT')}
L.push('END:VCALENDAR');var blob=new Blob([L.join('\r\n')],{type:'text/calendar'});var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='lich-phat-giao.ics';document.body.appendChild(a);a.click();a.remove();PB.toast('Mở tệp vừa tải để thêm vào lịch')}
document.getElementById('calPrev').onclick=function(){cur=new Date(cur.getFullYear(),cur.getMonth()-1,1);draw()};document.getElementById('calNext').onclick=function(){cur=new Date(cur.getFullYear(),cur.getMonth()+1,1);draw()};
document.getElementById('icsBtn').onclick=icsDl;var _d=draw;draw=function(){_d();upcoming()};draw();day()})();
