(() => {
  'use strict';
  const $=id=>document.getElementById(id), E=window.SparseLab, f=(v,n=3)=>v.toFixed(n), pct=v=>(v*100).toFixed(1)+'%';
  function selection(){
    const k=Number($('selection-budget').value),mode=$('selection-mode').value,r=E.selection(k,mode);
    $('selection-budget-value').textContent=k+' tokens';
    $('selection-tokens').innerHTML=r.logits.map((x,i)=>`<div class="token ${r.selected.includes(i)?'chosen':''}"><span>t${i+1}</span><b>${f(x,1)}</b><small>v=${r.values[i]}</small><small>${pct(r.full[i])}</small></div>`).join('');
    $('selection-result').textContent=`完整输出 ${f(r.dense)} → 稀疏输出 ${f(r.sparse)}；保留原始注意力质量 ${pct(r.retained)}，读取 ${k}/8 个位置。`;
  }
  function pool(){const a=Number($('pool-contrast').value),r=E.pool(a);$('pool-contrast-value').textContent=f(a,1);
    $('pool-bars').innerHTML=[['先均值 → softmax',r.coarse],['先 softmax → 汇总',r.fine]].map(([s,p])=>`<div><div class="bar-label"><span>${s}</span><b>A ${pct(p)}</b></div><div class="stacked"><span style="width:${p*100}%" aria-hidden="true"></span></div></div>`).join('');
    $('pool-result').textContent=`A 的均值始终为 0，B 的均值始终为 1；细粒度概率汇总${r.fine>.5?'选择 A':'选择 B'}。紫色为 A，灰色为 B。`;
  }
  function sol(){const d=Number($('sol-delta').value),r=E.sol(d);$('sol-delta-value').textContent=f(d,1);
    $('sol-results').innerHTML=[['Full attention',r.dense,'精确参考'],['直接丢弃',r.drop,'绝对误差 '+f(Math.abs(r.drop-r.dense))],['SOL 代理纠偏',r.approx,'绝对误差 '+f(Math.abs(r.approx-r.dense))]].map(([s,v,n])=>`<div><span>${s}</span><b>${f(v)}</b><small>${n}</small></div>`).join('');
    $('sol-mass').innerHTML=`<div class="bar-label"><span>尾部块的真实概率质量</span><b>${pct(r.tailMass)}</b></div><div class="stacked tail"><span style="width:${r.tailMass*100}%" aria-hidden="true"></span></div>`;
    $('sol-explanation').textContent=d===0?'尾部 logits 完全相同：代理表示恰好恢复其分子与分母，SOL 与完整结果一致。':`尾部 key 均值仍为 0，SOL 估计的尾部质量保持 ${pct(r.approxMass)}；真实质量已变为 ${pct(r.tailMass)}，因此开始产生近似误差。`;
  }
  [['selection-budget',selection],['selection-mode',selection],['pool-contrast',pool],['sol-delta',sol]].forEach(([id,fn])=>$(id).addEventListener('input',fn));
  selection();pool();sol();
  const links=[...document.querySelectorAll('.toc-link')],sections=links.map(a=>document.querySelector(a.getAttribute('href')));
  let scheduled=false;
  function progress(){scheduled=false;const h=document.documentElement,den=h.scrollHeight-innerHeight;document.querySelector('.reading-progress').style.width=(den>0?100*scrollY/den:0)+'%';let active=0;sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<150)active=i;});links.forEach((l,i)=>{l.classList.toggle('active',i===active);if(i===active)l.setAttribute('aria-current','location');else l.removeAttribute('aria-current');});}
  addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(progress);}},{passive:true});addEventListener('resize',progress);progress();
})();
