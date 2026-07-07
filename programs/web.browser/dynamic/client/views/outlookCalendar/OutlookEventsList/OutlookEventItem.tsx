function module(e,l,o){let n,t,r,i,s,a,c,u,k,d,h,f;o.link("react/jsx-runtime",{jsx(e){n=e},jsxs(e){t=e}},0),o.link("@rocket.chat/css-in-js",{css(e){r=e}},1),o.link("@rocket.chat/fuselage",{Box(e){i=e},Button(e){s=e},Palette(e){a=e}},2),o.link("@rocket.chat/ui-contexts",{useSetModal(e){c=e}},3),o.link("react-i18next",{useTranslation(e){u=e}},4),o.link("../../../hooks/useFormatDateAndTime",{useFormatDateAndTime(e){k=e}},5),o.link("../../../hooks/usePreventPropagation",{usePreventPropagation(e){d=e}},6),o.link("../OutlookCalendarEventModal",{default(e){h=e}},7),o.link("../hooks/useOutlookOpenCall",{useOutlookOpenCall(e){f=e}},8);let p=r`
	&:hover {
		cursor: pointer;
	}

	&:hover,
	&:focus {
		background: ${a.surface["surface-hover"]};
	}
`;o.exportDefault(({subject:e,description:l,startTime:o,meetingUrl:r})=>{let{t:a}=u(),m=c(),x=k(),C=f(r),b=d(C);return t(i,{className:p,borderBlockEndWidth:1,borderBlockEndColor:"stroke-extra-light",borderBlockEndStyle:"solid",pi:24,pb:16,display:"flex",justifyContent:"space-between",onClick:()=>{m(n(h,{onClose:()=>m(null),onCancel:()=>m(null),subject:e,meetingUrl:r,description:l}))},children:[t(i,{children:[n(i,{fontScale:"h4",children:e}),n(i,{fontScale:"c1",children:x(o)})]}),n(i,{children:r&&n(s,{onClick:b,small:!0,children:a("Join")})})]})})}

