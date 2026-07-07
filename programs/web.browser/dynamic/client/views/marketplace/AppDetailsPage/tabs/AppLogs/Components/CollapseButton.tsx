function module(e,t,l){let o,r,i,n,s,a;l.export({CollapseButton:()=>c},!0),l.link("react/jsx-runtime",{jsx(e){o=e},jsxs(e){r=e}},0),l.link("@rocket.chat/css-in-js",{css(e){i=e}},1),l.link("@rocket.chat/fuselage",{Box(e){n=e},Chevron(e){s=e},Palette(e){a=e}},2);let c=({regionId:e,children:t,expanded:l,onClick:c})=>{let u=i`
		background: ${a.surface["surface-light"]};

		&:hover {
			background: ${a.surface["surface-tint"]};
		}
	`;return o(n,{is:"dt",style:{whiteSpace:"nowrap",textOverflow:"ellipsis",overflow:"hidden"},children:r(n,{is:"button",role:"button",onClick:c,className:u,"aria-expanded":l,"aria-controls":e,display:"flex",flexDirection:"row",width:"full",focusable:!0,color:a.text["font-default"],children:[o(s,{size:32,down:!l,up:l,style:{alignSelf:"flex-start"}}),o(n,{pb:"x4",pi:"x4",fontWeight:"700",children:t})]})})}}

