function module(e,r,t){let o,u;t.export({useMessageSearchProviderQuery:()=>a},!0),t.link("@rocket.chat/ui-contexts",{useMethod(e){o=e}},0),t.link("@tanstack/react-query",{useQuery(e){u=e}},1);let a=()=>{let e=o("rocketchatSearch.getProvider");return u({queryKey:["search","provider"],queryFn:async()=>{let r=await e();if(void 0===r)throw Error("Search provider not found");return r}})}}

