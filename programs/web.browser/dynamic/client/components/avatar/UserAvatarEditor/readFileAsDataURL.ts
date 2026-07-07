function module(e,r,t){t.export({readFileAsDataURL:()=>a},!0);let a=e=>new Promise((r,t)=>{let a=new FileReader;a.onloadend=e=>{let a=e.target?.result;"string"==typeof a?r(a):t(Error("Failed to read file"))},a.onerror=e=>{t(Error(`Failed to read file: ${e}`))},a.readAsDataURL(e)})}

