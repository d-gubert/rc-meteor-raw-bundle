function module(e,l,i){let t,s,o;i.link("react/jsx-runtime",{jsx(e){t=e}},0),i.link("./MessageComposerGenericFile",{default(e){s=e}},1),i.link("../../hooks/useFileAsDataURL",{useFileAsDataURL(e){o=e}},2),i.exportDefault(({upload:e,...l})=>{let[,i]=o(e.file);return t(s,{upload:e,shouldPreview:!0,previewUrl:"string"==typeof i?i:void 0,...l})})}

