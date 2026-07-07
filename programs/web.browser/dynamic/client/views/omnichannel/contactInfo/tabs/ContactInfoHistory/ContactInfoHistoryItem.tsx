function module(e,n,i){let o,l,c,s,t,r,a,d,u,h,m,k,f,x,g,p,v,b,C;i.link("react/jsx-runtime",{jsx(e){o=e},jsxs(e){l=e}},0),i.link("@rocket.chat/css-in-js",{css(e){c=e}},1),i.link("@rocket.chat/fuselage",{Box(e){s=e},Palette(e){t=e},IconButton(e){r=e},Icon(e){a=e},MessageGenericPreview(e){d=e},MessageGenericPreviewContent(e){u=e},MessageGenericPreviewDescription(e){h=e},MessageGenericPreviewTitle(e){m=e}},2),i.link("@rocket.chat/ui-contexts",{useSetModal(e){k=e}},3),i.link("react-i18next",{useTranslation(e){f=e}},4),i.link("../../../../../components/RoomIcon/OmnichannelRoomIcon",{OmnichannelRoomIcon(e){x=e}},5),i.link("../../../../../hooks/useHasLicenseModule",{useHasLicenseModule(e){g=e}},6),i.link("../../../../../hooks/usePreventPropagation",{usePreventPropagation(e){p=e}},7),i.link("../../../../../hooks/useTimeFromNow",{useTimeFromNow(e){v=e}},8),i.link("../../../hooks/useOmnichannelSource",{useOmnichannelSource(e){b=e}},9),i.link("../../AdvancedContactModal",{default(e){C=e}},10),i.exportDefault(({source:e,lastMessage:n,verified:i,onClick:P})=>{let{t:w}=f(),M=v(!0),I=k(),y=p(),{data:S=!1}=g("contact-id-verification"),{getSourceName:j}=b(),B=c`
		&:hover {
			cursor: pointer;
		}

		&:hover,
		&:focus {
			background: ${t.surface["surface-hover"]};
		}
	`;return l(s,{tabIndex:0,role:"listitem","aria-label":j(e),borderBlockEndWidth:1,borderBlockEndColor:"stroke-extra-light",borderBlockEndStyle:"solid",className:["rcx-box--animated",B],pi:24,pb:12,display:"flex",flexDirection:"column",onClick:P,children:[l(s,{display:"flex",justifyContent:"space-between",children:[l(s,{display:"flex",alignItems:"center",children:[e&&o(x,{source:e,size:"x18",placement:"default"}),e&&o(s,{mi:4,fontScale:"p2b",children:j(e)}),n&&o(s,{mis:4,fontScale:"c1",children:M(n.ts)})]}),o(s,{mis:4,is:"span",onClick:y,children:S&&i?o(a,{title:w("Verified"),mis:4,size:"x16",name:"success-circle",color:"stroke-highlight"}):o(r,{title:w("Unverified"),onClick:()=>I(o(C,{onCancel:()=>I(null)})),icon:"question-mark",tiny:!0})})]}),n?.msg.trim()&&o(s,{width:"full",mbs:8,children:o(d,{children:l(u,{children:[l(m,{children:[w("Closing_chat_message"),":"]}),o(h,{clamp:!0,children:n?.msg})]})})})]})})}

