function module(e,t,n){let r,i,l,o,a,c;n.link("react/jsx-runtime",{jsx(e){r=e}},0),n.link("@rocket.chat/css-in-js",{css(e){i=e}},1),n.link("@rocket.chat/fuselage",{Box(e){l=e},Bubble(e){o=e}},2),n.link("react",{useMemo(e){a=e}},3),n.link("react-i18next",{useTranslation(e){c=e}},4),n.exportDefault(({uploads:e})=>{let{t}=c(),{percentage:n,count:s}=a(()=>{let t=e.filter(e=>!e.error),n=t.filter(e=>e.percentage<100);return 0===n.length?{percentage:0,count:0}:{percentage:Math.round(t.reduce((e,t)=>e+t.percentage,0)/t.length),count:n.length}},[e]),u=a(()=>i`
			position: relative;
			display: flex;
			justify-content: center;
			z-index: 3;

			& .rcx-bubble__item {
				position: relative;

				> span {
					z-index: 2;
				}

				&::after {
					content: '';
					position: absolute;
					left: 0;
					top: 0;
					width: ${n}%;
					height: 100%;
					transition: width 0.3s ease-out;
					background-color: var(--rcx-color-button-background-primary-press, #10529e);
				}
			}
		`,[n]);return 0===s?null:r(l,{className:u,mbs:8,children:r(o,{role:"status",children:`${n}% ${t("Uploading__count__file",{count:s})}`})})})}

