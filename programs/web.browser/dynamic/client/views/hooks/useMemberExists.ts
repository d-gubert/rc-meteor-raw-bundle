function module(e,t,r){let s,u;r.export({useMemberExists:()=>n},!0),r.link("@rocket.chat/ui-contexts",{useEndpoint(e){s=e}},0),r.link("@tanstack/react-query",{useQuery(e){u=e}},1);let n=({roomId:e,username:t})=>{let r=s("GET","/v1/rooms.isMember");return u({queryKey:["rooms/isMember",e,t],queryFn:()=>r({roomId:e,username:t})})}}

