function module(e,s,t){let r,u,a;t.export({useUserTeamsQuery:()=>n},!0),t.link("@rocket.chat/ui-contexts",{useEndpoint(e){r=e}},0),t.link("@tanstack/react-query",{useQuery(e){u=e}},1),t.link("../../../lib/queryKeys",{teamsQueryKeys(e){a=e}},2);let n=(e,s={})=>{let t=r("GET","/v1/users.listTeams");return u({queryKey:a.listUserTeams(e),queryFn:async()=>(await t({userId:e})).teams,...s})}}

