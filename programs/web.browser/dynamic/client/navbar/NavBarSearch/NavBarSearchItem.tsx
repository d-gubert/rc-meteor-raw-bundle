function module(e,r,t){let i,a,l,n,d;t.link("react/jsx-runtime",{jsx(e){i=e},jsxs(e){a=e}},0),t.link("@rocket.chat/fuselage",{SidebarV2Item(e){l=e},SidebarV2ItemAvatarWrapper(e){n=e},SidebarV2ItemTitle(e){d=e}},1),t.exportDefault(({icon:e,title:r,avatar:t,actions:c,unread:o,badges:u,...m})=>a(l,{role:"option",...m,children:[t&&i(n,{children:t}),e&&e,i(d,{unread:o,children:r}),u&&u,c&&c]}))}

