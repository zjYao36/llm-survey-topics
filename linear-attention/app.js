(()=>{
 'use strict';
 const data=window.NOTE_DATA;
 const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fmt=x=>Math.abs(x)<1e-9?'0':Number(x.toFixed(2)).toString();
 const theme=()=>{const s=getComputedStyle(document.documentElement);return{ink:s.getPropertyValue('--ink').trim(),muted:s.getPropertyValue('--muted').trim(),line:s.getPropertyValue('--line').trim(),accent:s.getPropertyValue('--accent').trim()};};
 const svg=(w,h,title,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>${body}</svg>`;
 const text=(x,y,value,extra='')=>`<text x="${x}" y="${y}" font-size="12" ${extra}>${esc(value)}</text>`;
 function deltaChart(){
  const el=document.getElementById('delta-chart'),w=Math.max(280,el.clientWidth),h=211,c=theme();
  const left=w<480?90:130,right=46,inner=w-left-right,x=v=>left+v/45*inner;
  let out='';
  for(let t=0;t<=40;t+=10){out+=`<line x1="${x(t)}" x2="${x(t)}" y1="22" y2="172" stroke="${c.line}"/>`+text(x(t),193,t,'text-anchor="middle"');}
  const pairs=[['Small ≈40M',38.3,35.5],['Medium ≈90M',33,31.5]];
  pairs.forEach(([name,old,next],i)=>{const y=40+i*72;out+=text(left-9,y+18,name,'text-anchor="end"');out+=`<rect x="${left}" y="${y}" width="${x(old)-left}" height="17" fill="${c.muted}" opacity=".55"/><rect x="${left}" y="${y+22}" width="${x(next)-left}" height="17" fill="${c.accent}"/>`+text(x(old)+6,y+13,old)+text(x(next)+6,y+35,next);});
  el.innerHTML='<div class="legend"><span class="legend-item"><i class="swatch baseline"></i>Linear Transformer / sum</span><span class="legend-item"><i class="swatch improved"></i>Delta Network / delta</span></div>'+svg(w,h,'WikiText-103 测试困惑度：40M 的 sum38.3、delta35.5；90M 的 sum33.0、delta31.5。越低越好。',out)+`<p class="chart-axis-label">横轴：WikiText-103 test PPL（越低越好） · 纵向分组：模型规模</p>`;
 }
 function lineChart(el,task){
  const w=Math.max(260,el.clientWidth),h=250,c=theme(),left=43,right=16,top=20,bottom=195;
  const x=i=>left+i/3*(w-left-right),y=v=>bottom-v/100*(bottom-top);
  let out='';
  [0,25,50,75,100].forEach(t=>{out+=`<line x1="${left}" x2="${w-right}" y1="${y(t)}" y2="${y(t)}" stroke="${c.line}"/>`+text(left-7,y(t)+4,t,'text-anchor="end"');});
  data.gdn_retrieval.lengths.forEach((t,i)=>out+=text(x(i),216,t+'K','text-anchor="middle"'));
  [['delta',c.muted,true],['gdn',c.accent,false]].forEach(([key,color,dashed])=>{
   out+=`<polyline points="${task[key].map((v,i)=>`${x(i)},${y(v)}`).join(' ')}" fill="none" stroke="${color}" stroke-width="2" ${dashed?'stroke-dasharray="5 4"':''}/>`;
   task[key].forEach((v,i)=>out+=`<circle cx="${x(i)}" cy="${y(v)}" r="3.5" fill="${color}"><title>${key==='gdn'?'GDN':'DeltaNet'} · ${data.gdn_retrieval.lengths[i]}K · ${v}%</title></circle>`);
  });
  out+=text((left+w-right)/2,244,'上下文 / tokens（log₂刻度）','text-anchor="middle"')+text(left,12,'准确率 / %');
  el.innerHTML=svg(w,h,`${task.name}。DeltaNet ${task.delta.join(', ')}；GDN ${task.gdn.join(', ')}。横轴1K、2K、4K、8K。`,out);
 }
 function retrievalCharts(){
  const host=document.getElementById('gdn-retrieval-charts');
  if(!host.children.length)host.innerHTML=data.gdn_retrieval.tasks.map((t,i)=>`<div class="metric-panel"><h4>${esc(t.name)}</h4><div class="chart" id="retrieval-${i}"></div></div>`).join('');
  data.gdn_retrieval.tasks.forEach((t,i)=>lineChart(document.getElementById('retrieval-'+i),t));
 }
 function kdaChart(){
  const el=document.getElementById('kda-diff-chart'),w=Math.max(280,el.clientWidth),c=theme(),left=w<480?123:167,right=40,row=30,top=20,h=14*row+60;
  const min=-4.5,max=4.5,x=v=>left+(v-min)/(max-min)*(w-left-right);
  let out='';
  [-4,-2,0,2,4].forEach(t=>out+=`<line x1="${x(t)}" x2="${x(t)}" y1="8" y2="${h-39}" stroke="${t===0?c.muted:c.line}"/>`+text(x(t),h-19,t>0?'+'+t:t,'text-anchor="middle"'));
  data.kda_base.rows.forEach((r,i)=>{const diff=+(r[3]-r[2]).toFixed(1),y=top+i*row,positive=diff>=0,xx=Math.min(x(0),x(diff)),width=Math.abs(x(diff)-x(0));out+=text(left-10,y+9,r[0],'text-anchor="end"');out+=`<rect x="${xx}" y="${y-4}" width="${width}" height="17" fill="${positive?c.accent:c.muted}"><title>${esc(r[0])}：GDN-H ${r[2]} → Kimi Linear ${r[3]}；差${diff}百分点</title></rect>`+text(x(diff)+(positive?6:-6),y+9,(positive?'+':'')+diff,`text-anchor="${positive?'start':'end'}"`);});
  el.innerHTML=svg(w,h,'Kimi Linear减GDN-H的Base分数差。14项中13项为正，EvalPlus为负2.9百分点。',out)+`<p class="chart-axis-label">横轴：Kimi Linear − GDN-H / 百分点 · 纵轴：Benchmark</p>`;
 }
 const controls=['beta','alpha','alpha1','alpha2'];
 function matrix(S){return `<div class="matrix" role="img" aria-label="矩阵 ${S.map(r=>r.map(fmt).join(', ')).join('; ')}">${S.flat().map(n=>`<span class="matrix-cell">${fmt(n)}</span>`).join('')}</div>`;}
 function updateLab(){
  const values=Object.fromEntries(controls.map(id=>[id,+document.getElementById(id).value]));
  controls.forEach(id=>document.getElementById(id+'-value').value=values[id].toFixed(2));
  const {beta,alpha,alpha1,alpha2}=values,api=window.MemoryRules,S=[[4,0],[1,3]],k=[1,0],v=[6,0];
  const results=[['Linear Attention',api.update(S,k,v,1,null,true),'直接写入 v'],['DeltaNet',api.update(S,k,v,beta),'写入预测误差'],['GDN',api.update(S,k,v,beta,alpha),'统一衰减，再纠错'],['KDA',api.update(S,k,v,beta,[alpha1,alpha2]),'逐通道衰减，再纠错']];
  document.getElementById('lab-results').innerHTML=results.map(([name,r,note])=>`<article class="lab-card"><h4>${name}</h4>${matrix(r.state)}<p>${note}<br>读 k₁：[${api.read(r.state,[1,0]).map(fmt).join(', ')}]<br>读 k₂：[${api.read(r.state,[0,1]).map(fmt).join(', ')}]</p></article>`).join('');
  const equal=results[2][1].state.flat().every((x,i)=>Math.abs(x-results[3][1].state.flat()[i])<1e-8);
  document.getElementById('lab-status').textContent=equal?'此设置下 GDN 与 KDA 的最终矩阵相同。若两通道门等于标量门，这是严格退化关系；β=1 也会掩盖当前单位 key 方向的门控差异。':beta===1?'β=1：三种 delta 规则都把当前单位 key 的读出修正到目标 [6, 0]；第二个方向仍由各自遗忘门决定。':'当前输入只写向第 1 个 key 维度。第 2 行的变化来自遗忘门；本例的正交性使这两种作用容易分辨。';
 }
 controls.forEach(id=>document.getElementById(id).addEventListener('input',updateLab));
 updateLab();
 let frame;
 function draw(){deltaChart();retrievalCharts();kdaChart();}
 new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);}).observe(document.querySelector('.main'));
 draw();
 const links=[...document.querySelectorAll('.toc-link')];
 const targets=links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
 let scrollFrame;
 function onScroll(){cancelAnimationFrame(scrollFrame);scrollFrame=requestAnimationFrame(()=>{
  const scroll=window.scrollY,total=document.documentElement.scrollHeight-window.innerHeight;
  document.querySelector('.reading-progress').style.width=Math.max(0,Math.min(100,100*scroll/total))+'%';
  const past=targets.filter(s=>s.getBoundingClientRect().top<150),current=past[past.length-1];
  links.forEach(a=>{const active=current&&a.hash==='#'+current.id;a.classList.toggle('active',!!active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
 });}
 window.addEventListener('scroll',onScroll,{passive:true});onScroll();
})();
