function module(i,t,e){let n,r,a;e.link("react/jsx-runtime",{jsx(i){n=i}},0),e.link("@rocket.chat/css-in-js",{css(i){r=i}},1),e.link("@rocket.chat/fuselage",{Box(i){a=i}},2),e.exportDefault(({className:i,...t})=>{let e=r`
		@media print {
			overflow: visible !important; /* 1 */
			height: auto !important; /* 1 */
			max-height: none !important; /* 1 */
			flex-shrink: 0 !important; /* 1 */
		}

		@media (width <= 767px) {
			transition:
				right 0.25s cubic-bezier(0.5, 0, 0.1, 1),
				transform 0.1s linear;
			will-change: transform;
		}
	`;return n(a,{is:"main",id:"main-content",className:[e,i],position:"relative",zIndex:0,display:"flex",flexDirection:"column",flexGrow:1,flexShrink:1,flexBasis:"100%",width:"1vw",height:"100%",...t})})}

