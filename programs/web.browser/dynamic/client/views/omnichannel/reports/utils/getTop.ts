function module(e,t,l){l.export({getTop:()=>r},!0);let r=(e=5,t,l)=>{if(t.length<e)return t;let r=t.slice(0,e),u=t.slice(e).reduce((e,t)=>e+t.value,0);return u>0?[...r,l(u)]:r}}

