function module(e,s,t){let i,n,a,o,c;t.link("react/jsx-runtime",{jsx(e){i=e},jsxs(e){n=e},Fragment(e){a=e}},0),t.link("./actions/JumpToMessageAction",{default(e){o=e}},1),t.link("./actions/ReactionMessageAction",{default(e){c=e}},2),t.exportDefault(({message:e,room:s,subscription:t})=>n(a,{children:[i(c,{message:e,room:s,subscription:t}),i(o,{id:"jump-to-message",message:e})]}))}

