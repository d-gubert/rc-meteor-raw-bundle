function module(e,l,t){let i,a,r,n;t.link("react/jsx-runtime",{jsx(e){i=e}},0),t.link("@rocket.chat/fuselage",{Box(e){a=e}},1),t.link("./Field",{default(e){r=e}},2),t.link("./ShortField",{default(e){n=e}},3),t.exportDefault(({fields:e})=>i(a,{flexWrap:"wrap",display:"flex",mb:4,mi:-4,children:e.map((e,l)=>e.short?i(n,{...e},l):i(r,{...e},l))}))}

