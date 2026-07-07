function module(e,t,n){let i,l;n.export({fireGlobalEvent:()=>a},!0),n.link("./fireGlobalEventBase",{fireGlobalEventBase(e){i=e}},0),n.link("../settings",{settings(e){l=e}},1);let a=(e,t)=>{let n=i(e,t),a=l.peek("Iframe_Integration_send_enable");void 0!==a&&n(a,l.peek("Iframe_Integration_send_target_origin")??"*")}}

