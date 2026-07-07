function module(l,e,n){let t,i,a;n.link("react/jsx-runtime",{jsx(l){t=l}},0),n.link("@rocket.chat/fuselage",{Chip(l){i=l},ButtonGroup(l){a=l}},1),n.exportDefault(({categories:l,onClick:e})=>l.length?t(a,{wrap:!0,small:!0,children:l.map(l=>t(i,{onClick:()=>e(l),children:l.label},l.id))}):null)}

