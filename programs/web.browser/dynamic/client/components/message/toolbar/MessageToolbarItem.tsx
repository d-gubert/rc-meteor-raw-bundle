function module(e,t,l){let o,i,n;l.link("react/jsx-runtime",{jsx(e){o=e}},0),l.link("@rocket.chat/fuselage",{MessageToolbarItem(e){i=e}},1),l.link("@rocket.chat/ui-contexts",{useLayoutHiddenActions(e){n=e}},2),l.exportDefault(({id:e,icon:t,title:l,disabled:s,onClick:c})=>n().messageToolbox.includes(e)?null:o(i,{icon:t,title:l,disabled:s,onClick:c}))}

