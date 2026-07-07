function module(e,r,t){let o,l,n;t.link("react/jsx-runtime",{jsx(e){o=e}},0),t.link("@rocket.chat/fuselage",{Box(e){l=e}},1),t.link("dompurify",{default(e){n=e}},2),t.exportDefault(({html:e,options:r})=>o(l,{wordBreak:"break-word",color:"default",dangerouslySetInnerHTML:{__html:n.sanitize(e,{ALLOWED_TAGS:["b","i","em","strong","a","br"],ALLOWED_ATTR:["href"],...r}).toString()}}))}

