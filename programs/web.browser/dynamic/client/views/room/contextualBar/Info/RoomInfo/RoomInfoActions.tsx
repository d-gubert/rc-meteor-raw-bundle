function module(e,n,l){let t,i,c;l.link("react/jsx-runtime",{jsx(e){t=e},Fragment(e){i=e}},0),l.link("@rocket.chat/ui-client",{InfoPanelAction(e){c=e}},1),l.exportDefault(({actions:e,className:n})=>t(i,{children:e.items.map(({id:e,content:l,icon:i,onClick:a})=>t(c,{className:n,label:l,onClick:a,icon:i},e))}))}

