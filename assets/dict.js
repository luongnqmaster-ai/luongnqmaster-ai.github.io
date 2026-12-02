(function(){var D=[],q=document.getElementById('dq'),res=document.getElementById('dres');
function fold(s){return s.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/[ṃṁ]/g,'m').toLowerCase()}
function esc(s){return s.replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
fetch('/data/dict-pv.json').then(function(r){return r.json()}).then(function(j){D=j.map(function(e){return[e[0],e[1],fold(e[0]),fold(e[1])]});res.innerHTML='<li class="muted">'+D.length.toLocaleString('vi-VN')+' mục từ – gõ để tra.</li>';if(q.value)go()});
function go(){var s=fold(q.value.trim());if(!s){res.innerHTML='';return}var a=[],b=[],c=[];for(var i=0;i<D.length;i++){var e=D[i];if(e[2]===s)a.push(e);else if(e[2].indexOf(s)===0)b.push(e);else if(s.length>2&&e[3].indexOf(s)>=0)c.push(e);if(a.length+b.length>60)break}
var r=a.concat(b,c).slice(0,60);res.innerHTML=r.length?r.map(function(e){return '<li><b>'+esc(e[0])+'</b><p>'+esc(e[1])+'</p></li>'}).join(''):'<li class="muted">Không tìm thấy «'+esc(q.value)+'».</li>'}
var tm;q.oninput=function(){clearTimeout(tm);tm=setTimeout(go,120)}})();
