function module(t,e,n){let o,s,u;function r(t,e,{keys:n,...a}={keys:{}}){let i=s(t,e,n),c=o();return u({mutationFn:i,onError:t=>{c({type:"error",message:t})},...a})}n.export({useEndpointMutation:()=>r}),n.link("@rocket.chat/ui-contexts",{useToastMessageDispatch(t){o=t},useEndpoint(t){s=t}},0),n.link("@tanstack/react-query",{useMutation(t){u=t}},1)}

