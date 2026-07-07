function module(t,e,o){o.export({getNodeFileSize:()=>r},!0);let r=(t,e)=>{if("directory"===t)return"";if(0===e)return"0 B";let o=Math.floor(Math.log(e)/Math.log(1024));return`${parseFloat((e/Math.pow(1024,o)).toFixed(2))} ${["Bytes","KB","MB","GB","TB","PB","EB","ZB","YB"][o]}`}}

