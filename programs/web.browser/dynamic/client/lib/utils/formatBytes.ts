function module(t,e,o){o.export({formatBytes:()=>r},!0);let r=(t,e)=>{if(0===t)return"0 Bytes";let o=Math.floor(Math.log(t)/Math.log(1024));return`${parseFloat((t/Math.pow(1024,o)).toFixed(e||0))} ${["Bytes","KB","MB","GB","TB","PB"][o]}`}}

