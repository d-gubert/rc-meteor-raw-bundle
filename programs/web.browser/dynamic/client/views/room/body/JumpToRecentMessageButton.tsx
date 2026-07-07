function module(t,e,i){let n,l,s,o,r,a;i.link("react/jsx-runtime",{jsx(t){n=t}},0),i.link("@rocket.chat/css-in-js",{css(t){l=t}},1),i.link("@rocket.chat/fuselage",{Box(t){s=t},Bubble(t){o=t}},2),i.link("@rocket.chat/tools",{isTruthy(t){r=t}},3),i.link("react",{useState(t){a=t}},4);let c=l`
	position: absolute;
	z-index: 2;
	bottom: 8px;
	left: 50%;
	user-select: none;
	transform: translate(-50%, 0);

	&.not {
		visibility: hidden;
	}

	&.clicked {
		animation: fadeout 1s linear forwards;
	}

	@keyframes fadeout {
		50% {
			visibility: visible;
			transform: translate(-50%, 150%);
		}
		100% {
			visibility: hidden;
			transform: translate(-50%, 150%);
			position: fixed;
		}
	}
`;i.exportDefault(({visible:t,onClick:e,text:i})=>{let[l,d]=a(!1);return n(s,{className:[c,!t&&"not",l&&"clicked"].filter(r),children:n(o,{icon:"arrow-down",onClick:()=>{e(),d(!0)},children:i})})})}

