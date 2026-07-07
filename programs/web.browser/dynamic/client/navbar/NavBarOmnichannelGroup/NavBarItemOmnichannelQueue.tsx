function module(e,n,t){let i,l,u;t.link("react/jsx-runtime",{jsx(e){i=e}},0),t.link("@rocket.chat/fuselage",{NavBarItem(e){l=e}},1),t.link("./hooks/useOmnichannelQueueAction",{useOmnichannelQueueAction(e){u=e}},2),t.exportDefault(e=>{let{isEnabled:n,title:t,icon:a,isPressed:c,handleGoToQueue:o}=u();return n?i(l,{...e,icon:a,title:t,onClick:o,pressed:c,"aria-current":c?"page":void 0}):null})}

