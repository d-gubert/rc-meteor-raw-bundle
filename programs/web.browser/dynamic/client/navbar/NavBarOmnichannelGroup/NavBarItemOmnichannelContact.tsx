function module(e,n,t){let i,a,c;t.link("react/jsx-runtime",{jsx(e){i=e}},0),t.link("@rocket.chat/fuselage",{NavBarItem(e){a=e}},1),t.link("./hooks/useOmnichannelContactAction",{useOmnichannelContactAction(e){c=e}},2),t.exportDefault(e=>{let{icon:n,isPressed:t,title:o,handleGoToContactCenter:l}=c();return i(a,{...e,icon:n,title:o,onClick:l,pressed:t,"aria-current":t?"page":void 0})})}

