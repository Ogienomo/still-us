/* Decrypts the keepsake's photos and voice in the browser, using the key unlocked by the code. */
(function(){
  var raw=null;try{raw=sessionStorage.getItem('su_k')}catch(e){}
  if(!raw){location.replace(location.pathname);return}
  var bytes=Uint8Array.from(atob(raw),function(c){return c.charCodeAt(0)});
  var KP=crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['decrypt']);
  var cache=new Map();
  function type(p){return /\.mp3$/.test(p)?'audio/mpeg':'image/jpeg'}
  function dec(path){
    if(cache.has(path))return cache.get(path);
    var p=fetch('enc/'+path+'.enc').then(function(r){if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(function(buf){
      var b=new Uint8Array(buf);return KP.then(function(k){return crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12))})
    }).then(function(pt){return URL.createObjectURL(new Blob([pt],{type:type(path)}))});
    cache.set(path,p);p.catch(function(){cache.delete(path)});return p}
  window.__ensure=function(el,path){
    path=path||(el.dataset&&el.dataset.enc);
    if(!path)return Promise.resolve(el.currentSrc||el.src);
    return dec(path).then(function(u){el.src=u;return u})};
  var q=[],active=0;
  function pump(){while(active<4&&q.length){var el=q.shift();if(el.getAttribute('src'))continue;active++;window.__ensure(el).catch(function(){}).then(function(){active--;pump()})}}
  function start(){
    var els=[].slice.call(document.querySelectorAll('[data-enc]'));
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);q.unshift(e.target);pump()}})},{rootMargin:'1000px 0px'});
    els.forEach(function(el){if(el.tagName==='AUDIO')q.push(el);else io.observe(el)});
    pump();
    setTimeout(function(){els.forEach(function(el){if(!el.getAttribute('src')&&q.indexOf(el)<0)q.push(el)});pump()},3000)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
