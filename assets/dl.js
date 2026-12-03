/* Tải trọn kho kinh sách vào bộ nhớ máy để đọc offline.
   Trạng thái mỗi kho: idle → queued → running → done | paused | error */
(function(){
  var LS=PB.LS,toast=PB.toast,C='pb-books';
  var rows=[].slice.call(document.querySelectorAll('li.dl'));
  var btnAll=document.getElementById('dlAll'),btnStop=document.getElementById('dlStop'),btnClear=document.getElementById('dlClear');
  var queue=[],current=null,stopReq=false,lock=null,lists={};
  function fmt(n){return n.toLocaleString('vi-VN')}
  function name(li){return li.querySelector('b').textContent}
  function key(u){return location.origin+u}
  function list(k){return lists[k]?Promise.resolve(lists[k]):fetch('/data/off-'+k+'.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(l){return lists[k]=l})}
  function have(urls){return caches.open(C).then(function(c){return c.keys()}).then(function(ks){var s={};ks.forEach(function(r){s[r.url]=1});return urls.filter(function(u){return s[key(u)]})})}

  /* ---- giao diện từng kho */
  function set(li,state,done,n,msg){
    li.dataset.state=state;var b=li.querySelector('button');
    if(n)li.querySelector('.prog i').style.width=(done/n*100)+'%';
    var label={idle:'Tải về',queued:'Chờ tải',running:'Đang tải…',paused:'Tải tiếp',error:'Thử lại',done:'✓ Đã tải'}[state];
    b.textContent=label;b.disabled=(state==='done');b.classList.toggle('pri',state==='paused'||state==='error');
    li.classList.toggle('ok',state==='done');li.classList.toggle('busy',state==='running'||state==='queued');
    li.querySelector('.st').textContent=msg||'';
  }
  function busy(){return !!current||queue.length>0}
  function bar(){btnStop.hidden=!busy();btnAll.disabled=busy();btnAll.textContent=busy()?'Đang tải…':'Tải tất cả';btnClear.disabled=busy()}

  function refresh(li){return list(li.dataset.k).then(function(urls){return have(urls).then(function(h){var d=h.length,n=urls.length;
    if(d>=n)set(li,'done',n,n);else if(d)set(li,'paused',d,n,'Đã tải '+fmt(d)+'/'+fmt(n)+' trang – bấm «Tải tiếp»');else set(li,'idle',0,n)})}).catch(function(){})}

  /* ---- hàng đợi */
  function enqueue(li){
    if(li.dataset.state==='done'){toast(name(li)+' đã tải xong rồi');return}
    if(current===li){toast('Đang tải '+name(li)+', vui lòng chờ…');return}
    if(queue.indexOf(li)>=0){toast(name(li)+' đã nằm trong hàng chờ, vui lòng chờ…');return}
    if(!('caches' in window)){toast('Trình duyệt này không hỗ trợ lưu offline');return}
    if(!navigator.onLine){toast('Cần có mạng để tải');return}
    if(current){queue.push(li);set(li,'queued',0,0,'Sẽ tải sau khi xong '+name(current));toast('Đang tải '+name(current)+'. '+name(li)+' sẽ tự tải tiếp theo, vui lòng chờ…');bar();return}
    queue.push(li);next();
  }
  function next(){
    if(stopReq||!queue.length){current=null;stopReq=false;release();bar();quota();return}
    current=queue.shift();bar();keepAwake();
    if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
    run(current).then(next,next);
  }
  function run(li){
    var k=li.dataset.k;set(li,'running',0,0,'Đang chuẩn bị…');
    return list(k).then(function(urls){return have(urls).then(function(h){
      var hs={};h.forEach(function(u){hs[u]=1});var todo=urls.filter(function(u){return !hs[u]}),n=urls.length,done=h.length,err=0,i=0;
      if(!todo.length){set(li,'done',n,n);return}
      set(li,'running',done,n,'Đang tải '+fmt(done)+'/'+fmt(n)+' trang…');
      return caches.open(C).then(function(c){
        function worker(){if(stopReq||i>=todo.length||(!navigator.onLine))return Promise.resolve();var u=todo[i++];
          return fetch(u,{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return c.put(key(u),r)}).then(function(){done++},function(e){err++;if(e&&e.name==='QuotaExceededError')stopReq='quota'})
          .then(function(){if(done%10===0)set(li,'running',done,n,'Đang tải '+fmt(done)+'/'+fmt(n)+' trang…');return worker()})}
        return Promise.all([worker(),worker(),worker(),worker(),worker(),worker()]).then(function(){
          if(done>=n){set(li,'done',n,n);var o=LS.get('pb-off',{});o['kho-'+k]=1;LS.set('pb-off',o);toast('Đã tải xong '+name(li));return}
          if(stopReq==='quota'){set(li,'error',done,n,'Máy hết bộ nhớ. Hãy giải phóng bộ nhớ rồi bấm «Thử lại».');queue.forEach(function(q){refresh(q)});queue=[];return}
          if(stopReq){set(li,'paused',done,n,'Đã tạm dừng ở '+fmt(done)+'/'+fmt(n)+' trang');return}
          if(!navigator.onLine){set(li,'error',done,n,'Mất mạng ở '+fmt(done)+'/'+fmt(n)+' trang. Có mạng lại hãy bấm «Thử lại».');return}
          set(li,'error',done,n,'Còn '+fmt(n-done)+' trang chưa tải được. Bấm «Thử lại» để tải tiếp.');
        })})})}).catch(function(){set(li,'error',0,0,'Không lấy được danh sách trang. Kiểm tra mạng rồi bấm «Thử lại».')});
  }
  function stop(){if(!busy())return;stopReq=true;queue.forEach(function(q){refresh(q)});queue=[];btnStop.disabled=true;toast('Đang dừng sau các trang đang tải dở…');
    var t=setInterval(function(){if(!current){clearInterval(t);btnStop.disabled=false;bar()}},300)}

  /* ---- giữ màn hình sáng khi tải, nhắc khi rời trang */
  function keepAwake(){if(!lock&&navigator.wakeLock&&navigator.wakeLock.request)navigator.wakeLock.request('screen').then(function(l){lock=l}).catch(function(){})}
  function release(){if(lock){lock.release().catch(function(){});lock=null}}
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&busy()){lock=null;keepAwake()}});
  window.addEventListener('beforeunload',function(e){if(busy()){e.preventDefault();e.returnValue=''}});
  window.addEventListener('offline',function(){if(busy())toast('Mất mạng – việc tải sẽ dừng, có mạng lại hãy bấm «Thử lại»')});

  /* ---- nút */
  rows.forEach(function(li){refresh(li);li.querySelector('button').onclick=function(){
    if(li.dataset.state==='running'){toast('Đang tải '+name(li)+', vui lòng chờ…');return}
    enqueue(li)}});
  btnAll.onclick=function(){if(busy()){toast('Đang tải, vui lòng chờ…');return}
    var todo=rows.filter(function(li){return li.dataset.state!=='done'});if(!todo.length){toast('Đã tải đủ cả thư viện');return}
    todo.forEach(function(li,x){if(x)set(li,'queued',0,0,'Chờ tải')});queue=todo.slice();next()};
  btnStop.onclick=stop;
  btnClear.onclick=function(){if(busy()){toast('Đang tải, hãy bấm «Tạm dừng» trước');return}
    caches.delete(C).then(function(){LS.set('pb-off',{});rows.forEach(function(li){li.querySelector('.prog i').style.width='0';refresh(li)});quota();toast('Đã xoá kinh sách đã tải')})};
  function quota(){if(navigator.storage&&navigator.storage.estimate)navigator.storage.estimate().then(function(e){document.getElementById('dlQuota').textContent='App đang dùng '+fmt(Math.round(e.usage/1e6))+' MB bộ nhớ máy'+(e.quota?', còn trống khoảng '+fmt(Math.round((e.quota-e.usage)/1e6))+' MB cho app.':'.')})}
  quota();bar();
})();
