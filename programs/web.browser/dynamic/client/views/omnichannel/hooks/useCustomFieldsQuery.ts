function module(e,t,u){let n,l,s;u.export({useCustomFieldsQuery:()=>i},!0),u.link("@rocket.chat/ui-contexts",{useEndpoint(e){n=e}},0),u.link("@tanstack/react-query",{useQuery(e){l=e}},1),u.link("../../../lib/queryKeys",{omnichannelQueryKeys(e){s=e}},2);let i=()=>{let e=n("GET","/v1/livechat/custom-fields");return l({queryKey:s.livechat.customFields(),queryFn:async()=>e()})}}

