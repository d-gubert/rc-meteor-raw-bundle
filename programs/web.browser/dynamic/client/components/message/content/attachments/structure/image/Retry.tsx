function module(e,r,t){let c,n,s,a,l,o,i,u;t.link("react/jsx-runtime",{jsx(e){c=e},jsxs(e){n=e}},0),t.link("@rocket.chat/css-in-js",{css(e){s=e}},1),t.link("@rocket.chat/fuselage",{Box(e){a=e},Icon(e){l=e},Palette(e){o=e}},2),t.link("react-i18next",{useTranslation(e){i=e}},3),t.link("./ImageBox",{default(e){u=e}},4),t.exportDefault(({retry:e})=>{let{t:r}=i(),t=s`
		cursor: pointer;
		background: ${o.surface["surface-tint"]};

		&:hover,
		&:focus {
			background: ${o.surface["surface-hover"]};
		}
	`;return n(u,{className:t,onClick:e,size:"x160",children:[c(l,{name:"refresh",color:"hint",size:"x64"}),c(a,{fontScale:"h3",color:"default",textAlign:"center",children:r("Retry")})]})})}

