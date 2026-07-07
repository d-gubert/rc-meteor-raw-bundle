function module(o,r,e){let t,n;e.export({replyBroadcast:()=>a},!0),e.link("../../../providers/RouterProvider",{router(o){t=o}},0),e.link("../../rooms/roomCoordinator",{roomCoordinator(o){n=o}},1);let a=async(o,r)=>{let{msg:e,...a}=t.getSearchParameters();n.openRouteLink("d",{name:r.u.username},{...a,reply:r._id})}}

