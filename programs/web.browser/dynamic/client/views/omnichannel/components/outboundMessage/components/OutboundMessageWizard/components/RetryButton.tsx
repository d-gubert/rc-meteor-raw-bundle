function module(t,n,e){let i,l,a,o;e.link("react/jsx-runtime",{jsx(t){i=t}},0),e.link("@rocket.chat/css-in-js",{css(t){l=t}},1),e.link("@rocket.chat/fuselage",{IconButton(t){a=t}},2),e.link("react-i18next",{useTranslation(t){o=t}},3);let c=l`
	i {
		font-family: 'RocketChat';
		font-style: normal;
	}
`;e.exportDefault(({loading:t,onClick:n})=>{let{t:e}=o();return i(a,{mini:!0,danger:!0,secondary:!0,className:c,disabled:t,"rcx-button--loading":t,icon:t?"loading":"reload",title:e(t?"Loading...":"Retry"),mis:4,onClick:()=>n()})})}

