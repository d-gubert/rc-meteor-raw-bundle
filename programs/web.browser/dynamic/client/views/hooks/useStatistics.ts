function module(e,t,s){let i,n;s.export({useStatistics:()=>r},!0),s.link("@rocket.chat/ui-contexts",{useEndpoint(e){i=e}},0),s.link("@tanstack/react-query",{useQuery(e){n=e}},1);let r=({refresh:e}={refresh:"false"})=>{let t=i("GET","/v1/statistics");return n({queryKey:["analytics"],queryFn:()=>t({refresh:e}),staleTime:6e5})}}

