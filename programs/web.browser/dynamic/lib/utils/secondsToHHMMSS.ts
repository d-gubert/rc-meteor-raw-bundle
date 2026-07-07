function module(t,o,r){r.export({secondsToHHMMSS:()=>a},!0);let a=t=>{"number"!=typeof t&&(t=parseFloat(t));let o=Math.floor(t/3600),r=Math.floor((t-3600*o)/60),a=Math.round(t-3600*o-60*r);return`${o.toString().padStart(2,"0")}:${r.toString().padStart(2,"0")}:${a.toString().padStart(2,"0")}`}}

