/* Tải trọn kho kinh sách vào bộ nhớ máy để đọc offline */
(function(){
  var LS=PB.LS,toast=PB.toast,stop=false,running=false;
  var C='pb-books',rows=[].slice.call(document.querySelectorAll('li.dl'));
  function fmt(n){return n.toLocaleString('vi-VN')}
  function ui(li,done,n,msg){li.querySelector('.prog i').style.width=(n?done/n*100:0)+'%';li.querySelector('.st').textContent=msg||'';var b=li.querySelector('button');
    if(done>=n){b.textContent='✓ Đã tải';b.disabled=true;li.classList.add('ok')}}
  function key(u){return location.origin+u}
  function count(k,urls){return caches.open(C).then(function(c){return c.keys()}).then(function(ks){var s={};ks.forEach(function(r){s[r.url]=1});return urls.filter(function(u){return s[key(u)]})})}
  var lists={};
  function list(k){return lists[k]?Promise.resolve(lists[k]):fetch('/data/off-'+k+'.json').then(function(r){return r.json()}).then(function(l){return lists[k]=l})}
  function refresh(li){var k=li.dataset.k;return list(k).then(function(urls){return count(k,urls).then(function(have){var d=have.length;ui(li,d,urls.length,d&&d<urls.length?'Đã tải '+fmt(d)+'/'+fmt(urls.length)+' trang':'');return d})}).catch(function(){})}
  function dl(li){
    var k=li.dataset.k;return list(k).then(function(urls){return count(k,urls).then(function(have){
      var hs={};have.forEach(function(u){hs[u]=1});var todo=urls.filter(function(u){return !hs[u]}),done=have.length,n=urls.length,err=0;
      if(!todo.length){ui(li,n,n);return}
      return caches.open(C).then(function(c){var i=0;
        function worker(){if(stop||i>=todo.length)return Promise.resolve();var u=todo[i++];
          return fetch(u,{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return c.put(key(u),r)}).then(function(){done++},function(){err++})
          .then(function(){if(done%10===0||done===n)ui(li,done,n,'Đang tải '+fmt(done)+'/'+fmt(n)+' trang…');return worker()})}
        return Promise.all([worker(),worker(),worker(),worker(),worker(),worker()]).then(function(){
          ui(li,done,n,stop?'Đã tạm dừng ở '+fmt(done)+'/'+fmt(n)+' trang':err?'Còn '+fmt(n-done)+' trang chưa tải được, bấm lại để thử tiếp':'');
          var o=LS.get('pb-off',{});if(done>=n){o['kho-'+k]=1;LS.set('pb-off',o)}})})})})}
  function run(lis){if(running)return;if(!('caches' in window)){toast('Trình duyệt này không hỗ trợ lưu offline');return}
    if(!navigator.onLine){toast('Cần có mạng để tải');return}
    running=true;stop=false;document.getElementById('dlStop').hidden=false;
    if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
    lis.reduce(function(p,li){return p.then(function(){if(!stop)return dl(li)})},Promise.resolve()).then(function(){running=false;document.getElementById('dlStop').hidden=true;quota();if(!stop)toast('Đã tải xong')})}
  rows.forEach(function(li){refresh(li);li.querySelector('button').onclick=function(){run([li])}});
  document.getElementById('dlAll').onclick=function(){run(rows.filter(function(li){return !li.classList.contains('ok')}))};
  document.getElementById('dlStop').onclick=function(){stop=true;toast('Đang dừng…')};
  document.getElementById('dlClear').onclick=function(){if(running){toast('Hãy tạm dừng trước');return}
    caches.delete(C).then(function(){LS.set('pb-off',{});rows.forEach(function(li){li.classList.remove('ok');var b=li.querySelector('button');b.disabled=false;b.textContent='Tải về';ui(li,0,1,'')});quota();toast('Đã xoá kinh sách đã tải')})};
  function quota(){if(navigator.storage&&navigator.storage.estimate)navigator.storage.estimate().then(function(e){document.getElementById('dlQuota').textContent='App đang dùng '+fmt(Math.round(e.usage/1e6))+' MB bộ nhớ máy.'})}
  quota();
})();
