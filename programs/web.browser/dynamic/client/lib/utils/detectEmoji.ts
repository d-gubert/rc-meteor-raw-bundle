function module(e,t,a){let n;a.export({detectEmoji:()=>l},!0),a.link("../../../app/emoji/client",{emoji(e){n=e}},0);let l=e=>{let t=Object.values(n.packages).reverse().reduce((e,{render:t})=>t(e),e),a=document.createElement("div");return a.innerHTML=t,Array.from(a.querySelectorAll("span")).map(e=>({name:e.title,className:e.className,image:e.style.backgroundImage||void 0,content:e.innerText}))}}

