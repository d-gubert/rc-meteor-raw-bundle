function module(e,t,i){let n,r,l,a;i.link("react/jsx-runtime",{jsx(e){n=e}},0),i.link("@rocket.chat/fuselage",{Grid(e){r=e},GridItem(e){l=e}},1),i.link("./Counter",{default(e){a=e}},2),i.exportDefault(({counters:e=[]})=>n(r,{children:e.map(({count:e,variation:t,description:i},r)=>n(l,{children:n(a,{count:e,variation:t,description:i})},r))}))}

