function module(e,t,i){i.export({getUidDirectMessage:()=>n},!0);let n=(e,t)=>{if("d"!==e.t||!e.uids?.length||e.uids.length>2)return;let i=e.uids.find(e=>e!==t);return i||(1===e.uids.length&&e.usernames?.length===1?t:void 0)}}

