function module(e,t,i){let n,o,l,r,a,m;i.link("react/jsx-runtime",{jsx(e){n=e}},0),i.link("@rocket.chat/css-in-js",{css(e){o=e}},1),i.link("@rocket.chat/fuselage",{IconButton(e){l=e}},2),i.link("dompurify",{default(e){r=e}},3),i.link("react",{memo(e){a=e}},4),i.link("../../../contexts/EmojiPickerContext",{usePreviewEmoji(e){m=e}},5),i.exportDefault(a(({emoji:e,image:t,onClick:i,small:a=!1,...s})=>{let{handlePreview:u,handleRemovePreview:c}=m();if(!t)return null;let k=o`
		> .emoji,
		.emojione {
			width: 1.125rem;
			height: 1.125rem;
		}
	`,d=n("div",{dangerouslySetInnerHTML:{__html:r.sanitize(t)}});return n(l,{...a&&{className:k},small:a,medium:!a,onMouseEnter:()=>u(t,e),onMouseLeave:c,onClick:i,"data-emoji":e,"aria-label":e,icon:d,...s})}))}

