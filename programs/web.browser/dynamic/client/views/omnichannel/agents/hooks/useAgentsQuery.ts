function module(e,t,n){let u,r,s;n.export({useAgentsQuery:()=>l},!0),n.link("@rocket.chat/ui-contexts",{useEndpoint(e){u=e}},0),n.link("@tanstack/react-query",{useQuery(e){r=e}},1),n.link("../../../../lib/queryKeys",{omnichannelQueryKeys(e){s=e}},2);let l=(e={})=>{let t=u("GET","/v1/livechat/users/agent");return r({queryKey:s.agents(e),queryFn:()=>t(e)})}}

