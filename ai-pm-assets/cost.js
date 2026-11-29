(() => {
  const form=document.getElementById('calculator'),out=document.getElementById('cost');
  function update(){
    const amounts=['input','cache','output'].map(k=>document.getElementById(k+'-n').valueAsNumber*document.getElementById(k+'-p').valueAsNumber);
    const cost=amounts.reduce((a,b)=>a+b,0)/1e6;
    out.value=form.checkValidity() && Number.isFinite(cost)?'¥'+cost.toLocaleString('zh-CN',{maximumFractionDigits:9}):'请检查数值';
  }
  form.addEventListener('input',update);form.addEventListener('submit',e=>e.preventDefault());update();
})();
