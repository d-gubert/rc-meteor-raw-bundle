function module(e,t,l){let r;l.export({apiCurlGetter:()=>i},!0),l.link("../../../../ee/lib/misc/Utilities",{Utilities(e){r=e}},0);let i=e=>(t,l)=>{let i=l.examples?.[t];return r.curl({url:e(l.computedPath),method:t,params:i?.params,query:i?.query,content:i?.content,headers:i?.headers,auth:""}).split("\n")}}

