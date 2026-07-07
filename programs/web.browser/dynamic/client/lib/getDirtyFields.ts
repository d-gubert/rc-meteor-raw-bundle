function module(e,r,t){t.export({getDirtyFields:()=>i},!0);let i=(e,r)=>Object.keys(r).reduce((t,i)=>(Array.isArray(r[i])?r[i].some(e=>!0===e):!0===r[i])?{...t,[i]:e[i]}:t,{})}

