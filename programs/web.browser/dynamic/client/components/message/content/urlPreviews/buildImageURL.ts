function module(i,e,l){let n;l.export({buildImageURL:()=>t},!0),l.link("../../../../views/room/MessageList/lib/isValidLink",{isValidLink(i){n=i}},0);let t=(i,e)=>{if(n(e))return JSON.stringify(e);let{origin:l}=new URL(i);return JSON.stringify(`${l}/${e}`.replace(/([^:]\/)\/+/gm,"$1"))}}

