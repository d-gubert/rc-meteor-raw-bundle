function module(e,t,r){let n,u;async function i(e){try{return(await u.fetchQuery({queryKey:["ee.features"],queryFn:n})).includes(e)}catch(e){return console.error("Error getting modules",e),!1}}r.export({hasLicense:()=>i}),r.link("../../../client/lib/fetchFeatures",{fetchFeatures(e){n=e}},0),r.link("../../../client/lib/queryClient",{queryClient(e){u=e}},1)}

