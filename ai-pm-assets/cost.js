(() => {
  const form=document.getElementById('calculator'),out=document.getElementById('cost');
  const items=['input','cache','write','output'].map(k=>[document.getElementById(k+'-n'),document.getElementById(k+'-p')]).filter(([n,p])=>n&&p);
  if(!form||!out)return;
  function update(){
    const amounts=items.map(([n,p])=>n.valueAsNumber*p.valueAsNumber);
    const cost=amounts.reduce((a,b)=>a+b,0)/1e6;
    out.value=form.checkValidity() && Number.isFinite(cost)?'¥'+cost.toLocaleString('zh-CN',{maximumFractionDigits:9}):'请检查数值';
  }
  form.addEventListener('input',update);form.addEventListener('submit',e=>e.preventDefault());update();
})();
