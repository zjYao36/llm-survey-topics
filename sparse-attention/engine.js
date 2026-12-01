(function (root) {
  'use strict';
  function softmax(a) { const m=Math.max(...a), e=a.map(x=>Math.exp(x-m)), z=e.reduce((x,y)=>x+y,0); return e.map(x=>x/z); }
  function topk(a,k) {return a.map((v,i)=>({v,i})).sort((x,y)=>y.v-x.v||x.i-y.i).slice(0,k).map(x=>x.i);}
  function selection(k=4,mode='token') {
    const logits=[3,-1,2.8,-.5,.3,.1,2.5,-2], values=[10,0,8,1,3,2,9,-1], full=softmax(logits);
    const selected=mode==='token'?topk(logits,k):topk([0,1,2,3].map(b=>(logits[2*b]+logits[2*b+1])/2),k/2).flatMap(b=>[2*b,2*b+1]);
    const p=softmax(selected.map(i=>logits[i]));
    return {logits,values,full,selected,retained:full.reduce((a,x,i)=>a+(selected.includes(i)?x:0),0),dense:full.reduce((a,x,i)=>a+x*values[i],0),sparse:p.reduce((a,x,j)=>a+x*values[selected[j]],0)};
  }
  function pool(a) {const fine=softmax([a,-a,1,1]);return {coarse:softmax([0,1])[0],fine:fine[0]+fine[1]};}
  function sol(delta) {
    const exactD=2*Math.exp(2), exactN=20*Math.exp(2), tailD=Math.exp(-delta)+Math.exp(delta), tailN=2*Math.exp(-delta)+4*Math.exp(delta);
    return {dense:(exactN+tailN)/(exactD+tailD),drop:10,approx:(exactN+6)/(exactD+2),tailMass:tailD/(exactD+tailD),approxMass:2/(exactD+2),tailD};
  }
  const api={softmax,topk,selection,pool,sol};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  root.SparseLab=api;
})(typeof window!=='undefined'?window:globalThis);
