function module(e,t,s){let i,u;s.export({useOembedLayout:()=>a},!0),s.link("@rocket.chat/ui-contexts",{useLayout(e){i=e}},0),s.link("../list/MessageListContext",{useMessageListOembedEnabled(e){u=e}},1);let a=()=>{let e=u(),{isMobile:t}=i();return{enabled:e,maxWidth:t?"100%":368,maxHeight:368}}}

