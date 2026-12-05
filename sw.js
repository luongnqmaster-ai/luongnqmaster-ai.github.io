/* Service worker – lưu vỏ ứng dụng và các trang đã đọc để dùng offline */
var V='pb-202612050722',SHELL=['/','/thu-vien/','/tung-kinh/','/lich/','/thien/','/tu-dien/','/them/','/da-luu/','/k1/','/k2/','/k3/','/k4/','/muc-luc/','/gioi-thieu/','/gop-y/','/offline/','/tai-ve/','/assets/dl.js','/assets/style.css','/assets/fonts.css','/assets/app.js','/assets/lunar.js','/assets/cal.js','/assets/home.js','/assets/med.js','/assets/dict.js','/data/dhp.json','/manifest.webmanifest','/icons/icon.svg','/icons/icon-192.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return Promise.all(SHELL.map(function(u){return c.add(u).catch(function(){})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V&&k!=='pb-books'&&k!=='pb-pages'}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
function norm(u){var x=new URL(u);x.search='';x.hash='';return x.href}
function fromCache(r){return caches.match(norm(r.url))}
function offlinePage(){return caches.match('/offline/').then(function(x){return x||new Response('<meta charset=utf-8><meta name=viewport content="width=device-width"><p style="font:18px sans-serif;padding:40px">Chưa có mạng và trang này chưa được lưu. <a href="/">Về trang chủ</a></p>',{headers:{'Content-Type':'text/html; charset=utf-8'}})})}
/* mạng chậm hoặc mất: chờ tối đa ms rồi dùng bản đã lưu */
function timeout(p,ms){return new Promise(function(ok,no){var t=setTimeout(function(){no('timeout')},ms);p.then(function(v){clearTimeout(t);ok(v)},function(e){clearTimeout(t);no(e)})})}
self.addEventListener('message',function(e){if(e.data&&e.data.q==='has'){fromCache({url:e.data.u}).then(function(m){e.ports[0].postMessage(!!m)})}});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);if(u.origin!==location.origin)return;
 if(/^\/(pf-|orchid-vong-quay\/)/.test(u.pathname))return;
 if(/\.(woff2|png|svg|css|js|json|webmanifest)$/.test(u.pathname)||/^\/fonts\//.test(u.pathname)){
  e.respondWith(fromCache(r).then(function(m){var f=fetch(r).then(function(res){if(res.ok){var cl=res.clone();caches.open(V).then(function(c){c.put(norm(r.url),cl)})}return res}).catch(function(){return m||Response.error()});return m||f}));return}
 if(r.mode==='navigate'||/\.html$|\/$/.test(u.pathname)){
  var net=fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(function(res){if(res.ok){var cl=res.clone();caches.open('pb-pages').then(function(c){c.put(norm(r.url),cl)})}return res});
  e.respondWith(fromCache(r).then(function(m){
    if(!self.navigator||self.navigator.onLine!==false){return timeout(net,m?2500:8000).catch(function(){return m||net.catch(function(){return offlinePage()})})}
    return m||offlinePage()}).catch(function(){return offlinePage()}));
 }});
