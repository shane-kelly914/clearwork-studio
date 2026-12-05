/* Clearwork cinematic engine. Each .story holds .scene (img + data-z="from,to" data-x data-y in %) and .cap[data-i]. */
(function(){
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pair(v,d){if(!v)return d;var a=v.split(',').map(parseFloat);return [a[0],a.length>1?a[1]:a[0]];}
  document.querySelectorAll('.story').forEach(function(st){
    var scenes=[].slice.call(st.querySelectorAll('.scene')),ns=scenes.length;
    var caps=[].slice.call(st.querySelectorAll('.cap'));
    var hv=st.querySelector('video.hv'),dur=0,n=hv?caps.length:ns;
    if(hv){
      hv.src=(Math.max(screen.width,screen.height)*(devicePixelRatio||1)>=1600&&innerWidth>820)?hv.dataset.hd:hv.dataset.sd;
      hv.addEventListener('loadedmetadata',function(){dur=hv.duration||0;});if(hv.readyState>=1)dur=hv.duration;
      var prime=function(){var pr=hv.play();if(pr&&pr.then)pr.then(function(){hv.pause();}).catch(function(){});removeEventListener('touchstart',prime);};
      addEventListener('touchstart',prime,{passive:true});
    }
    var bar=st.querySelector('.prog i'),cnt=st.querySelector('.cnt b'),cue=st.querySelector('.cue');
    var cfg=scenes.map(function(s){var im=s.querySelector('img');im.decoding='async';im.loading='eager';if(im.decode)im.decode().catch(function(){});return{img:im,z:pair(s.dataset.z,[1.04,1.18]),x:pair(s.dataset.x,[0,0]),y:pair(s.dataset.y,[0,0]),vis:null};});
    st.style.setProperty('--n',st.dataset.len||(n+1));
    var target=0,cur=0,last=-1,lastCap=-1;
    function measure(){var r=st.getBoundingClientRect(),tot=st.offsetHeight-innerHeight;target=tot>0?Math.min(1,Math.max(0,-r.top/tot)):0;}
    function frame(){
      var d=target-cur;cur+=Math.abs(d)<.0004?d:d*(RM?1:(hv?.12:.11));
      if(cur!==last){
        last=cur;var pos=cur*(n-1);
        var ops=[],top=0;
        for(var i=0;i<ns;i++){ops[i]=i===0?1:Math.min(1,Math.max(0,(pos-(i-.3))/.3));if(ops[i]>=1)top=i;}
        for(var i=0;i<ns;i++){
          var c=cfg[i],op=ops[i],show=op>0&&i>=top;
          if(show!==c.vis){c.vis=show;scenes[i].style.visibility=show?'visible':'hidden';}
          if(!show)continue;
          scenes[i].style.opacity=op;
          var t=Math.min(1,Math.max(0,(pos-(i-1))/2));
          c.img.style.transform='translate3d('+(c.x[0]+(c.x[1]-c.x[0])*t).toFixed(3)+'%,'+(c.y[0]+(c.y[1]-c.y[0])*t).toFixed(3)+'%,0) scale('+(c.z[0]+(c.z[1]-c.z[0])*t).toFixed(4)+')';
        }
        var ci=Math.min(n-1,Math.round(pos));
        if(ci!==lastCap){lastCap=ci;caps.forEach(function(cp){cp.classList.toggle('on',+cp.dataset.i===ci);});}
        if(bar)bar.style.width=(cur*100)+'%';
        if(cnt)cnt.textContent=String(ci+1).padStart(2,'0');
        if(cue)cue.style.opacity=cur>.02?0:1;
        st.dispatchEvent(new CustomEvent('story',{bubbles:true,detail:{p:cur,pos:pos}}));
      }
      if(hv&&dur){var vt=Math.min(dur-0.05,Math.max(0,cur*dur));if(Math.abs(hv.currentTime-vt)>0.016&&!hv.seeking)hv.currentTime=vt;}
      requestAnimationFrame(frame);
    }
    addEventListener('scroll',measure,{passive:true});addEventListener('resize',measure);
    measure();requestAnimationFrame(frame);
  });
  var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.15,rootMargin:'0px 0px -6% 0px'}):null;
  document.querySelectorAll('.rv').forEach(function(el){io?io.observe(el):el.classList.add('in');});
})();
