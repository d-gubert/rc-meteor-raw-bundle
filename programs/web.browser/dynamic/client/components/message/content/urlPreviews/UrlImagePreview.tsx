function module(e,a,t){let i,l,r,u;t.link("react/jsx-runtime",{jsx(e){i=e}},0),t.link("@rocket.chat/fuselage",{Box(e){l=e},MessageGenericPreviewImage(e){r=e}},1),t.link("../../hooks/useOembedLayout",{useOembedLayout(e){u=e}},2),t.exportDefault(({url:e})=>{let{maxHeight:a}=u();return i(l,{maxHeight:a,maxWidth:"100%",children:i(r,{"data-id":e,className:"preview-image",url:e||"",alt:""})})})}

