function module(e,c,t){let a,n,o,r,l,s,i,u;t.link("react/jsx-runtime",{jsx(e){a=e},jsxs(e){n=e}},0),t.link("@rocket.chat/css-in-js",{css(e){o=e}},1),t.link("@rocket.chat/fuselage",{Box(e){r=e},Icon(e){l=e},Palette(e){s=e}},2),t.link("react-i18next",{useTranslation(e){i=e}},3),t.link("./ImageBox",{default(e){u=e}},4),t.exportDefault(({load:e,...c})=>{let{t}=i(),f=o`
		cursor: pointer;
		background: ${s.surface["surface-tint"]};

		&:hover,
		&:focus {
			background: ${s.surface["surface-hover"]};
		}
	`;return n(u,{className:f,...c,onClick:e,children:[a(l,{name:"image",color:"hint",size:"x64"}),a(r,{fontScale:"h2",color:"default",children:t("Click_to_load")})]})})}

