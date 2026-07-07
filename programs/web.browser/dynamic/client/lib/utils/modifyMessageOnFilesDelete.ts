function module(e,t,l){let i;l.export({modifyMessageOnFilesDelete:()=>n},!0),l.link("@rocket.chat/core-typings",{isFileAttachment(e){i=e}},0);let n=(e,t)=>{let{attachments:l,file:n,...s}=e;return l?.length?t?{...s,files:[],attachments:l?.map(e=>i(e)?t:e)}:{...s,files:[],attachments:l?.filter(e=>!i(e))}:e}}

