function module(e,t,i){let r,l,n,u;i.link("react/jsx-runtime",{jsx(e){r=e}},0),i.link("./OEmbedHtmlPreview",{default(e){l=e}},1),i.link("./OEmbedImagePreview",{default(e){n=e}},2),i.link("./OEmbedLinkPreview",{default(e){u=e}},3),i.exportDefault(({meta:e})=>{switch(e.type){case"rich":case"video":return r(l,{...e});case"photo":return r(n,{...e});default:return r(u,{...e})}})}

