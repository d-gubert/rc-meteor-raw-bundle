function module(t,e,r){let a,l,n,s,c,i,u,o,d,h,m,k,f,A,g,x,b;r.export({QuoteAttachment:()=>j},!0),r.link("react/jsx-runtime",{jsx(t){a=t},jsxs(t){l=t},Fragment(t){n=t}},0),r.link("@rocket.chat/css-in-js",{css(t){s=t}},1),r.link("@rocket.chat/fuselage",{Palette(t){c=t}},2),r.link("@rocket.chat/ui-contexts",{useUserPreference(t){i=t}},3),r.link("../../../../hooks/useTimeAgo",{useTimeAgo(t){u=t}},4),r.link("../../MessageContentBody",{default(t){o=t}},5),r.link("../Attachments",{default(t){d=t}},6),r.link("./structure/AttachmentAuthor",{default(t){h=t}},7),r.link("./structure/AttachmentAuthorAvatar",{default(t){m=t}},8),r.link("./structure/AttachmentAuthorName",{default(t){k=t}},9),r.link("./structure/AttachmentAuthorTimestamp",{default(t){f=t}},10),r.link("./structure/AttachmentContent",{default(t){A=t}},11),r.link("./structure/AttachmentDetails",{default(t){g=t}},12),r.link("./structure/AttachmentInner",{default(t){x=t}},13),r.link("./structure/AttachmentMessageLink",{default(t){b=t}},14);let _=s`
	.rcx-attachment__details {
		.rcx-message-body {
			color: ${c.text["font-default"]};
		}
	}
	&:hover,
	&:focus {
		.rcx-attachment__details {
			background: ${c.surface["surface-hover"]};
			border-color: ${c.stroke["stroke-light"]};
			border-inline-start-color: ${c.stroke["stroke-medium"]};
		}
	}
`,j=({attachment:t})=>{let e=u(),r=i("displayAvatars");return a(n,{children:a(A,{className:_,width:"full",children:l(g,{is:"blockquote",borderRadius:"x2",borderWidth:"default",borderStyle:"solid",borderColor:"extra-light",borderInlineStartColor:"light",children:[l(h,{children:[r&&a(m,{url:t.author_icon}),a(k,{...t.author_link&&{is:"a",href:t.author_link,target:"_blank",color:"default"},children:t.author_name}),t.ts&&a(f,{children:e(t.ts)}),t.message_link&&a(b,{href:t.message_link})]}),t.attachments&&a(x,{children:a(d,{attachments:t.attachments,id:t.attachments[0]?.title_link})}),t.md?a(o,{md:t.md}):t.text.substring(t.text.indexOf("\n")+1)]})})})}}

