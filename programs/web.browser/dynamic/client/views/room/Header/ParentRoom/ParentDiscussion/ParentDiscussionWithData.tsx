function module(o,n,e){let t,l,i;e.link("react/jsx-runtime",{jsx(o){t=o}},0),e.link("./ParentDiscussion",{default(o){l=o}},1),e.link("../../../../../hooks/useRoomInfoEndpoint",{useRoomInfoEndpoint(o){i=o}},2),e.exportDefault(({rid:o})=>{let{data:n,isPending:e,isError:u}=i(o);return u||!n?.room?null:t(l,{loading:e,room:n.room})})}

