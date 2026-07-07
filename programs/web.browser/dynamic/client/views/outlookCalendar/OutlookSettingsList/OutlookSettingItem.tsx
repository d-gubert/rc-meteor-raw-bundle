function module(e,l,n){let r,t,c,a,i,o,s;n.link("react/jsx-runtime",{jsx(e){r=e},jsxs(e){t=e}},0),n.link("@rocket.chat/css-in-js",{css(e){c=e}},1),n.link("@rocket.chat/fuselage",{Box(e){a=e},Button(e){i=e},Palette(e){o=e}},2),n.link("react-i18next",{useTranslation(e){s=e}},3),n.exportDefault(({id:e,title:l,subTitle:n,enabled:d,handleEnable:u})=>{let{t:h}=s(),k=c`
		&:hover,
		&:focus {
			background: ${o.surface["surface-hover"]};
			.rcx-message {
				background: ${o.surface["surface-hover"]};
			}
		}
	`;return t(a,{borderBlockEndWidth:1,borderBlockEndColor:"stroke-extra-light",borderBlockEndStyle:"solid",className:k,pi:24,pb:16,display:"flex",justifyContent:"space-between",children:[t(a,{mie:8,children:[r(a,{fontScale:"h4",children:l}),r(a,{fontScale:"p2",children:n})]}),t(a,{children:["authentication"===e&&r(i,{small:!0,onClick:()=>u(!d),children:h("Disable")}),"authentication"!==e&&r(i,{primary:!d,small:!0,onClick:()=>u(!d),children:h(d?"Disable":"Enable")})]})]})})}

