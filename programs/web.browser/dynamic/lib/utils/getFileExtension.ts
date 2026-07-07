function module(e,t,l){l.export({getFileExtension:()=>i},!0);let i=e=>{if(!e)return"file";let t=e.split(".");return t.length<2||""===t[0]&&2===t.length?"file":t.pop()?.toLocaleUpperCase()||"file"}}

