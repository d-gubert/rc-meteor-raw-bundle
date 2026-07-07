function module(e,t,i){let s,n,o,a;i.link("react/jsx-runtime",{jsx(e){s=e}},0),i.link("@rocket.chat/css-in-js",{css(e){n=e}},1),i.link("@rocket.chat/fuselage",{Box(e){o=e}},2),i.link("@rocket.chat/ui-contexts",{useLayout(e){a=e}},3);let l=n`
	&.rc-message-box {
		position: relative;
		width: 100%;
		padding: 0 24px;

		&.embedded {
			min-height: 36px;
			padding: 0;

			& .users-typing {
				display: none;
			}

			& .formatting-tips {
				display: none;
			}
		}
	}
`;i.exportDefault(({children:e,...t})=>{let{isEmbedded:i}=a();return s(o,{is:"footer",className:[l,"rc-message-box",i&&"embedded"].filter(Boolean),...t,children:e})})}

