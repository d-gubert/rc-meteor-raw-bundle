function module(e,t,s){let i,n;s.export({useLogsDistinctValues:()=>u},!0),s.link("@rocket.chat/ui-contexts",{useEndpoint(e){i=e}},0),s.link("@tanstack/react-query",{useQuery(e){n=e}},1);let u=e=>{let t=i("GET","/apps/:id/logs/distinctValues",{id:e});return n({queryKey:["app-logs-filter-distinct-values",e],queryFn:async()=>t()})}}

