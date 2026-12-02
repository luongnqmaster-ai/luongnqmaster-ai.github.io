/* Âm lịch Việt Nam – thuật toán Hồ Ngọc Đức (http://www.informatik.uni-leipzig.de/~duc/amlich/), múi giờ +7 */
(function(){
var PI=Math.PI,TZ=7;function INT(d){return Math.floor(d)}
function jdFromDate(dd,mm,yy){var a=INT((14-mm)/12),y=yy+4800-a,m=mm+12*a-3,jd=dd+INT((153*m+2)/5)+365*y+INT(y/4)-INT(y/100)+INT(y/400)-32045;if(jd<2299161)jd=dd+INT((153*m+2)/5)+365*y+INT(y/4)-32083;return jd}
function jdToDate(jd){var a,b,c;if(jd>2299160){a=jd+32044;b=INT((4*a+3)/146097);c=a-INT((b*146097)/4)}else{b=0;c=jd+32082}var d=INT((4*c+3)/1461),e=c-INT((1461*d)/4),m=INT((5*e+2)/153);return[e-INT((153*m+2)/5)+1,m+3-12*INT(m/10),b*100+d-4800+INT(m/10)]}
function NewMoon(k){var T=k/1236.85,T2=T*T,T3=T2*T,dr=PI/180,Jd1=2415020.75933+29.53058868*k+0.0001178*T2-0.000000155*T3;Jd1+=0.00033*Math.sin((166.56+132.87*T-0.009173*T2)*dr);
var M=359.2242+29.10535608*k-0.0000333*T2-0.00000347*T3,Mpr=306.0253+385.81691806*k+0.0107306*T2+0.00001236*T3,F=21.2964+390.67050646*k-0.0016528*T2-0.00000239*T3;
var C1=(0.1734-0.000393*T)*Math.sin(M*dr)+0.0021*Math.sin(2*dr*M);C1=C1-0.4068*Math.sin(Mpr*dr)+0.0161*Math.sin(dr*2*Mpr);C1=C1-0.0004*Math.sin(dr*3*Mpr);
C1=C1+0.0104*Math.sin(dr*2*F)-0.0051*Math.sin(dr*(M+Mpr));C1=C1-0.0074*Math.sin(dr*(M-Mpr))+0.0004*Math.sin(dr*(2*F+M));C1=C1-0.0004*Math.sin(dr*(2*F-M))-0.0006*Math.sin(dr*(2*F+Mpr));
C1=C1+0.0010*Math.sin(dr*(2*F-Mpr))+0.0005*Math.sin(dr*(2*Mpr+M));var dt;if(T<-11)dt=0.001+0.000839*T+0.0002261*T2-0.00000845*T3-0.000000081*T*T3;else dt=-0.000278+0.000265*T+0.000262*T2;return Jd1+C1-dt}
function SunLongitude(jdn){var T=(jdn-2451545.0)/36525,T2=T*T,dr=PI/180,M=357.52910+35999.05030*T-0.0001559*T2-0.00000048*T*T2,L0=280.46645+36000.76983*T+0.0003032*T2,DL=(1.914600-0.004817*T-0.000014*T2)*Math.sin(dr*M);
DL=DL+(0.019993-0.000101*T)*Math.sin(dr*2*M)+0.000290*Math.sin(dr*3*M);var L=(L0+DL)*dr;L=L-PI*2*(INT(L/(PI*2)));return L}
function getSunLongitude(d,tz){return INT(SunLongitude(d-0.5-tz/24)/PI*6)}
function getNewMoonDay(k,tz){return INT(NewMoon(k)+0.5+tz/24)}
function getLunarMonth11(yy,tz){var off=jdFromDate(31,12,yy)-2415021,k=INT(off/29.530588853),nm=getNewMoonDay(k,tz);if(getSunLongitude(nm,tz)>=9)nm=getNewMoonDay(k-1,tz);return nm}
function getLeapMonthOffset(a11,tz){var k=INT((a11-2415021.076998695)/29.530588853+0.5),last,i=1,arc=getSunLongitude(getNewMoonDay(k+i,tz),tz);do{last=arc;i++;arc=getSunLongitude(getNewMoonDay(k+i,tz),tz)}while(arc!=last&&i<14);return i-1}
function s2l(dd,mm,yy){var tz=TZ,dn=jdFromDate(dd,mm,yy),k=INT((dn-2415021.076998695)/29.530588853),ms=getNewMoonDay(k+1,tz);if(ms>dn)ms=getNewMoonDay(k,tz);
var a11=getLunarMonth11(yy,tz),b11=a11,ly;if(a11>=ms){ly=yy;a11=getLunarMonth11(yy-1,tz)}else{ly=yy+1;b11=getLunarMonth11(yy+1,tz)}
var ld=dn-ms+1,diff=INT((ms-a11)/29),leap=0,lm=diff+11;if(b11-a11>365){var lmd=getLeapMonthOffset(a11,tz);if(diff>=lmd){lm=diff+10;if(diff==lmd)leap=1}}
if(lm>12)lm-=12;if(lm>=11&&diff<4)ly-=1;return{d:ld,m:lm,y:ly,leap:leap,jd:dn}}
var CAN=['Giáp','Ất','Bính','Đinh','Mậu','Kỷ','Canh','Tân','Nhâm','Quý'],CHI=['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
function canchi(y){return CAN[(y+6)%10]+' '+CHI[(y+8)%12]}
var NAM=[[1,15,'Lễ Māgha Pūjā – Đại hội chư Thánh Tăng'],[4,15,'Đại lễ Phật đản – Vesākha (Tam Hợp)'],[6,15,'Lễ Āsāḷha – Chuyển Pháp Luân'],[6,16,'Chư Tăng Nam truyền nhập hạ'],[9,15,'Lễ Tự Tứ (Pavāraṇā) – xuất hạ']];
var BAC=[[1,1,'Vía Đức Di Lặc'],[1,15,'Rằm Thượng nguyên'],[2,8,'Đức Phật xuất gia'],[2,15,'Đức Phật nhập Niết-bàn'],[2,19,'Vía Quán Thế Âm đản sinh'],[2,21,'Vía Phổ Hiền Bồ-tát'],[4,4,'Vía Văn Thù Bồ-tát'],[4,8,'Phật đản (truyền thống Bắc tông)'],[4,15,'Đại lễ Phật đản'],[6,19,'Vía Quán Thế Âm thành đạo'],[7,13,'Vía Đại Thế Chí Bồ-tát'],[7,15,'Lễ Vu Lan báo hiếu'],[7,30,'Vía Địa Tạng Bồ-tát'],[9,19,'Vía Quán Thế Âm xuất gia'],[9,30,'Vía Dược Sư Phật'],[11,17,'Vía Đức Phật A Di Đà'],[12,8,'Đức Phật thành đạo']];
function info(date,opt){opt=opt||{nam:1,bac:1};var L=s2l(date.getDate(),date.getMonth()+1,date.getFullYear());var nx=new Date(date.getFullYear(),date.getMonth(),date.getDate()+1),L2=s2l(nx.getDate(),nx.getMonth()+1,nx.getFullYear());
var last=L2.d===1;var ev=[];var up=(L.d===8||L.d===15||L.d===23||last);if(up)ev.push({t:'Ngày giới Uposatha'+(L.d===15?' (rằm)':last?' (cuối tháng)':''),k:'up'});
if(!L.leap){if(opt.nam)NAM.forEach(function(e){if(e[0]===L.m&&e[1]===L.d)ev.push({t:e[2],k:'le',g:'Nam truyền'})});
if(opt.bac)BAC.forEach(function(e){if(e[0]===L.m&&(e[1]===L.d||(e[1]===30&&last&&L.d===29)))ev.push({t:e[2],k:'le',g:'Bắc truyền'})})}
if(opt.bac&&!opt.nam){}var seen={};ev=ev.filter(function(e){var k=e.t.indexOf('Đại lễ Phật đản')===0?'pd':e.t;if(seen[k])return false;seen[k]=1;return true});
var pl=L.y+((L.m>4||(L.m===4&&L.d>=15))?544:543);
return{L:L,last:last,up:up,ev:ev,le:ev.some(function(e){return e.k==='le'}),cc:canchi(L.y),pl:pl}}
window.AmLich={s2l:s2l,info:info,canchi:canchi,jdToDate:jdToDate};
})();
