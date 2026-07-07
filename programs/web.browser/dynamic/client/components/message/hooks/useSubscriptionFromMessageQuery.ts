function module(e,t,s){let r,u;s.export({useSubscriptionFromMessageQuery:()=>n},!0),s.link("@tanstack/react-query",{useQuery(e){r=e}},0),s.link("../../../views/room/contexts/ChatContext",{useChat(e){u=e}},1);let n=e=>{let t=u();return r({queryKey:["messages",e._id,"subscription"],queryFn:async()=>t?.data.getSubscriptionFromMessage(e)??null})}}

