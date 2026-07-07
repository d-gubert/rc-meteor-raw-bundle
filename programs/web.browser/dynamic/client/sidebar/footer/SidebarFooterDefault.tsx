function module(e,t,i){let r,a,o,n,l,s,c,d,k,u,h;i.link("react/jsx-runtime",{jsx(e){r=e},jsxs(e){a=e}},0),i.link("@rocket.chat/css-in-js",{css(e){o=e}},1),i.link("@rocket.chat/fuselage",{Box(e){n=e},SidebarDivider(e){l=e},Palette(e){s=e},SidebarFooter(e){c=e}},2),i.link("@rocket.chat/ui-client",{useThemeMode(e){d=e}},3),i.link("@rocket.chat/ui-contexts",{useSetting(e){k=e}},4),i.link("dompurify",{default(e){u=e}},5),i.link("./SidebarFooterWatermark",{SidebarFooterWatermark(e){h=e}},6),i.exportDefault(()=>{let[,,e]=d(),t=k("dark"===e?"Layout_Sidenav_Footer_Dark":"Layout_Sidenav_Footer","").trim(),i=o`
		& img {
			max-width: 100%;
			height: 100%;
		}

		& a:any-link {
			color: ${s.text["font-info"]};
		}
	`;return a(c,{children:[r(l,{}),r(n,{is:"footer",pb:12,pi:16,height:"x48",width:"auto",className:i,dangerouslySetInnerHTML:{__html:u.sanitize(t)}}),r(h,{})]})})}

