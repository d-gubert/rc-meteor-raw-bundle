function module(e,t,n){let s,r,a;n.export({useDismissUserBannerMutation:()=>i},!0),n.link("@rocket.chat/ui-contexts",{useEndpoint(e){s=e},useToastMessageDispatch(e){r=e}},0),n.link("@tanstack/react-query",{useMutation(e){a=e}},1);let i=()=>{let e=s("POST","/v1/banners.dismiss"),t=r();return a({mutationFn:({id:t})=>e({bannerId:t}),onError:e=>{t({type:"error",message:e})}})}}

