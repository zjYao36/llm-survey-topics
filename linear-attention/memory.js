(function(root){
 'use strict';
 const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
 const read=(S,q)=>S[0].map((_,j)=>S.reduce((sum,row,i)=>sum+row[j]*q[i],0));
 function update(S,k,v,beta=1,decay=null,additive=false){
  const old=S.map((row,i)=>row.map(x=>x*(decay===null?1:typeof decay==='number'?decay:decay[i])));
  const pred=read(old,k);
  const error=v.map((x,j)=>additive?x:x-pred[j]);
  const state=old.map((row,i)=>row.map((x,j)=>x+(additive?1:beta)*k[i]*error[j]));
  return {state,pred,error};
 }
 const api={dot,read,update};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else root.MemoryRules=api;
})(typeof window!=='undefined'?window:globalThis);
