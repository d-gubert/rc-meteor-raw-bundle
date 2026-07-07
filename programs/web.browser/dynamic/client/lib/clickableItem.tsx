function module(e,t,o){let r,a,c;function s(e){let t=a`
		cursor: pointer;
		&:hover,
		&:focus {
			background: ${c.surface["surface-hover"]};
		}
		border-bottom: 1px solid ${c.stroke["stroke-extra-light"]} !important;
	`,o=o=>r(e,{className:t,tabIndex:0,...o});return o.displayName=`clickableItem(${e.displayName??e.name??"Component"})`,o}o.export({clickableItem:()=>s}),o.link("react/jsx-runtime",{jsx(e){r=e}},0),o.link("@rocket.chat/css-in-js",{css(e){a=e}},1),o.link("@rocket.chat/fuselage",{Palette(e){c=e}},2)}

