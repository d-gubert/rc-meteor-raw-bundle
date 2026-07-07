function module(e,t,n){let a,l,i;n.link("react/jsx-runtime",{jsx(e){a=e}},0),n.link("./ParentDiscussion",{default(e){l=e}},1),n.link("./ParentTeam",{default(e){i=e}},2),n.exportDefault(({room:e})=>e.prid?a(l,{room:e}):e.teamId&&!e.teamMain?a(i,{room:e}):null)}

