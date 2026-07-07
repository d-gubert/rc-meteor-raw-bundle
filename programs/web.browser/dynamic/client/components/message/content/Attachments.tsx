function module(t,e,a){let n,m,c;a.link("react/jsx-runtime",{jsx(t){n=t},Fragment(t){m=t}},0),a.link("./attachments/AttachmentsItem",{default(t){c=t}},1),a.exportDefault(({attachments:t,id:e,source:a})=>n(m,{children:t?.map((t,m)=>n(c,{id:e,attachment:{...t},source:a},m))}))}

