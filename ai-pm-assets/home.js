(() => {
 const $=s=>document.querySelector(s),root=document.documentElement;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)'),pointer=matchMedia('(hover:hover) and (pointer:fine)');
 const theme=$('.theme'),dark=()=>root.dataset.theme==='dark';
 if(theme){const label=()=>theme.setAttribute('aria-label',dark()?'切换浅色主题':'切换深色主题');label();theme.hidden=false;theme.onclick=()=>{root.dataset.theme=dark()?'light':'dark';try{localStorage.setItem('ai-pm-theme',root.dataset.theme);}catch{}label();dispatchEvent(new Event('site-theme-change'));};}
 const cards=[...document.querySelectorAll('a.category')];
 const legacy=cards.find(card=>card.id===location.hash.slice(1));
 if(legacy){location.replace(legacy.href);return;}
 cards.forEach(card=>{
  let frame=0,point;
  card.addEventListener('pointerenter',()=>{if(pointer.matches&&!root.dataset.intro)card.classList.add('pointer-active');});
  card.addEventListener('pointermove',event=>{
   if(!pointer.matches||reduced.matches)return;point={x:event.clientX,y:event.clientY};if(frame)return;
   frame=requestAnimationFrame(()=>{frame=0;const r=card.getBoundingClientRect(),x=point.x-r.left,y=point.y-r.top;card.style.setProperty('--pointer-x',x+'px');card.style.setProperty('--pointer-y',y+'px');card.style.setProperty('--tilt-x',((.5-y/r.height)*2.4).toFixed(2)+'deg');card.style.setProperty('--tilt-y',((x/r.width-.5)*2.4).toFixed(2)+'deg');});
  });
  card.addEventListener('pointerleave',()=>{cancelAnimationFrame(frame);frame=0;card.classList.remove('pointer-active');card.style.removeProperty('--tilt-x');card.style.removeProperty('--tilt-y');});
 });
 let revealed=false;
 function reveal(){
  if(revealed)return;revealed=true;if(reduced.matches)return;
  const blocks=cards.length?cards:[...document.querySelectorAll('.directory-heading,.directory-list,.directory-empty,.directory-profile')];
  const seen=new WeakSet(),show=(el,delay=0)=>{if(seen.has(el))return;seen.add(el);el.animate([{opacity:.65,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:440,delay,easing:'cubic-bezier(.22,.7,.2,1)'});};
  blocks.filter(el=>el.getBoundingClientRect().top<innerHeight).forEach((el,i)=>show(el,i*40));
  if('IntersectionObserver'in window){const io=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){show(entry.target);io.unobserve(entry.target);}},{threshold:.08});blocks.filter(el=>!seen.has(el)).forEach(el=>io.observe(el));}
 }
 addEventListener('site-intro-reveal',reveal,{once:true});addEventListener('site-intro-complete',reveal,{once:true});if(!root.dataset.intro)reveal();
 if(cards.length&&(!location.hash||location.hash==='#home')){history.scrollRestoration='manual';addEventListener('pageshow',()=>scrollTo({top:0,behavior:'instant'}));}
 let frame=0,point;
 addEventListener('pointermove',event=>{if(!pointer.matches||reduced.matches||root.dataset.intro)return;point={x:event.clientX,y:event.clientY};if(frame)return;frame=requestAnimationFrame(()=>{frame=0;root.style.setProperty('--ambient-x',((point.x/innerWidth-.5)*12).toFixed(1)+'px');root.style.setProperty('--ambient-y',((point.y/innerHeight-.5)*8).toFixed(1)+'px');});},{passive:true});
})();
