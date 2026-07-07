function module(e,t,i){let n,l,o;i.export({getURL:()=>c},!0),i.link("../../../client/lib/settings",{settings(e){n=e}},0),i.link("../lib/getURL",{getURLWithoutSettings(e){l=e}},1),i.link("../rocketchat.info",{Info(e){o=e}},2);let c=function(e,t={},i,c){let s=n.peek("CDN_PREFIX")||"",g=n.peek("Site_Url")||"";return c&&(e+=`${e.includes("?")?"&":"?"}cacheKey=${o.version}`),l(e,t,s,g,i)}}

