function module(e,o,r){let t,s;r.export({useMessageBoxPlaceholder:()=>l},!0),r.link("@rocket.chat/core-typings",{isDirectMessageRoom(e){t=e}},0),r.link("../../../../../hooks/useRoomName",{useRoomName(e){s=e}},1);let l=(e,o)=>{if(!o)throw Error("In order to get the placeholder a `room` must be provided");let r=s(o);return t(o)?`${e} @${r}`:`${e} #${r}`}}

