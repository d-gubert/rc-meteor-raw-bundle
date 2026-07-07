function module(e,t,n){let o,a;n.export({useExternalComponentsQuery:()=>r},!0),n.link("@rocket.chat/ui-contexts",{useEndpoint(e){o=e}},0),n.link("@tanstack/react-query",{useQuery(e){a=e}},1);let r=()=>{let e=o("GET","/apps/externalComponents");return a({queryKey:["apps/external-components"],queryFn:async({signal:t})=>(await e(void 0,{signal:t})).externalComponents,staleTime:1e4})}}

