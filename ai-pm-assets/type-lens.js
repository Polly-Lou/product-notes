(() => {
  const stage = document.querySelector('.type-lens');
  if (!stage) return;
  const title = stage.querySelector('.lens-title');
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const assetBase = new URL('type-intro/', document.currentScript.src);
  const boxes = {
    camera:['a',746,171,571,428],passport:['a',1484,98,454,539],
    plane:['a',55,795,554,431],suitcase:['a',718,735,596,560],compass:['a',1475,722,472,567],
    map:['a',62,1408,616,531],globe:['a',803,1365,458,616],balloon:['a',1463,1370,450,611],
    mountain:['b',724,138,594,466],palm:['b',1450,80,483,575],film:['b',1475,764,499,503]
  };
  const things = ['girl','globe','compass','suitcase','map','camera','passport','plane','balloon','mountain','palm','film'];
  const slots = [];
  title.querySelectorAll('[data-lens-word]').forEach(word => {
    const letters = [...word.textContent];
    word.textContent = '';
    letters.forEach(char => {
      const el = document.createElement('span'), glyph = document.createElement('span'), object = document.createElement('span'), art = document.createElement('span');
      el.className = 'lens-slot';glyph.className = 'lens-glyph';object.className = 'lens-object';art.className = 'lens-art';glyph.textContent = char;
      const id = things[slots.length];
      if (id === 'girl') {
        art.style.backgroundImage = `url("${new URL('mina-avatar.webp',assetBase).href}")`;
        art.style.backgroundSize = '100% 100%';art.style.backgroundPosition = 'center';
      } else {
        const [sheet,x,y,w,h] = boxes[id],side = Math.max(w,h)*1.04;
        art.style.backgroundImage = `url("${new URL('stickers-'+sheet+'.webp',assetBase).href}")`;
        art.style.backgroundSize = `${2048/side*100}% ${2048/side*100}%`;
        art.style.backgroundPosition = `${(x+w/2-side/2)/(2048-side)*100}% ${(y+h/2-side/2)/(2048-side)*100}%`;
        // Keep neighbouring objects on the shared sheet outside this crop.
        art.style.clipPath = `inset(${(side-h)/side*50}% ${(side-w)/side*50}%)`;
      }
      object.append(art);el.append(glyph,object);word.append(el);
      slots.push({el,glyph,object,a:0,v:0,rotation:0,cx:0,cy:0});
    });
  });
  let frame = 0,last = 0,stale = true,font = 0,point = null,onscreen = true,assetsReady = false;
  const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
  function measure() {
    font = parseFloat(getComputedStyle(title).fontSize);
    slots.forEach(slot => {
      const rect = slot.el.getBoundingClientRect();
      slot.cx = rect.left+rect.width/2;slot.cy = rect.top+rect.height*.54;
    });
    stale = false;
  }
  function paint(slot) {
    const g = clamp(1-slot.a,0,1.3);
    slot.glyph.style.transform = `scale(${g.toFixed(4)})`;
    slot.glyph.style.opacity = clamp(1.6*g,0,1).toFixed(4);
    slot.object.style.transform = `translate(-50%,-50%) rotate(${slot.rotation.toFixed(2)}deg) scale(${Math.max(0,slot.a).toFixed(4)})`;
    slot.el.style.zIndex = Math.round(Math.max(0,slot.a)*20);
  }
  function reset() {
    cancelAnimationFrame(frame);frame = 0;last = 0;point = null;delete stage.dataset.playing;
    slots.forEach(slot => {slot.a = slot.v = slot.rotation = 0;paint(slot);});
  }
  function wake() {
    if (frame || reduced.matches || !onscreen || document.hidden || root.dataset.intro || !assetsReady) return;
    last = 0;stage.dataset.playing = '';frame = requestAnimationFrame(draw);
  }
  function draw(stamp) {
    frame = 0;
    if (reduced.matches || !onscreen || document.hidden || root.dataset.intro) {reset();return;}
    if (stale) measure();
    const dt = last?Math.min((stamp-last)/1000,.033):1/60;
    last = stamp;
    let moving = false;
    slots.forEach(slot => {
      const radius = font*.92,dx = point?point.x-slot.cx:0;
      const distance = point?Math.hypot(dx,(point.y-slot.cy)*1.25):Infinity;
      const influence = clamp(1-distance/radius,0,1);
      const target = 1.12*influence*influence*(3-2*influence);
      const rotation = -14*clamp(dx/radius,-1,1)*influence;
      slot.v += ((target-slot.a)*240-slot.v*19)*dt;
      slot.a += slot.v*dt;
      slot.rotation += (rotation-slot.rotation)*Math.min(1,14*dt);
      if (Math.abs(slot.a-target)>.0005 || Math.abs(slot.v)>.006 || Math.abs(slot.rotation-rotation)>.01) moving = true;
      else {slot.a = target;slot.v = 0;slot.rotation = rotation;}
      paint(slot);
    });
    if (moving) frame = requestAnimationFrame(draw);
    else {last = 0;delete stage.dataset.playing;}
  }
  function clearPoint() {point = null;wake();}
  title.addEventListener('pointermove',event => {
    if (event.pointerType==='touch' && !event.buttons) return;
    point = {x:event.clientX,y:event.clientY};wake();
  },{passive:true});
  title.addEventListener('pointerdown',event => {point = {x:event.clientX,y:event.clientY};wake();},{passive:true});
  title.addEventListener('pointerleave',clearPoint);
  title.addEventListener('pointercancel',clearPoint);
  title.addEventListener('pointerup',event => {if(event.pointerType!=='mouse')clearPoint();},{passive:true});
  addEventListener('blur',clearPoint);
  addEventListener('scroll',() => {stale = true;clearPoint();},{passive:true});
  addEventListener('resize',() => {stale = true;clearPoint();},{passive:true});
  document.addEventListener('visibilitychange',() => {if(document.hidden)reset();else stale = true;});
  reduced.addEventListener('change',reset);
  addEventListener('site-intro-complete',() => {stale = true;});
  addEventListener('pageshow',() => {reset();stale = true;});
  if ('ResizeObserver' in window) new ResizeObserver(() => {stale = true;wake();}).observe(title);
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => {
    onscreen = entries[0].isIntersecting;
    if (!onscreen) reset();else stale = true;
  }).observe(stage);
  document.fonts.ready.then(() => {stale = true;wake();});
  Promise.all(['stickers-a.webp','stickers-b.webp','mina-avatar.webp'].map(name => {
    const image = new Image();image.src = new URL(name,assetBase).href;return image.decode();
  })).then(() => {assetsReady = true;wake();}).catch(() => {stage.querySelector('.lens-hint').hidden = true;});
})();
