/* NextGen Academy — interactive widgets (unit pages only) */
(function(){
  var W={};
  function q(el,s){return el.querySelector(s)}
  function qa(el,s){return Array.prototype.slice.call(el.querySelectorAll(s))}
  function num(el,n,d){var x=parseFloat((q(el,'[name='+n+']')||{}).value);return isNaN(x)?d:x}
  function bind(el,fn){qa(el,'input,select').forEach(function(i){i.addEventListener('input',fn);i.addEventListener('change',fn)});fn()}
  function pad(s,n){s=String(s);while(s.length<n)s='0'+s;return s}
  function fix(x,d){return (+x).toFixed(d).replace(/\.?0+$/,'')}

  /* ---------- Unit 1 ---------- */
  W.perf=function(el){var o=q(el,'.out');bind(el,function(){
    var ic=num(el,'ic',1000),cpi=num(el,'cpi',2),g=num(el,'ghz',2);
    var t=ic*1e6*cpi/(g*1e9);
    o.innerHTML='Clock cycles = IC × CPI = <b>'+fix(ic*cpi,2)+' M</b><br>CPU Time = Cycles ÷ Clock Rate = <b>'+fix(t*1000,3)+' ms</b><br>MIPS ≈ <b>'+fix(g*1000/cpi,1)+'</b>';
  })};
  W.amdahl=function(el){var o=q(el,'.out'),pv=q(el,'[data-v=p]'),sv=q(el,'[data-v=s]');bind(el,function(){
    var p=num(el,'p',60)/100,s=num(el,'s',10);pv.textContent=Math.round(p*100)+'%';sv.textContent=s+'×';
    var sp=1/((1-p)+p/s),mx=p>=1?Infinity:1/(1-p);
    o.innerHTML='Speedup = 1 / [(1−P) + P/S] = <b>'+fix(sp,2)+'×</b><br>أقصى speedup ممكن (إذا كان S → ∞) = <b>'+(isFinite(mx)?fix(mx,2)+'×':'∞')+'</b>';
  })};

  /* ---------- Unit 2 ---------- */
  /* ---------- Unit 3 ---------- */
  function toggles(el){var st={};qa(el,'[data-t]').forEach(function(b){st[b.getAttribute('data-t')]=0;b.addEventListener('click',function(){var k=b.getAttribute('data-t');st[k]^=1;b.classList.toggle('on',!!st[k]);b.textContent=k+' = '+st[k];el._upd(st)});b.textContent=b.getAttribute('data-t')+' = 0'});return st}
  /* ---------- Unit 4 ---------- */
  /* ---------- Unit 5 : CPU stepper ---------- */
  W.cpu=function(el){
    var prog={0:'LOAD 10',1:'ADD 11',2:'STORE 12',3:'HALT'},R,M,Q,halted,timer,log;
    var rv=q(el,'.regs'),mt=q(el,'.memt'),lg=q(el,'.out'),bs=q(el,'[data-b=step]'),ba=q(el,'[data-b=auto]'),br=q(el,'[data-b=reset]');
    function reset(){clearInterval(timer);timer=null;ba.textContent='▶ Auto';R={PC:0,MAR:'-',MDR:'-',IR:'-',ACC:0};M={10:5,11:7,12:0};Q=[];halted=false;log=[];bs.disabled=false;draw([]);lg.innerHTML='اضغط <b>Step</b> لترى كل خطوة تحدث داخل الـ CPU.'}
    function fetchQ(){return [
      {t:'Fetch 1: MAR ← PC',h:['MAR','PC'],f:function(){R.MAR=R.PC}},
      {t:'Fetch 2: MDR ← M[MAR]',h:['MDR','MAR'],f:function(){R.MDR=prog[R.MAR]}},
      {t:'Fetch 3: IR ← MDR ,  PC ← PC + 1',h:['IR','PC'],f:function(){R.IR=R.MDR;R.PC++}},
      {t:'Decode: الـ Control Unit يفك الـ opcode',h:['IR'],f:function(){var p=R.IR.split(' '),a=+p[1];
        if(p[0]==='LOAD')Q=[{t:'Execute: MAR ← '+a,h:['MAR'],f:function(){R.MAR=a}},{t:'Execute: MDR ← M[MAR]',h:['MDR','MAR'],f:function(){R.MDR=M[R.MAR]}},{t:'Execute: ACC ← MDR',h:['ACC','MDR'],f:function(){R.ACC=R.MDR}}].concat(fetchQ());
        if(p[0]==='ADD')Q=[{t:'Execute: MAR ← '+a,h:['MAR'],f:function(){R.MAR=a}},{t:'Execute: MDR ← M[MAR]',h:['MDR','MAR'],f:function(){R.MDR=M[R.MAR]}},{t:'Execute: ACC ← ACC + MDR  (تعمل الـ ALU)',h:['ACC','MDR'],f:function(){R.ACC+=R.MDR}}].concat(fetchQ());
        if(p[0]==='STORE')Q=[{t:'Execute: MAR ← '+a,h:['MAR'],f:function(){R.MAR=a}},{t:'Execute: MDR ← ACC',h:['MDR','ACC'],f:function(){R.MDR=R.ACC}},{t:'Execute: M[MAR] ← MDR',h:['MAR','MDR'],f:function(){M[R.MAR]=R.MDR}}].concat(fetchQ());
        if(p[0]==='HALT')Q=[{t:'Execute: HALT — انتهى البرنامج ✔',h:[],f:function(){halted=true}}];
      }}]}
    function step(){if(halted)return;if(!Q.length)Q=fetchQ();var s=Q.shift();s.f();log.push(s.t);if(log.length>7)log.shift();draw(s.h);
      lg.innerHTML=log.map(function(x,i){return i===log.length-1?'<b>'+x+'</b>':x}).join('<br>');
      if(halted){clearInterval(timer);timer=null;ba.textContent='▶ Auto';bs.disabled=true;lg.innerHTML+='<br><span class="hi">النتيجة: M[12] = '+M[12]+' (5 + 7)</span>'}}
    function draw(hot){rv.innerHTML=['PC','MAR','MDR','IR','ACC'].map(function(k){return '<div class="reg'+(hot.indexOf(k)>-1?' hot':'')+'"><span>'+k+'</span><b>'+R[k]+'</b></div>'}).join('');
      var rows=[0,1,2,3,10,11,12];mt.innerHTML='<tr>'+rows.map(function(a){return '<th>'+a+'</th>'}).join('')+'</tr><tr>'+rows.map(function(a){var v=a<4?prog[a]:M[a];return '<td style="'+((a===R.MAR&&R.MAR!=='-')?'outline:2px solid var(--orange);':'')+(a===R.PC?'background:color-mix(in srgb,var(--blue) 25%,transparent)':'')+'">'+v+'</td>'}).join('')+'</tr>'}
    bs.addEventListener('click',step);br.addEventListener('click',reset);
    ba.addEventListener('click',function(){if(timer){clearInterval(timer);timer=null;ba.textContent='▶ Auto'}else{ba.textContent='⏸ Pause';timer=setInterval(step,900)}});
    reset()};

  /* ---------- Unit 6 ---------- */
  var ST=['IF','ID','EX','MEM','WB'];
  function ptable(rows,cols){var h='<table><tr><th>Instruction</th>';for(var c=1;c<=cols;c++)h+='<th>'+c+'</th>';h+='</tr>';
    rows.forEach(function(r){h+='<tr><th style="text-align:left;white-space:nowrap">'+r.t+'</th>';for(var c=1;c<=cols;c++){var i=c-r.s,x=i>=0&&i<r.c.length?r.c[i]:'';h+='<td class="'+x+'">'+(x==='S'?'stall':x)+'</td>'}h+='</tr>'});return h+'</table>'}
  /* ---------- Unit 7 ---------- */
  /* ---------- Unit 8 ---------- */
  /* ---------- Computer Organization widgets ---------- */
  function b8(s,n){s=String(s).replace(/[^01]/g,'');return pad(s,n||8).slice(-(n||8))}
  function bin(x,n){return pad((x>>>0).toString(2),n).slice(-n)}
  function opts(sel,arr){sel.innerHTML=arr.map(function(a,i){return '<option value="'+i+'">'+a+'</option>'}).join('')}
  function fillOnce(el,n,arr){var s=q(el,'[name='+n+']');if(s&&!s.options.length)opts(s,arr)}

  W.addr=function(el){var o=q(el,'.out');bind(el,function(){var n=Math.max(1,Math.min(40,num(el,'n',16))),w=Math.max(1,num(el,'w',8)),c=Math.pow(2,n),bits=c*w;
    function sz(x){var u=['','K','M','G','T'],i=0;while(x>=1024&&i<4){x/=1024;i++}return fix(x,2)+' '+u[i]}
    o.innerHTML='عدد المواضع = 2<sup>'+n+'</sup> = <b>'+sz(c)+' word</b><br>السعة = '+sz(c)+' × '+w+' bit = <b>'+sz(bits/8)+'Byte</b>'})};

  W.uop=function(el){var o=q(el,'.out'),sel=q(el,'[name=op]'),set=sel.getAttribute('data-set');
    var L=[['AND (Mask)',function(a,b){return a&b}],['OR (Selective-Set)',function(a,b){return a|b}],['XOR (Selective-Complement)',function(a,b){return a^b}],['NOT A',function(a){return ~a}],['Clear: A ∧ B′',function(a,b){return a&~b}]];
    var S=[['shl (Logical Left)',function(a){return a<<1}],['shr (Logical Right)',function(a){return a>>>1}],['cil (Circular Left)',function(a){return (a<<1)|(a>>>7)}],['cir (Circular Right)',function(a){return (a>>>1)|((a&1)<<7)}],['ashr (Arithmetic Right)',function(a){return (a>>>1)|(a&128)}]];
    var T=set==='shift'?S:L;if(!sel.options.length)opts(sel,T.map(function(x){return x[0]}));
    bind(el,function(){var a=parseInt(b8(q(el,'[name=a]').value),2),b=parseInt(b8(q(el,'[name=b]').value),2),f=T[+sel.value][1],r=f(a,b)&255;
      o.innerHTML='A = <b>'+bin(a,8)+'</b><br>B = <b>'+bin(b,8)+'</b><br>النتيجة = <b>'+bin(r,8)+'</b> &nbsp;(Hex '+pad(r.toString(16).toUpperCase(),2)+')'})};

  document.addEventListener('DOMContentLoaded',function(){qa(document,'[data-w]').forEach(function(el){var f=W[el.getAttribute('data-w')];if(f)try{f(el)}catch(e){console.error(e)}})});
})();
