function module(e,t,r){let l,u;r.export({useShortcutOpenMenu:()=>n},!0),r.link("react",{useEffect(e){l=e}},0),r.link("tinykeys",{default(e){u=e}},1);let n=e=>{l(()=>{let t=u(e.current,{Alt:e=>{e.target.className.includes("rcx-sidebar-v2-item")&&(e.preventDefault(),e.target.querySelector("button")?.click())}});return()=>{t()}},[e])}}

