function module(e,o,r){r.export({isValidImageFormat:()=>n},!0);let n=e=>{let o=new Image;return new Promise(r=>{o.onload=()=>r(!0),o.onerror=()=>r(!1),o.src=e})}}

