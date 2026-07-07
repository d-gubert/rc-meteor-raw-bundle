function module(e,n,t){let l,i;t.link("react/jsx-runtime",{jsx(e){l=e}},0),t.link("dompurify",{default(e){i=e}},1),t.exportDefault(({children:e})=>l("span",{dangerouslySetInnerHTML:{__html:i.sanitize(e)}}))}

