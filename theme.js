/* Farbschema der Uni-App auch auf den Unterseiten (localStorage "unitheme": system|light|dark).
   Im Kopf laden: setzt data-theme sofort, folgt Änderungen aus der App und bringt einen Umschalter mit. */
(function(){
var K='unitheme',root=document.documentElement;
function get(){try{return localStorage.getItem(K)||'system'}catch(e){return 'system'}}
function ap(v){if(v==='light'||v==='dark')root.dataset.theme=v;else delete root.dataset.theme;var b=document.querySelector('.d2-th');if(b)paint(b,v)}
var IC={system:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',light:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',dark:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'};
var NM={system:'System',light:'Hell',dark:'Dunkel'};
function paint(b,v){b.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">'+(IC[v]||IC.system)+'</svg>';b.title='Farbschema: '+(NM[v]||'System')+' (klicken zum Wechseln)';b.setAttribute('aria-label',b.title)}
ap(get());
addEventListener('storage',function(e){if(e.key===K)ap(e.newValue||'system')});
addEventListener('message',function(e){var d=e.data;if(d&&d.t==='unitheme')ap(d.v)});
function btn(){var w=document.querySelector('header.board .wrap');if(!w||window.self!==window.top&&!w)return;var a=w.querySelector('a.back');
 var bar=document.createElement('div');bar.className='d2-bar';var b=document.createElement('button');b.type='button';b.className='d2-th';paint(b,get());
 b.onclick=function(){var o=['system','light','dark'],v=o[(o.indexOf(get())+1)%3];try{localStorage.setItem(K,v)}catch(e){}ap(v)};
 if(a){a.parentNode.insertBefore(bar,a);bar.appendChild(a)}else w.insertBefore(bar,w.firstChild);bar.appendChild(b)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',btn);else btn();
})();
