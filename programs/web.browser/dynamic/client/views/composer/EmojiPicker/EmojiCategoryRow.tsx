function module(e,i,n){let o,t,r,l,c,a,m,s,k,d,h,g,j;n.link("react/jsx-runtime",{jsx(e){o=e},jsxs(e){t=e},Fragment(e){r=e}},0),n.link("@rocket.chat/css-in-js",{css(e){l=e}},1),n.link("@rocket.chat/fuselage",{Box(e){c=e}},2),n.link("@rocket.chat/ui-client",{EmojiPickerLoadMore(e){a=e},EmojiPickerNotFound(e){m=e},EmojiPickerCategoryWrapper(e){s=e}},3),n.link("react",{memo(e){k=e}},4),n.link("react-i18next",{useTranslation(e){d=e}},5),n.link("./EmojiElement",{default(e){h=e}},6),n.link("../../../../app/emoji/client",{isRowDivider(e){g=e},isLoadMore(e){j=e}},7),n.exportDefault(k(({item:e,handleLoadMore:i,handleSelectEmoji:n})=>{let{t:k}=d(),u=l`
		button {
			margin-right: 0.25rem;
			margin-bottom: 0.25rem;
			&:nth-child(9n) {
				margin-right: 0;
			}
		}
	`;return g(e)?o(r,{children:o(c,{is:"h4",fontScale:"c1",pb:8,id:`emoji-list-category-${e.category}`,children:k(e.i18n)})}):j(e)?o(a,{onClick:i,children:k("Load_more")}):t(s,{className:[u].filter(Boolean),children:[0===e.length&&o(m,{children:k("No_emojis_found")}),e.map(({emoji:e,image:i,category:t})=>o(h,{emoji:e,image:i,onClick:n},e+t))]})}))}

