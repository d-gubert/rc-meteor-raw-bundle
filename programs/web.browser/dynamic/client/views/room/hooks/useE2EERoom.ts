function module(e,t,n){let o,u;n.export({useE2EERoom:()=>r},!0),n.link("@tanstack/react-query",{useQuery(e){o=e}},0),n.link("../../../lib/e2ee",{e2e(e){u=e}},1);let r=e=>{let{data:t}=o({queryKey:["e2eRoom",e],queryFn:()=>u.getInstanceByRoomId(e)});return t}}

