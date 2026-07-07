function module(e,r,n){let t;n.export({useAsyncImage:()=>a},!0),n.link("@tanstack/react-query",{useQuery(e){t=e}},0);let a=e=>t({queryKey:["async-image",e],queryFn:()=>new Promise((r,n)=>{if(!e)return void n(Error("No src provided"));let t=new Image;t.addEventListener("load",()=>{r(t.src)}),t.addEventListener("error",()=>{n(Error(`Failed to load image: ${e}`))}),t.src=e}),enabled:!!e,retry:!1})}

