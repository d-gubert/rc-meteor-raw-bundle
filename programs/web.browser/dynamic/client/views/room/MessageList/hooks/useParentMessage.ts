function module(e,a,n){let s,t;n.export({useParentMessage:()=>r},!0),n.link("@tanstack/react-query",{useQuery(e){s=e}},0),n.link("../../../../../app/ui-message/client/findParentMessage",{findParentMessage(e){t=e}},1);let r=e=>s({queryKey:["parent-message",{mid:e}],queryFn:async()=>t(e)})}

