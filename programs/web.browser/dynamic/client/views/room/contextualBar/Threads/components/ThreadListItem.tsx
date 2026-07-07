function module(e,s,t){let i,a,r,l,n,o,u,d,c,m;t.link("react/jsx-runtime",{jsx(e){i=e}},0),t.link("@rocket.chat/css-in-js",{css(e){a=e}},1),t.link("@rocket.chat/fuselage",{Palette(e){r=e}},2),t.link("@rocket.chat/ui-contexts",{useSetting(e){l=e},useUserId(e){n=e}},3),t.link("react",{useCallback(e){o=e},memo(e){u=e}},4),t.link("./ThreadListMessage",{default(e){d=e}},5),t.link("../../../../../hooks/useDecryptedMessage",{useDecryptedMessage(e){c=e}},6),t.link("../../../../../lib/normalizeThreadMessage",{normalizeThreadMessage(e){m=e}},7),t.exportDefault(u(({thread:e,unread:s,unreadUser:t,unreadGroup:u,onClick:k})=>{let p=n(),g=c(e),_=m({...e,msg:g}),{name:h=e.u.username}=e.u,f=!!p&&(e.replies?.includes(p)??!1),x=l("UI_Use_Real_Name")??!1,b=o(s=>{s.preventDefault(),s.stopPropagation(),k(e._id)},[k,e._id]);return i(d,{className:a`
				cursor: pointer;
				&:hover,
				&:focus {
					background: ${r.surface["surface-hover"]};
				}
				border-bottom: 1px solid ${r.stroke["stroke-extra-light"]} !important;
			`,tabIndex:0,_id:e._id,replies:e.tcount??0,tlm:e.tlm,ts:e.ts,participants:e.replies,name:x?h:e.u.username,username:e.u.username,unread:s.includes(e._id),mention:t.includes(e._id),all:u.includes(e._id),following:f,"data-id":e._id,msg:_??"",rid:e.rid,onClick:b,emoji:e?.emoji})}))}

