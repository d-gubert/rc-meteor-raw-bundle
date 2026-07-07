function module(e,i,t){let a,o,n,s,r,d,l,h;t.link("react/jsx-runtime",{jsx(e){a=e},jsxs(e){o=e}},0),t.link("@react-aria/focus",{FocusScope(e){n=e}},1),t.link("@rocket.chat/css-in-js",{css(e){s=e}},2),t.link("@rocket.chat/fuselage",{Box(e){r=e}},3),t.link("@rocket.chat/ui-contexts",{useLayout(e){d=e}},4),t.link("react",{memo(e){l=e}},5),t.link("./Sidebar",{default(e){h=e}},6),t.exportDefault(l(()=>{let{sidebar:e}=d(),i=s`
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
	`,t=s`
		position: relative;
		z-index: 2;
		display: flex;
		flex-direction: column;
		height: 100%;
		user-select: none;
		transition: transform 0.3s;
		width: var(--sidebar-width);
		min-width: var(--sidebar-width);

		> .rcx-sidebar:not(:last-child) {
			visibility: hidden;
		}

		&.opened {
			box-shadow: rgba(0, 0, 0, 0.3) 0px 0px 15px 1px;
			transform: translate3d(0px, 0px, 0px);
		}

		/* // 768px to 1599px
		// using em unit base 16
		@media (max-width: 48em) {
			width: 80%;
			min-width: 80%;
		} */

		// 1600px to 1919px
		// using em unit base 16
		@media (min-width: 100em) {
			width: var(--sidebar-md-width);
			min-width: var(--sidebar-md-width);
		}

		// 1920px and up
		// using em unit base 16
		@media (min-width: 120em) {
			width: var(--sidebar-lg-width);
			min-width: var(--sidebar-lg-width);
		}
	`,l=s`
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
	`;return o(n,{children:[a(r,{id:"sidebar-region",className:["rcx-sidebar",!e.isCollapsed&&e.shouldToggle&&"opened",t,e.shouldToggle&&i].filter(Boolean),children:a(h,{})}),e.shouldToggle&&a(r,{className:[l,!e.isCollapsed&&"opened"].filter(Boolean),onClick:()=>e.toggle()})]})}))}

