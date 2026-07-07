function module(e,r,a){let t,l,s,c,i;a.link("react/jsx-runtime",{jsx(e){t=e}},0),a.link("@rocket.chat/css-in-js",{css(e){l=e}},1),a.link("@rocket.chat/fuselage",{Box(e){s=e},Palette(e){c=e}},2),a.link("react",{forwardRef(e){i=e}},3);let o=l`
	&:hover {
		cursor: pointer;
		background: ${c.surface["surface-hover"]};
	}
`,n=i(function({item:e,...r},a){return t(s,{ref:a,role:"listitem","aria-label":e.name,display:"flex",pb:12,pi:24,borderRadius:4,className:o,...r})});a.exportDefault(n)}

