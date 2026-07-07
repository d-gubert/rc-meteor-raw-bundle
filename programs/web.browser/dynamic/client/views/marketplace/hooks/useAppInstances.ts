function module(e,t,u){let n,s,r;u.export({useAppInstances:()=>a},!0),u.link("@rocket.chat/ui-contexts",{useEndpoint(e){n=e}},0),u.link("@tanstack/react-query",{useQuery(e){s=e}},1),u.link("../../../lib/queryKeys",{marketplaceQueryKeys(e){r=e}},2);let a=({appId:e})=>{let t=n("GET","/apps/:id/status",{id:e});return s({queryKey:r.appStatus(e),queryFn:()=>t()})}}

