function module(t,e,l){let r;l.export({useFormatMemorySize:()=>o},!0),l.link("../../lib/utils/stringUtils",{numberFormat(t){r=t}},0);let n=t=>{let e;if("number"!=typeof t)return null;let l=["bytes","kB","MB","GB"];for(e=0;e<l.length-1&&!(t<Math.pow(1024,e+1));++e);let n=Math.pow(1024,e),o=2*(0!==e);return`${r(t/n,o)} ${l[e]}`},o=()=>n}

