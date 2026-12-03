/* Tàng Kinh Các – mã dùng chung */
(function(){
  var LS={get:function(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
  window.PB={LS:LS};
  var set=LS.get('pb-set',{}), root=document.documentElement;
  function apply(){root.dataset.theme=set.theme||'giay';root.style.setProperty('--fs',(set.fs||19)+'px');if(set.font)root.dataset.font=set.font;else delete root.dataset.font;
    var m=document.querySelector('meta[name=theme-color]');if(m)m.content=set.theme==='dem'?'#17120E':'#7A2E1E'}
  function save(){LS.set('pb-set',set);apply()}
  function toast(t){var el=document.querySelector('.toast');if(!el){el=document.createElement('div');el.className='toast';document.body.appendChild(el)}el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(function(){el.classList.remove('on')},2200)}
  window.PB.toast=toast;
  // service worker
  if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){})})}
  // chọn giao diện ở trang Thêm
  var seg=document.getElementById('themeSeg');
  if(seg){[].forEach.call(seg.children,function(b){if((set.theme||'giay')===b.dataset.th)b.classList.add('on');b.onclick=function(){set.theme=b.dataset.th;save();[].forEach.call(seg.children,function(x){x.classList.toggle('on',x===b)})}})}
  // ----- trình đọc
  var art=document.querySelector('article.reader');
  if(art){
    var book=art.dataset.book, title=art.dataset.title||document.title, url=location.pathname;
    // ghi lịch sử đọc
    var rec=LS.get('pb-rec',[]).filter(function(r){return book?r.b!==book:r.u!==url});
    rec.unshift({u:url,b:book||'',t:title,c:(document.querySelector('.rt')||{}).textContent||'',d:Date.now()});LS.set('pb-rec',rec.slice(0,30));
    if(book){var rd=LS.get('pb-read',{});rd[book]=rd[book]||[];if(art.dataset.ch!==undefined&&rd[book].indexOf(+art.dataset.ch)<0)rd[book].push(+art.dataset.ch);LS.set('pb-read',rd)}
    // vị trí cuộn
    var pos=LS.get('pb-pos',{});
    if(pos[url]&&!location.hash)setTimeout(function(){window.scrollTo(0,pos[url]*(document.documentElement.scrollHeight-innerHeight))},60);
    var bar=document.createElement('div');bar.className='progress';document.body.appendChild(bar);
    var tm;window.addEventListener('scroll',function(){var h=document.documentElement.scrollHeight-innerHeight;var p=h>0?scrollY/h:0;bar.style.width=(p*100)+'%';clearTimeout(tm);tm=setTimeout(function(){pos=LS.get('pb-pos',{});pos[url]=p;var ks=Object.keys(pos);if(ks.length>400)delete pos[ks[0]];LS.set('pb-pos',pos)},300)},{passive:true});
    // đánh dấu
    var bm=document.getElementById('btnMark');
    function isBm(){return LS.get('pb-bm',[]).some(function(x){return x.u===url})}
    if(bm){bm.classList.toggle('on',isBm());bm.onclick=function(){var l=LS.get('pb-bm',[]);if(isBm()){l=l.filter(function(x){return x.u!==url});toast('Đã bỏ đánh dấu')}else{l.unshift({u:url,t:title,c:(document.querySelector('.rt')||{}).textContent||'',d:Date.now()});toast('Đã đánh dấu – xem ở mục Thêm › Đã lưu')}LS.set('pb-bm',l);bm.classList.toggle('on',isBm())}}
    // bảng cỡ chữ
    var bt=document.getElementById('btnText');
    if(bt){var sc=document.createElement('div');sc.className='scrim';var sh=document.createElement('div');sh.className='sheet';
      sh.innerHTML='<div class="grab"></div><h3>Cỡ chữ & giao diện</h3><div class="fsrow"><span style="font-size:14px">A</span><input type="range" min="15" max="30" step="1" id="fsR"><span style="font-size:24px">A</span></div>'+
      '<div class="lab">Nền</div><div class="seg" id="thS"><button data-v="giay">Giấy</button><button data-v="sang">Sáng</button><button data-v="dem">Đêm</button></div>'+
      '<div class="lab">Kiểu chữ</div><div class="seg" id="fnS"><button data-v="">Có chân</button><button data-v="sans">Không chân</button></div>'+
      '<label class="sw"><input type="checkbox" id="wkL"> Giữ màn hình sáng khi đọc/tụng</label>';
      document.body.appendChild(sc);document.body.appendChild(sh);
      var fsR=sh.querySelector('#fsR');fsR.value=set.fs||19;fsR.oninput=function(){set.fs=+fsR.value;save()};
      function segInit(id,key,def){var s=sh.querySelector(id);[].forEach.call(s.children,function(b){b.classList.toggle('on',(set[key]||def)===b.dataset.v);b.onclick=function(){set[key]=b.dataset.v;save();[].forEach.call(s.children,function(x){x.classList.toggle('on',x===b)})}})}
      segInit('#thS','theme','giay');segInit('#fnS','font','');
      var wl=null,wk=sh.querySelector('#wkL');wk.onchange=function(){if(wk.checked&&navigator.wakeLock){navigator.wakeLock.request('screen').then(function(l){wl=l}).catch(function(){toast('Thiết bị không hỗ trợ giữ màn hình sáng')})}else if(wl){wl.release();wl=null}};
      function open(v){sh.classList.toggle('on',v);sc.classList.toggle('on',v)}
      bt.onclick=function(){open(true)};sc.onclick=function(){open(false)}}
  }
  // ----- mục lục: đánh dấu đã đọc, đọc tiếp, lưu offline
  var rs=document.querySelector('[data-resume]');
  if(rs){var b=rs.dataset.resume,r=LS.get('pb-rec',[]).filter(function(x){return x.b===b})[0];if(r&&r.u!==b){rs.href=r.u;rs.innerHTML='<small>Đọc tiếp</small><b>'+(r.c||'').replace(/</g,'&lt;')+'</b>';rs.className='resume card';rs.hidden=false}
    var rd=LS.get('pb-read',{})[b]||[];[].forEach.call(document.querySelectorAll('.toc a'),function(a,i){if(rd.indexOf(i)>=0)a.classList.add('read')})}
  [].forEach.call(document.querySelectorAll('[data-offline]'),function(btn){
    var base=btn.dataset.offline,n=+btn.dataset.n;var done=LS.get('pb-off',{});if(done[base]){btn.innerHTML='✓ Đã lưu offline'}
    btn.onclick=function(){if(!('caches' in window)){toast('Trình duyệt không hỗ trợ');return}
      var urls=[base];for(var i=0;i<n;i++)urls.push(base+i+'.html');var k=0;btn.disabled=true;
      caches.open('pb-books').then(function(c){(function next(){if(k>=urls.length){done=LS.get('pb-off',{});done[base]=1;LS.set('pb-off',done);btn.innerHTML='✓ Đã lưu offline';btn.disabled=false;toast('Đã lưu '+n+' phần để đọc khi không có mạng');return}
        var batch=urls.slice(k,k+6);k+=6;btn.textContent='Đang lưu '+Math.min(k,urls.length)+'/'+urls.length;Promise.all(batch.map(function(u){return c.add(u).catch(function(){})})).then(next)})()})}});
  // ----- lọc danh mục Kho 1
  var flt=document.getElementById('flt');
  if(flt){var mode='';function run(){var q=flt.value.trim().toLowerCase();[].forEach.call(document.querySelectorAll('details.sec'),function(d){var any=0;[].forEach.call(d.querySelectorAll('li'),function(li){var ok=(!q||li.dataset.q.indexOf(q)>=0)&&(!mode||li.dataset.t===mode);li.classList.toggle('hide',!ok);if(ok)any++});d.classList.toggle('hide',!any);if(q||mode)d.open=any>0&&any<60})}
    flt.oninput=run;[].forEach.call(document.querySelectorAll('.filter .seg button'),function(b){b.onclick=function(){mode=b.dataset.f;[].forEach.call(b.parentNode.children,function(x){x.classList.toggle('on',x===b)});run()}})}
  // ----- trang Đã lưu
  function fill(id,arr,empty){var el=document.getElementById(id);if(!el)return;el.innerHTML=arr.length?arr.map(function(x){return '<li><a href="'+x.u+'"><b>'+(x.c||x.t).replace(/</g,'&lt;')+'</b><small>'+(x.c&&x.c!==x.t?x.t.replace(/</g,'&lt;')+' · ':'')+new Date(x.d).toLocaleDateString('vi-VN')+'</small></a></li>'}).join(''):'<li><a><small>'+empty+'</small></a></li>'}
  fill('bmList',LS.get('pb-bm',[]),'Chưa có đánh dấu. Khi đọc, bấm biểu tượng dải lụa ở trên cùng.');
  fill('recList',LS.get('pb-rec',[]),'Chưa đọc trang nào.');
})();

/* Kho 4: chuyển Song ngữ / Chỉ Hán / Chỉ Việt, nhớ lựa chọn */
document.addEventListener('DOMContentLoaded',function(){
  var art=document.querySelector('.k4');if(!art)return;
  var bm='both';try{bm=localStorage.getItem('bm')||'both'}catch(e){}
  function set(v){art.setAttribute('data-bm',v);document.querySelectorAll('.bimode button').forEach(function(b){b.classList.toggle('on',b.dataset.bm===v)});try{localStorage.setItem('bm',v)}catch(e){}}
  set(bm);document.querySelectorAll('.bimode button').forEach(function(b){b.addEventListener('click',function(){set(b.dataset.bm)})});
});

/* Offline: báo rõ, và chặn mở trang chưa lưu thay vì treo */
(function(){
  var toast=window.PB.toast;
  function bar(){var b=document.getElementById('offbar');if(!navigator.onLine){if(!b){b=document.createElement('div');b.id='offbar';b.textContent='Đang không có mạng – chỉ mở được trang đã đọc hoặc đã lưu';document.body.appendChild(b)}}else if(b){b.remove()}}
  window.addEventListener('online',bar);window.addEventListener('offline',bar);document.addEventListener('DOMContentLoaded',bar);
  function has(u){return new Promise(function(ok){if(!('caches' in window))return ok(true);var x=new URL(u,location.href);x.search='';x.hash='';caches.match(x.href).then(function(m){ok(!!m)}).catch(function(){ok(true)})})}
  document.addEventListener('click',function(e){
    if(navigator.onLine)return;var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target==='_blank')return;
    var x=new URL(a.href,location.href);if(x.origin!==location.origin)return;
    if(x.pathname===location.pathname&&x.hash)return;
    e.preventDefault();has(x.href).then(function(ok){if(ok)location.href=a.href;else toast('Trang này chưa được lưu. Mở lại khi có mạng, hoặc vào Thêm › Tải thư viện về máy.')});
  },true);
})();

/* Mở đúng câu kệ khi đi từ trang chủ (#kc-N): cuộn tới, tô nền nhẹ */
(function(){function go(){var h=location.hash;if(!/^#kc-\d+$/.test(h))return;var el=document.getElementById(h.slice(1));if(!el)return;
  el.scrollIntoView({block:'center'});el.classList.add('hit');setTimeout(function(){el.classList.remove('hit')},4000)}
  window.addEventListener('load',function(){setTimeout(go,50)});window.addEventListener('hashchange',go)})();
