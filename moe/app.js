(()=>{'use strict';
const $=id=>document.getElementById(id),R=window.RoutingLab;
const fmt=(n,d=2)=>Number(n).toFixed(d);
function bars(id,loads,capacity){
 $(id).innerHTML=loads.map((n,e)=>`<div class="load-row"><span>E${e+1}</span><div class="bar-track"><div class="bar-fill expert-${e}" style="width:${n/12*100}%"></div>${capacity!==undefined?`<span class="capacity-mark" style="left:${capacity/12*100}%"></span>`:''}</div><strong>${n}</strong></div>`).join('');
}
function updateCapacity(){const f=Number($('capacity').value),d=$('dropless').checked,x=R.capacity(f,d);$('capacity-value').value=fmt(f);bars('capacity-bars',x.after,x.limit);$('capacity-status').textContent=`每个专家容量 C = ${x.limit}；保留 ${12-x.dropped}/12 次专家计算，溢出 ${x.dropped} 次。${d?'Dropless 让全部计算保留，但 E1 仍要处理 8 个 token。':'本例按 token 到达顺序保留，超容量分支被跳过；token 本身仍沿残差路径继续。'}`;$('capacity-rate').textContent=fmt(x.dropped/12*100,1)+'%';}
$('capacity').addEventListener('input',updateCapacity);$('dropless').addEventListener('change',updateCapacity);updateCapacity();
let bias=[0,0,0,0],iteration=0,mode='native';
function updateRouting(){
 const routes=mode==='native'?R.native():mode==='bias'?R.native(bias):mode==='balanced'?R.balanced():R.expertChoice();
 const m=R.metrics(routes);bars('routing-bars',m.loads);
 $('routing-ratio').textContent=fmt(m.ratio)+'×';$('routing-zero').textContent=m.uncovered;$('routing-multi').textContent=m.multi;
 $('routing-grid').innerHTML=R.scores.map((row,t)=>`<tr><th scope="row">t${t+1}</th>${row.map((s,e)=>`<td class="${routes[t].includes(e)?'chosen':''}"><span>${fmt(s)}</span>${routes[t].includes(e)?'<b aria-label="选中">●</b>':''}</td>`).join('')}<td>${routes[t].length?routes[t].map(e=>'E'+(e+1)).join(' + '):'未选中'}</td></tr>`).join('');
 $('bias-controls').hidden=mode!=='bias';
 $('bias-vector').textContent=`第 ${iteration} 轮 · b = [${bias.map(v=>fmt(v,3)).join(', ')}]`;
 const notes={native:'Token Choice：每个 token 选分数最高的一个专家，得到 [8, 2, 1, 1]。',bias:'固定亲和度，只更新偏置的教学模拟；不是语言模型训练。目标负载为 3。步长大时可能反复切换；均衡不保证每一步都实现。',balanced:'双侧约束：每个 token 恰好一个专家，每个专家恰好三个 token。在这些约束下最大化总亲和度。本例用精确动态规划；BASE 论文用可扩展的拍卖算法。',expert:'Expert Choice：每个专家选分数最高的三个 token。专家负载完全相等，但有些 token 获得多个专家，有些未获专家计算。'};
 $('routing-status').textContent=notes[mode];
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
}
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;updateRouting();}));
$('bias-step').addEventListener('click',()=>{bias=R.step(bias,Number($('gamma').value));iteration++;updateRouting();});
$('bias-reset').addEventListener('click',()=>{bias=[0,0,0,0];iteration=0;updateRouting();});
$('gamma').addEventListener('input',()=>{$('gamma-value').value=fmt($('gamma').value,3);});updateRouting();
function updatePlacement(){const mode=$('placement').value;let loads,note;
 if(mode==='clustered'){loads=[10,2];note='GPU 0 放 E1、E2；GPU 1 放 E3、E4。专家需求 [8,2,1,1]，GPU 工作量 [10,2]。';}
 else if(mode==='moved'){loads=[9,3];note='把 E2 与 E3 对调：GPU 工作量 [9,3]。重新放置有帮助，但单个热门 E1 仍不可分割。';}
 else{loads=[6,6];note='额外在 GPU 1 放 E1 的同权重副本，将其 8 个 token 分为 4+4。GPU 工作量变为 [6,6]，逻辑专家选择不变；代价是额外权重显存。';}
 $('gpu-bars').innerHTML=loads.map((n,i)=>`<div class="load-row"><span>GPU ${i}</span><div class="bar-track"><div class="bar-fill" style="width:${n/12*100}%"></div></div><strong>${n}</strong></div>`).join('');
 $('placement-status').textContent=note;$('gpu-ratio').textContent=fmt(Math.max(...loads)/6)+'×';
}
$('placement').addEventListener('change',updatePlacement);updatePlacement();
const filters=document.querySelectorAll('[data-evidence-filter]');
filters.forEach(b=>b.addEventListener('click',()=>{const f=b.dataset.evidenceFilter;filters.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));document.querySelectorAll('[data-evidence-kind]').forEach(el=>el.hidden=f!=='all'&&el.dataset.evidenceKind!==f);}));
function revealAnchor(){let target;try{target=document.getElementById(decodeURIComponent(location.hash.slice(1)));}catch{return;}if(!target)return;let parent=target.parentElement,opened=false;while(parent){if(parent.tagName==='DETAILS'&&!parent.open){parent.open=true;opened=true;}parent=parent.parentElement;}if(opened)target.scrollIntoView();}
addEventListener('hashchange',revealAnchor);revealAnchor();
const chapterLinks=[...document.querySelectorAll('.toc-link')];
function progress(){const height=document.documentElement.scrollHeight-innerHeight;$('reading-progress').style.width=(height>0?scrollY/height*100:0)+'%';let active='adoption';for(const a of chapterLinks){const el=document.querySelector(a.hash);if(el&&el.getBoundingClientRect().top<140)active=el.id;}chapterLinks.forEach(a=>{const on=a.hash==='#'+active;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
addEventListener('scroll',progress,{passive:true});addEventListener('resize',progress);progress();
document.querySelectorAll('.check-answer').forEach(b=>b.addEventListener('click',()=>{const out=$(b.dataset.answer);out.hidden=!out.hidden;b.setAttribute('aria-expanded',String(!out.hidden));}));
})();
