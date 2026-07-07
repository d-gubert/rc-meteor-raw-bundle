function module(e,i,t){let a,n,s,o,l,r,d,c,p,h,x,u;t.link("react/jsx-runtime",{jsx(e){a=e},jsxs(e){n=e},Fragment(e){s=e}},0),t.link("@react-aria/focus",{FocusScope(e){o=e}},1),t.link("@rocket.chat/css-in-js",{css(e){l=e}},2),t.link("@rocket.chat/fuselage",{Box(e){r=e}},3),t.link("@rocket.chat/ui-contexts",{useLayout(e){d=e},useLayoutSizes(e){c=e}},4),t.link("react",{memo(e){p=e}},5),t.link("./sidebar",{default(e){h=e}},6),t.link("./sidepanel",{default(e){x=e}},7),t.link("../../lib/constants",{NAVIGATION_REGION_ID(e){u=e}},8),t.exportDefault(p(()=>{let{isTablet:e,sidebar:i,sidePanel:{displaySidePanel:t}}=d(),{sidebar:p}=c(),b=l`
		position: absolute;
		user-select: none;
		transform: translate3d(-100%, 0, 0);
		-webkit-tap-highlight-color: rgba(0, 0, 0, 0);
		-webkit-user-drag: none;
		touch-action: pan-y;
		will-change: transform;

		.rtl & {
			transform: translate3d(200%, 0, 0);

			&.opened {
				box-shadow: rgba(0, 0, 0, 0.3) 0px 0px 15px 1px;
				transform: translate3d(0px, 0px, 0px);
			}
		}
	`,g=l`
		position: relative;
		z-index: 2;
		display: flex;
		height: 100%;
		user-select: none;
		transition: transform 0.3s;

		&.opened {
			box-shadow: rgba(0, 0, 0, 0.3) 0px 0px 15px 1px;
			transform: translate3d(0px, 0px, 0px);
		}

		.hidden-visibility {
			visibility: hidden;
		}
	`,m=l`
		position: absolute;
		z-index: 1;
		top: 0;
		left: 0;
		height: 100%;
		user-select: none;
		transition: opacity 0.3s;
		-webkit-tap-highlight-color: rgba(0, 0, 0, 0);
		touch-action: pan-y;
		-webkit-user-drag: none;

		&.opened {
			width: 100%;
			background-color: rgb(0, 0, 0);
			opacity: 0.8;
		}
	`,f=l`
		width: ${p};
		min-width: ${p};
		transition: transform 0.3s;

		&.collapsed {
			transform: translateX(-${p});
			margin-right: -${p};
		}
	`,k=!t||!e,y=!i.isCollapsed&&e,w=i.overlayed||i.isCollapsed&&e;return n(s,{children:[n(r,{id:u,className:[g,y&&"opened",e&&b].filter(Boolean),children:[k&&a(r,{className:[f,i.overlayed&&!y&&"collapsed hidden-visibility"],children:a(o,{children:a(h,{})})}),t&&a(r,{width:"x280",className:[w&&"hidden-visibility"],children:a(o,{children:a(x,{})})})]}),e&&a(r,{className:[m,!i.isCollapsed&&"opened"].filter(Boolean),onClick:()=>i.toggle()})]})}))}

