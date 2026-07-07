function module(t,e,l){let n,a,i;l.link("react/jsx-runtime",{jsx(t){n=t}},0),l.link("./AttachmentDownloadBase",{default(t){a=t}},1),l.link("./AttachmentEncryptedDownload",{default(t){i=t}},2),l.exportDefault(({title:t,href:e,...l})=>e.includes("/file-decrypt/")?n(i,{title:t,href:e,...l}):n(a,{title:t,href:e,...l}))}

