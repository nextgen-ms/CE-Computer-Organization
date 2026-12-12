/* NextGen Academy — common behaviour: theme, menu, reveal, counters, TOC, progress, quiz */
(function(){
  var root=document.documentElement, KEY='ngx-theme';
  function setTheme(t){root.setAttribute('data-theme',t);try{localStorage.setItem(KEY,t)}catch(e){}}
  var saved=null;try{saved=localStorage.getItem(KEY)}catch(e){}
  root.setAttribute('data-theme',saved||'dark');

  document.addEventListener('DOMContentLoaded',function(){
    var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
    var tb=$('#themeBtn');if(tb)tb.addEventListener('click',function(){setTheme(root.getAttribute('data-theme')==='dark'?'light':'dark')});
    var mb=$('#menuBtn'),nav=$('#nav');
    if(mb&&nav){mb.addEventListener('click',function(){nav.classList.toggle('open')});$$('a',nav).forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open')})})}

    var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
    if(reduce){$$('svg').forEach(function(s){try{s.pauseAnimations()}catch(e){}})}

    var tt=$('#toTop');if(tt)tt.addEventListener('click',function(){window.scrollTo({top:0,behavior:reduce?'auto':'smooth'})});

    /* reveal on scroll */
    var rv=$$('.rv');
    if('IntersectionObserver' in window){
      var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
      rv.forEach(function(el,i){el.style.transitionDelay=(i%4)*70+'ms';io.observe(el)});
    }else rv.forEach(function(el){el.classList.add('in')});

    /* counters */
    $$('[data-count]').forEach(function(el){
      var to=+el.getAttribute('data-count'),done=false;
      function run(){if(done)return;done=true;var t0=performance.now();(function f(t){var p=Math.min((t-t0)/1100,1);el.textContent=Math.round(to*(1-Math.pow(1-p,3)))+(p>=1?(el.getAttribute('data-suf')||''):'');if(p<1)requestAnimationFrame(f)})(t0)}
      if('IntersectionObserver' in window){var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){run();o.disconnect()}});o.observe(el)}else run();
    });

    /* unit page: TOC + scroll-spy + progress */
    var lessons=$$('.lesson'),toc=$('#tocList');
    if(lessons.length&&toc){
      lessons.forEach(function(l){var a=document.createElement('a');a.href='#'+l.id;a.innerHTML='<b>'+l.getAttribute('data-n')+'</b><span>'+l.getAttribute('data-t')+'</span>';toc.appendChild(a)});
      var links=$$('a',toc);
      function spy(){
        var y=window.scrollY+130,cur=0;lessons.forEach(function(l,i){if(l.offsetTop<=y)cur=i});
        links.forEach(function(a,i){a.classList.toggle('on',i===cur)});
        var bar=$('#pbar');if(bar){var h=document.documentElement.scrollHeight-innerHeight;bar.style.width=(h>0?scrollY/h*100:0)+'%'}
      }
      addEventListener('scroll',spy,{passive:true});spy();
    }

  });
})();
