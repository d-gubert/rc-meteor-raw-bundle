function module(t,e,n){let o,a,i;n.export({useToggleReactionMutation:()=>r},!0),n.link("@rocket.chat/ui-contexts",{useEndpoint(t){o=t},useUserId(t){a=t}},0),n.link("@tanstack/react-query",{useMutation(t){i=t}},1);let r=t=>{let e=a(),n=o("POST","/v1/chat.react");return i({mutationFn:async({mid:t,reaction:o})=>{if(!e)throw Error("Not logged in");await n({messageId:t,reaction:o})},...t})}}

