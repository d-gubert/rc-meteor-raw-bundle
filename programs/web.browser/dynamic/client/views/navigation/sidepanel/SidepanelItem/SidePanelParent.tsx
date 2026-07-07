function module(e,a,t){let i,n,l,r;t.link("react/jsx-runtime",{jsx(e){i=e}},0),t.link("react",{memo(e){n=e}},1),t.link("./SidePanelParentRoom",{default(e){l=e}},2),t.link("./SidePanelParentTeam",{default(e){r=e}},3),t.exportDefault(n(({room:e})=>e.prid?i(l,{prid:e.prid}):e.teamId&&!e.teamMain&&i(r,{room:e})))}

