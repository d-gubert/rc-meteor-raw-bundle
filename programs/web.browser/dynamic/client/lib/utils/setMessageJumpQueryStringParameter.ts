function module(e,t,r){let a;r.export({setMessageJumpQueryStringParameter:()=>n},!0),r.link("../../providers/RouterProvider",{router(e){a=e}},0);let n=async(e,t)=>{let{msg:r,jumpContext:n,...o}=a.getSearchParameters(),m=new URL(window.location.href).pathname;a.navigate({pathname:m,search:e?{...o,msg:e,...t&&{jumpContext:t}}:o},{replace:!0})}}

