function module(t,e,a){let n,u,l,r;a.link("react/jsx-runtime",{jsx(t){n=t}},0),a.link("@rocket.chat/ui-contexts",{useRouteParameter(t){u=t}},1),a.link("./ChatsContextualBar",{default(t){l=t}},2),a.link("./ContactContextualBar",{default(t){r=t}},3),a.exportDefault(()=>{switch(u("tab")){case"contacts":return n(r,{});case"chats":return n(l,{});default:return null}})}

