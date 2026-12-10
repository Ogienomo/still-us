/* Unlocks the keepsake's photos and voice in the browser with the key from the code.
   Each photo shows a tiny blurred preview at once, then sharpens when the real one arrives. */
(function(){
  var raw=null;try{raw=sessionStorage.getItem('su_k')}catch(e){}
  if(!raw){location.replace(location.pathname);return}
  var KP=crypto.subtle.importKey('raw',Uint8Array.from(atob(raw),function(c){return c.charCodeAt(0)}),'AES-GCM',false,['decrypt']);
  var cache=new Map();
  function dec(path){
    if(cache.has(path))return cache.get(path);
    var p=fetch('enc/'+path+'.enc').then(function(r){if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(function(buf){
      var b=new Uint8Array(buf);return KP.then(function(k){return crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12))})
    }).then(function(pt){return URL.createObjectURL(new Blob([pt],{type:/\.mp3$/.test(path)?'audio/mpeg':'image/jpeg'}))});
    cache.set(path,p);p.catch(function(){cache.delete(path)});return p}
  window.__ensure=function(el,path){
    path=path||(el.dataset&&el.dataset.enc);
    if(!path)return Promise.resolve(el.currentSrc||el.src);
    el.dataset.want=path;
    return dec(path).then(function(u){if(el.dataset.want===path){el.src=u;el.classList.add('ld')}return u})};
  window.__full=function(path){return path?dec('full/'+path).catch(function(){return null}):Promise.resolve(null)};
  var q=[],active=0;
  function pump(){while(active<4&&q.length){var el=q.shift();if(el.classList.contains('ld'))continue;active++;window.__ensure(el).catch(function(){}).then(function(){active--;pump()})}}
  function start(){
    document.documentElement.classList.add('lq2');
    var LQ=window.__lq||{},els=[].slice.call(document.querySelectorAll('[data-enc]'));
    var near=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){near.unobserve(e.target);var t=e.target._enc||e.target;if(q.indexOf(t)<0)q.push(t);pump()}})},{rootMargin:'1400px 0px'});
    var seen=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){seen.unobserve(e.target);var t=e.target,i=q.indexOf(t);if(i>-1)q.splice(i,1);q.unshift(t);pump()}})},{rootMargin:'120px 0px'});
    var io={observe:function(el){near.observe(el);if(!el._enc)seen.observe(el)}};
    els.forEach(function(el){
      if(el.tagName==='AUDIO'){var box=el.closest('.song')||el.parentElement;box._enc=el;io.observe(box);return}
      var lq=LQ[el.dataset.enc];if(lq&&!el.getAttribute('src'))el.src=lq;
      io.observe(el)});
    pump();
    setTimeout(function(){els.forEach(function(el){if(el.tagName!=='AUDIO'&&!el.classList.contains('ld')&&q.indexOf(el)<0)q.push(el)});pump()},5000)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
