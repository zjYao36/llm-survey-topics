(function(root){
  'use strict';
  const scores=[
    [.92,.82,.24,.20],[.88,.79,.30,.20],[.84,.55,.70,.65],
    [.81,.40,.76,.60],[.78,.69,.50,.73],[.76,.55,.68,.72],
    [.74,.71,.65,.66],[.71,.69,.67,.70],[.52,.85,.40,.30],
    [.40,.83,.55,.42],[.45,.55,.89,.73],[.50,.45,.62,.87]
  ];
  const native=(bias=[0,0,0,0])=>scores.map(row=>[row.reduce((a,v,e)=>v+bias[e]>row[a]+bias[a]?e:a,0)]);
  const counts=routes=>Array.from({length:4},(_,e)=>routes.reduce((n,r)=>n+Number(r.includes(e)),0));
  function metrics(routes){
    const loads=counts(routes), sum=loads.reduce((a,b)=>a+b,0), mean=sum/4;
    return {loads,sum,ratio:Math.max(...loads)/mean,uncovered:routes.filter(r=>!r.length).length,
      multi:routes.filter(r=>r.length>1).length,score:routes.reduce((s,r,t)=>s+r.reduce((a,e)=>a+scores[t][e],0),0)};
  }
  function expertChoice(capacity=3){
    const routes=scores.map(()=>[]);
    for(let e=0;e<4;e++)scores.map((row,t)=>({t,s:row[e]})).sort((a,b)=>b.s-a.s||a.t-b.t).slice(0,capacity).forEach(({t})=>routes[t].push(e));
    return routes;
  }
  function balanced(){
    // Exact capacity-constrained assignment for this 12-token teaching problem.
    // BASE uses a scalable auction algorithm, not this tiny dynamic program.
    let states=new Map([['0,0,0,0',{score:0,routes:[]}]]);
    for(let t=0;t<12;t++){
      const next=new Map();
      for(const [key,state] of states){
        const load=key.split(',').map(Number);
        for(let e=0;e<4;e++)if(load[e]<3){
          const copy=[...load];copy[e]++;
          const k=copy.join(','),score=state.score+scores[t][e];
          if(!next.has(k)||score>next.get(k).score)next.set(k,{score,routes:[...state.routes,[e]]});
        }
      }
      states=next;
    }
    return states.get('3,3,3,3').routes;
  }
  function capacity(factor,dropless=false){
    const routes=native(), limit=Math.ceil(factor*12/4), before=counts(routes), seen=[0,0,0,0];
    const accepted=routes.map(r=>{const e=r[0];return dropless||++seen[e]<=limit?r:[];});
    return {limit,before,accepted,after:counts(accepted),dropped:accepted.filter(r=>!r.length).length};
  }
  function step(bias,gamma){const load=counts(native(bias));return bias.map((b,e)=>b+gamma*Math.sign(3-load[e]));}
  const api={scores,native,counts,metrics,expertChoice,balanced,capacity,step};
  if(typeof module!=='undefined'&&module.exports)module.exports=api; else root.RoutingLab=api;
})(typeof window!=='undefined'?window:this);
