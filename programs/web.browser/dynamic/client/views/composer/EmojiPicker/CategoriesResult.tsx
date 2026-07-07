function module(e,t,n){let r,i,o,l,c,a,s,u,m;n.link("react/jsx-runtime",{jsx(e){r=e}},0),n.link("@rocket.chat/css-in-js",{css(e){i=e}},1),n.link("@rocket.chat/fuselage",{Box(e){o=e}},2),n.link("@rocket.chat/ui-client",{VirtualizedScrollbars(e){l=e}},3),n.link("react",{forwardRef(e){c=e},memo(e){a=e},useRef(e){s=e}},4),n.link("react-virtuoso",{Virtuoso(e){u=e}},5),n.link("./EmojiCategoryRow",{default(e){m=e}},6);let d=c(function({items:e,customItemsLimit:t,handleLoadMore:n,handleSelectEmoji:c,handleScroll:a},d){let f=s(null);return r(o,{ref:f,className:i`
				&.pointer-none .rcx-emoji-picker__element {
					pointer-events: none;
				}
			`,height:"full",children:r(l,{children:r(u,{ref:d,totalCount:e.length,data:e,rangeChanged:a,isScrolling:e=>{f.current&&(e?f.current.classList.add("pointer-none"):f.current.classList.remove("pointer-none"))},itemContent:(e,i)=>r(m,{item:i,customItemsLimit:t,handleLoadMore:n,handleSelectEmoji:c})})})})});n.exportDefault(a(d))}

