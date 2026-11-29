(() => {
  const root = document.documentElement;
  const intro = document.getElementById('type-intro');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const assetBase = new URL('type-intro/', document.currentScript.src);
  let ended = false, frame = 0, last = 0, phase = 'loading', progress = 0, loaded = 0;
  let readyAt = 0, expandAt = 0, titleAt = 0, stale = true;
  const background = [...document.body.children].filter(el => el !== intro && el.tagName !== 'SCRIPT');
  const initiallyInert = new Map(background.map(el => [el, el.inert]));
  function complete() {
    if (ended) return;
    ended = true;
    cancelAnimationFrame(frame);
    clearTimeout(window.introWatchdog);
    const hadFocus = intro.contains(document.activeElement);
    intro.hidden = true;
    delete root.dataset.intro;
    for (const el of background) { el.inert = initiallyInert.get(el); delete el.dataset.introInert; }
    removeEventListener('resize', resized);
    motion.removeEventListener('change', motionChanged);
    if (hadFocus) document.querySelector('.header .brand').focus({ preventScroll: true });
    dispatchEvent(new Event('site-intro-complete'));
  }
  function resized() { if (phase !== 'loading') complete(); else stale = true; }
  function motionChanged() { if (motion.matches) complete(); }
  window.finishSiteIntro = complete;
  if (!intro || !root.dataset.intro || motion.matches) return;
  root.dataset.intro = 'active';
  intro.hidden = false;
  background.forEach(el => { el.inert = true; el.dataset.introInert = ''; });
  addEventListener('resize', resized);
  motion.addEventListener('change', motionChanged);

  // The source prompt's two sheets stay intact. Alpha bounds define CSS crops.
  const boxes = {
    camera:['a',746,171,571,428], passport:['a',1484,98,454,539],
    plane:['a',55,795,554,431], suitcase:['a',718,735,596,630], compass:['a',1475,722,472,567],
    map:['a',62,1408,616,531], globe:['a',803,1365,458,616], balloon:['a',1463,1370,450,611],
    stamp:['b',100,99,503,544], mountain:['b',724,138,594,466], palm:['b',1450,80,483,575],
    hat:['b',55,784,612,439], binoculars:['b',732,794,575,463], film:['b',1475,764,499,503],
    backpack:['b',106,1365,481,594], airliner:['b',711,1502,648,298], sparkles:['b',1445,1414,476,491]
  };
  const things = ['girl','globe','compass','suitcase','map','camera','passport','plane','balloon','mountain','palm','film','stamp','hat','binoculars','backpack','airliner','sparkles'];
  function sprite(el, id) {
    el.classList.add('intro-sprite');
    if (id === 'girl') {
      el.style.backgroundImage = `url("${new URL('mina-avatar.webp',assetBase).href}")`;
      el.style.backgroundSize = '100% 100%';
      el.style.backgroundPosition = 'center';
      return;
    }
    const [sheet,x,y,w,h] = boxes[id], side = Math.max(w,h)*1.04;
    el.style.backgroundImage = `url("${new URL('stickers-'+sheet+'.webp', assetBase).href}")`;
    el.style.backgroundSize = `${2048/side*100}% ${2048/side*100}%`;
    el.style.backgroundPosition = `${(x+w/2-side/2)/(2048-side)*100}% ${(y+h/2-side/2)/(2048-side)*100}%`;
  }
  const orbit = intro.querySelector('.intro-orbit');
  const ring = things.map((id,index) => {
    const item = document.createElement('span'), upright = document.createElement('span'), art = document.createElement('span');
    item.className = 'intro-ring-item'; upright.className = 'intro-upright'; art.className = 'intro-ring-sprite';
    sprite(art,id); upright.append(art); item.append(upright); orbit.append(item);
    return { item, art, angle:index/things.length*360 };
  });
  const slots = [];
  intro.querySelectorAll('[data-word]').forEach(word => {
    const letters = [...word.textContent]; word.textContent = '';
    for (const char of letters) {
      const el = document.createElement('span'), glyph = document.createElement('span'), object = document.createElement('span');
      el.className = 'intro-slot'; glyph.className = 'intro-glyph'; object.className = 'intro-object'; glyph.textContent = char;
      sprite(object,things[slots.length]); el.append(glyph,object); word.append(el);
      slots.push({ el,glyph,object,a:.78,v:0,cx:0,cy:0,fx:0,fy:0,start:0,end:0,land:0,s0:0,font:0 });
    }
  });
  const heading = intro.querySelector('.intro-title'), counter = intro.querySelector('.intro-value b');
  document.fonts.ready.then(() => { stale = true; }).catch(() => {});
  const preload = name => {
    const image = new Image(); image.src = new URL(name,assetBase).href;
    return image.decode();
  };
  Promise.all([preload('stickers-a.webp'),preload('mina-avatar.webp')]).then(() => { loaded += 9; }).catch(complete);
  preload('stickers-b.webp').then(() => { loaded += 9; }).catch(complete);
  function measure() {
    heading.style.fontSize = '';
    const available = innerWidth-32;
    const words = [...heading.querySelectorAll('[data-word]')];
    const widest = innerWidth>700 ? heading.getBoundingClientRect().width : Math.max(...words.map(word => word.getBoundingClientRect().width));
    if (widest > available) heading.style.fontSize = Math.max(28,parseFloat(getComputedStyle(heading).fontSize)*available/widest)+'px';
    slots.forEach(slot => {
      const rect = slot.el.getBoundingClientRect();
      slot.cx = rect.left+rect.width/2; slot.cy = rect.top+rect.height*.54;
      slot.font = parseFloat(getComputedStyle(heading).fontSize);
    });
    stale = false;
  }
  function launch(now) {
    measure(); phase = 'flight';
    const origins = slots.map((slot,index) => ring[index].art.getBoundingClientRect());
    intro.dataset.phase = 'flight';
    slots.forEach((slot,index) => {
      const rect = origins[index];
      slot.fx = rect.left+rect.width/2-slot.cx; slot.fy = rect.top+rect.height/2-slot.cy;
      slot.s0 = rect.width/(.94*slot.font);
      slot.start = now+.05+.03*index; slot.end = slot.start+.75; slot.land = slot.end+.14+.014*index;
      render(slot,now,.016);
      ring[index].item.style.visibility = 'hidden';
    });
  }
  const clamp = (value,min,max) => Math.max(min,Math.min(max,value));
  const ease = t => t < .5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;
  function spreadRing(amount) {
    const radius=.56+.52*amount,scale=.58+.42*amount;
    ring.forEach(entry => {
      entry.item.style.transform=`rotate(${entry.angle}deg) translateY(calc(var(--ring-radius)*${-radius})) rotate(${-entry.angle}deg) scale(${scale})`;
    });
    intro.querySelector('.intro-counter').style.setProperty('--counter-scale',.78+.22*amount);
  }
  function render(slot, now, dt) {
    let x=0,y=0,rotation=0,scale=slot.a,glyphScale=0;
    if (now<slot.start) { x=slot.fx; y=slot.fy; scale=slot.s0; }
    else if (now<slot.end) {
      const q=clamp((now-slot.start)/(slot.end-slot.start),0,1),e=ease(q);
      x=slot.fx*(1-e); y=slot.fy*(1-e)-Math.sin(q*Math.PI)*slot.font*.22;
      scale=slot.s0+(.78-slot.s0)*e; rotation=Math.sin(q*Math.PI)*(slot.fx>0?-18:18);
    } else if (now<slot.land) { scale=.78; }
    else {
      slot.v+=(-slot.a*240-slot.v*19)*dt; slot.a+=slot.v*dt;
      scale=Math.max(0,slot.a); glyphScale=clamp(1-slot.a,0,1.3);
    }
    slot.glyph.style.transform=`scale(${glyphScale.toFixed(4)})`;
    slot.glyph.style.opacity=clamp(glyphScale*1.6,0,1);
    slot.object.style.transform=`translate3d(calc(-50% + ${x.toFixed(2)}px),calc(-50% + ${y.toFixed(2)}px),0) rotate(${rotation.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
    slot.el.style.zIndex=Math.round(20*Math.max(0,scale));
  }
  function draw(stamp) {
    if (ended) return;
    const now=stamp/1000,dt=last?Math.min((stamp-last)/1000,.033):.016;
    last=stamp;
    if (stale && ['loading','expanding','settled'].includes(phase)) measure();
    if (phase==='loading') {
      progress=Math.min(loaded/18*100,progress+dt*72);
      counter.textContent=Math.floor(progress);
      spreadRing(0);
      ring.forEach((entry,index) => {
        if (progress >= (index+1)*100/18-.01) entry.item.dataset.in='';
      });
      if (progress>=100) { phase='expanding'; intro.dataset.phase='expanding'; expandAt=now; }
    } else if (phase==='expanding') {
      const amount=clamp((now-expandAt)/.9,0,1);
      spreadRing(ease(amount));
      if (amount>=1) { phase='settled'; readyAt=now+.18; }
    } else if (phase==='settled') {
      if (now>=readyAt) launch(now);
    } else {
      slots.forEach(slot => render(slot,now,dt));
      if (phase==='flight' && now>slots.at(-1).land+.42) {
        phase='title'; intro.dataset.phase='title'; titleAt=now;
      }
      if (phase==='title' && now>titleAt+.65) {
        phase='exit';
        root.dataset.intro='leaving';
        dispatchEvent(new Event('site-intro-reveal'));
        // Prepare the real homepage before the curtain reveals it, so the
        // transition never uncovers an empty background or a static book swap.
        intro.animate([{ transform:'translateY(0)' },{ transform:'translateY(-100%)' }],
          { duration:420,easing:'cubic-bezier(.76,0,.24,1)',fill:'forwards' }).finished.then(complete).catch(complete);
      }
    }
    frame=requestAnimationFrame(draw);
  }
  frame=requestAnimationFrame(draw);
})();
