function module(e,t,n){let u,a;n.link("@rocket.chat/ui-contexts",{useEndpoint(e){u=e}},0),n.link("@tanstack/react-query",{useQuery(e){a=e}},1),n.exportDefault(e=>{let t=u("GET","/v1/users.listByStatus");return a({queryKey:["pendingUsersCount",e],queryFn:async()=>t({status:"deactivated",inactiveReason:["pending_approval"],type:"user",count:1}),enabled:!!e,select:e=>e?.total})})}

