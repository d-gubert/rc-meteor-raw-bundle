function module(e,t,r){let u,n,o;r.export({useUserInfoQuery:()=>s},!0),r.link("@rocket.chat/ui-contexts",{useEndpoint(e){u=e}},0),r.link("@tanstack/react-query",{keepPreviousData(e){n=e},useQuery(e){o=e}},1);let s=(e,t={placeholderData:n})=>{let r=u("GET","/v1/users.info");return o({queryKey:["users.info",e],queryFn:()=>r({...e}),...t})}}

