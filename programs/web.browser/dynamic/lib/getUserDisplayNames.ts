function module(e,r,i){let l;i.export({getUserDisplayNames:()=>n},!0),i.link("./utils/normalizeUsername",{normalizeUsername(e){l=e}},0);let n=(e,r,i)=>{if(!r)throw Error("Username is required");let n=l(r);return i&&e?[e,n]:[n]}}

