function module(e,t,i){let n,s,a,c,r,l,o,u,d,h;i.link("react/jsx-runtime",{jsx(e){n=e},jsxs(e){s=e},Fragment(e){a=e}},0),i.link("@rocket.chat/css-in-js",{css(e){c=e}},1),i.link("@rocket.chat/fuselage",{Box(e){r=e}},2),i.link("@rocket.chat/ui-client",{useDocumentTitle(e){l=e}},3),i.link("@rocket.chat/ui-contexts",{useSetting(e){o=e}},4),i.link("react",{useEffect(e){u=e},useCallback(e){d=e}},5),i.link("./hooks/useUnreadMessages",{useUnreadMessages(e){h=e}},6),i.exportDefault(({children:e})=>{l(o("Site_Name",""),!1);let{title:t,key:i}=l(h(),!1),k=d(e=>{e&&e.parentElement?.ariaHidden!=="true"&&e.focus()},[]);return u(()=>{document.title=t},[t]),s(a,{children:[n(r,{tabIndex:-1,ref:k,className:c`
					position: absolute;
					width: 1px;
					height: 1px;
					padding: 0;
					margin: -1px;
					overflow: hidden;
					clip: rect(0, 0, 0, 0);
					white-space: nowrap;
					border-width: 0;
				`,children:t},i),e]})})}

