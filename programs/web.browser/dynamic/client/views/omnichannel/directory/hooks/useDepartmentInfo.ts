function module(e,t,n){let r,u;n.export({useDepartmentInfo:()=>a},!0),n.link("@rocket.chat/ui-contexts",{useEndpoint(e){r=e}},0),n.link("@tanstack/react-query",{useQuery(e){u=e}},1);let a=e=>{let t=r("GET","/v1/livechat/department/:_id",{_id:e});return u({queryKey:["livechat/department",e],queryFn:()=>t({})})}}

