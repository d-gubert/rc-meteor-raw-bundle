function module(e,l,t){let i,n,a;t.link("react/jsx-runtime",{jsx(e){i=e}},0),t.link("@rocket.chat/styled",{default(e){n=e}},1),t.link("../lib/utils/renderEmoji",{getEmojiClassNameAndDataTitle(e){a=e}},2);let o=n("span",({fillContainer:e,...l})=>l)`
	${({fillContainer:e})=>e?`
				display: inline-block;
				width: 100%;
				height: 100%;
				margin: 0;`:""}
`;t.exportDefault(function({emojiHandle:e,className:l,fillContainer:t}){let{className:n,image:r,...s}=a(e);return i(o,{className:[n,l].filter(Boolean).join(" "),style:r?.length?{backgroundImage:r}:void 0,fillContainer:t,...s})})}

