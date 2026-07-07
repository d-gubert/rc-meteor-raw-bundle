function module(e,r,t){t.export({createAsyncTransformChain:()=>n},!0);let n=(...e)=>{let r=e;return Object.assign(e=>r.reduce((e,r)=>e.then(r),Promise.resolve(e)),{use:e=>(r.push(e),()=>{r=r.filter(r=>r!==e)})})}}

