function module(t,e,r){let a;r.export({normalizeUrl:()=>l},!0),r.link("@rocket.chat/message-parser",{parse(t){a=t}},0);let l=t=>{if(t.startsWith("http"))return t;if(t.startsWith("//"))return`https:${t}`;let e=a(t);if("PARAGRAPH"===e[0].type&&"LINK"===e[0].value[0].type)return e[0].value[0].value.src.value.startsWith("//")?`https:${e[0].value[0].value.src.value}`:e[0].value[0].value.src.value}}

