function module(t,e,n){let i,o,a,c,r;n.link("react/jsx-runtime",{jsx(t){i=t}},0),n.link("@rocket.chat/css-in-js",{css(t){o=t}},1),n.link("@rocket.chat/fuselage",{Button(t){a=t}},2),n.link("@rocket.chat/ui-contexts",{useRouter(t){c=t}},3),n.link("react-i18next",{useTranslation(t){r=t}},4),n.exportDefault(()=>{let{t}=r(),e=c().getLocationPathname(),n=o`
		position: absolute;
		top: 2px;
		left: 2px;
		z-index: 99;
		&:not(:focus) {
			width: 1px;
			height: 1px;
			padding: 0;
			overflow: hidden;
			clip: rect(1px, 1px, 1px, 1px);
			border: 0;
		}
	`;return i(a,{className:n,is:"a",href:`${e}#main-content`,primary:!0,children:t("Skip_to_main_content")})})}

