(function(){
  var d=document,root=d.documentElement;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* 1. progress bar */
  var bar=d.createElement('div');bar.className='progress';bar.innerHTML='<i></i>';d.body.appendChild(bar);
  var fill=bar.firstChild,tl=d.querySelector('.timeline');
  function onScroll(){
    var h=root.scrollHeight-innerHeight;
    fill.style.transform='scaleX('+(h>0?Math.min(1,scrollY/h):0)+')';
    if(tl){
      var r=tl.getBoundingClientRect();
      var p=(innerHeight*0.7-r.top)/r.height;
      tl.style.setProperty('--grow',Math.max(.04,Math.min(1,p)));
    }
  }
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();

  /* 2. scroll reveal with stagger */
  var sel='.sec h2,.sec .rule,.lead,main h3,.card,.box,.step,.qa,.callout,.chips,.leader,.members div,.src li,.pts li,.pager,.src,footer,.phead+main>*';
  var items=[].slice.call(d.querySelectorAll(sel));
  var seen=new Set();
  items=items.filter(function(el){ if(seen.has(el))return false; seen.add(el); return !el.closest('.hero'); });
  items.forEach(function(el){
    if(!el.classList.contains('rule'))el.classList.add('rv');
    if(el.classList.contains('step'))el.classList.add('from-side');
    var sib=el.parentElement?[].indexOf.call(el.parentElement.children,el):0;
    el.style.setProperty('--d',Math.min(sib,6)*0.09+'s');
  });
  if(!reduce&&'IntersectionObserver' in window){
    root.classList.add('js');
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){var t=e.target;t.classList.add('in');io.unobserve(t);if(t.classList.contains('rv'))setTimeout(function(){t.classList.remove('rv','from-side')},1600);} });
    },{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    items.forEach(function(el){io.observe(el)});
  }

  /* 3. hero: floating orbs + cursor glow */
  var hero=d.querySelector('.hero');
  if(hero&&!reduce){
    var cols=['#22d3ee','#a78bfa','#f472b6','#34d399','#60a5fa'];
    for(var i=0;i<9;i++){
      var o=d.createElement('span');o.className='orb';
      var s=10+Math.random()*34;
      o.style.cssText='width:'+s+'px;height:'+s+'px;left:'+Math.random()*96+'%;top:'+Math.random()*92+'%;background:'+cols[i%5]+
        ';--t:'+(6+Math.random()*8)+'s;--x:'+(Math.random()*80-40)+'px;--y:'+(Math.random()*-90-10)+'px;animation-delay:-'+Math.random()*6+'s';
      hero.appendChild(o);
    }
    if(fine){
      var g=d.createElement('div');g.className='glow';hero.appendChild(g);
      hero.addEventListener('pointermove',function(e){
        var r=hero.getBoundingClientRect();
        g.style.setProperty('--mx',(e.clientX-r.left)+'px');g.style.setProperty('--my',(e.clientY-r.top)+'px');
      });
    }
  }

  /* 4. card spotlight + subtle 3D tilt */
  if(fine){
    d.querySelectorAll('.card,.box,.members div').forEach(function(c){
      c.addEventListener('pointermove',function(e){
        var r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
        c.style.setProperty('--px',x+'px');c.style.setProperty('--py',y+'px');
        if(!reduce&&c.classList.contains('card')){
          var rx=((y/r.height)-.5)*-6,ry=((x/r.width)-.5)*6;
          c.style.transform='perspective(700px) translateY(-5px) rotateX('+rx+'deg) rotateY('+ry+'deg)';
        }
      });
      c.addEventListener('pointerleave',function(){c.style.transform=''});
    });
  }

  /* 5. smooth page transition */
  d.querySelectorAll('a[href$=".html"]').forEach(function(a){
    a.addEventListener('click',function(e){
      if(e.metaKey||e.ctrlKey||e.shiftKey||a.target==='_blank'||reduce)return;
      e.preventDefault();root.classList.add('leaving');
      setTimeout(function(){location.href=a.href},260);
    });
  });
  addEventListener('pageshow',function(e){if(e.persisted)root.classList.remove('leaving')});

  /* 6. nav: keep active tab in view on small screens */
  var on=d.querySelector('nav a.on');
  if(on&&on.scrollIntoView)on.scrollIntoView({inline:'center',block:'nearest'});
})();
