function module(e,t,n){let r;n.export({usePreventDefault:()=>l},!0),n.link("react",{useEffect(e){r=e}},0);let l=e=>(r(()=>{let{current:t}=e,n=e=>{[e.target.nodeName,e.target.parentElement?.nodeName].includes("BUTTON")&&e.preventDefault()};return t?.addEventListener("click",n),()=>t?.removeEventListener("click",n)},[e]),{ref:e})}

