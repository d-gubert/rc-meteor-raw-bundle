function module(e,s,n){let t,i,o,a,c;n.link("react/jsx-runtime",{jsx(e){t=e},jsxs(e){i=e},Fragment(e){o=e}},0),n.link("./actions/ReactionMessageAction",{default(e){a=e}},1),n.link("./actions/ReplyInThreadMessageAction",{default(e){c=e}},2),n.exportDefault(({message:e,room:s,subscription:n})=>i(o,{children:[t(a,{message:e,room:s,subscription:n}),t(c,{message:e,room:s,subscription:n})]}))}

