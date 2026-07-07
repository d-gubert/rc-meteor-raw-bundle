function module(t,e,a){let s,n,i,o,c,l,r,m,u,d,h,k;a.link("react/jsx-runtime",{jsx(t){s=t},jsxs(t){n=t}},0),a.link("@rocket.chat/css-in-js",{css(t){i=t}},1),a.link("@rocket.chat/fuselage",{IconButton(t){o=t},Box(t){c=t},Margins(t){l=t}},2),a.link("@rocket.chat/ui-client",{useUserDisplayName(t){r=t}},3),a.link("react",{memo(t){m=t}},4),a.link("react-i18next",{useTranslation(t){u=t}},5),a.link("../../../../components/message/content/attachments/QuoteAttachment",{QuoteAttachment(t){d=t}},6),a.link("../../../../providers/AttachmentProvider",{default(t){h=t}},7),a.link("../../contexts/ChatContext",{useChat(t){k=t}},8),a.exportDefault(m(({reply:t})=>{let{t:e}=u(),a=k(),m=r(t?.u),p=i`
		position: absolute;
		right: 0.5rem;
		top: 0.75rem;
	`;return s(l,{block:4,children:n(c,{display:"flex",position:"relative",children:[s(h,{children:s(d,{attachment:{text:t.msg,md:t.md,author_name:t.alias||m,author_icon:`/avatar/${t.u.username}`,ts:t.ts,attachments:t?.attachments?.map(t=>({...t,collapsed:!0})),collapsed:!0}})}),s(c,{className:p,"data-mid":t._id,onClick:()=>{a?.composer?.dismissQuotedMessage(t._id)},children:s(o,{mini:!0,icon:"cross","aria-label":e("Dismiss_quoted_message")})})]})})}))}

