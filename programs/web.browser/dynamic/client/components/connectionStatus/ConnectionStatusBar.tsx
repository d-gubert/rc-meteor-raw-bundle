function module(n,t,e){let c,o,a,s,i,r,l,u,d,x;e.link("react/jsx-runtime",{jsx(n){c=n},jsxs(n){o=n}},0),e.link("@rocket.chat/css-in-js",{css(n){a=n}},1),e.link("@rocket.chat/fuselage",{Box(n){s=n},Button(n){i=n},Icon(n){r=n},Palette(n){l=n}},2),e.link("@rocket.chat/ui-contexts",{useConnectionStatus(n){u=n}},3),e.link("react-i18next",{useTranslation(n){d=n}},4),e.link("./useReconnectCountdown",{useReconnectCountdown(n){x=n}},5);let f=a`
	color: ${l.statusColor["status-font-on-warning"]};
	background-color: ${l.surface["surface-tint"]};
	border-color: ${l.statusColor["status-font-on-warning"]};

	position: fixed;
	z-index: 1000000;

	display: flex;
	justify-content: space-between;
	align-items: center;

	.rcx-connection-status-bar--wrapper {
		display: flex;
		align-items: center;
		column-gap: 8px;
	}
	.rcx-connection-status-bar--content {
		display: flex;
		align-items: center;
		column-gap: 8px;
	}
	.rcx-connection-status-bar--info {
		color: ${l.text["font-default"]};
	}
`;e.exportDefault(function(){let{connected:n,retryTime:t,status:e,reconnect:a}=u(),l=x(t,e),{t:p}=d();return n?null:o(s,{className:f,"rcx-connection-status-bar":!0,insetBlockStart:0,pb:4,pi:12,width:"100%",borderBlockEndWidth:2,role:"alert",fontScale:"p2",children:[o("span",{className:"rcx-connection-status-bar--wrapper",children:[c(r,{name:"warning"}),o("span",{className:"rcx-connection-status-bar--content",children:[c("strong",{children:p("meteor_status",{context:e})}),["waiting","failed","offline"].includes(e)&&c("span",{className:"rcx-connection-status-bar--info",children:"waiting"===e?p("meteor_status_reconnect_in",{count:l}):p("meteor_status_try_again_later")})]})]}),c(i,{primary:!0,onClick:a,small:!0,disabled:["connected","connecting"].includes(e),children:p("Connect")})]})})}

