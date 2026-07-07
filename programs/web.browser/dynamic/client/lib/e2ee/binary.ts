function module(e,r,t){t.export({Binary:()=>n},!0);let n={encode(e){let r=new Uint8Array(e),t="";for(let e=0;e<r.length;e+=8192)t+=String.fromCharCode(...r.subarray(e,e+8192));return t},decode(e){let r=new ArrayBuffer(e.length),t=new Uint8Array(r);for(let r=0;r<e.length;r++){let n=e.charCodeAt(r);if(n>255)throw RangeError(`illegal char code: ${n}`);t[r]=n}return r}}}

