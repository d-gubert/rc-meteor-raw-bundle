function module(e,s,i){let t,a,n,r,l;i.link("react/jsx-runtime",{jsx(e){t=e}},0),i.link("@rocket.chat/css-in-js",{css(e){a=e}},1),i.link("@rocket.chat/fuselage",{Box(e){n=e},Bubble(e){r=e}},2),i.link("react-i18next",{useTranslation(e){l=e}},3);let c=a`
	position: relative;
	display: flex;
	justify-content: center;
	z-index: 3;
`;i.exportDefault(({count:e,onJumpButtonClick:s,onMarkAsReadButtonClick:i})=>{let{t:a}=l();return t(n,{className:c,mbs:8,children:t(r,{onClick:s,onDismiss:i,icon:"arrow-up",dismissProps:{title:a("Mark_as_read"),"aria-label":`${a("Mark_as_read")}`},children:a("unread_messages_counter",{count:e})})})})}

