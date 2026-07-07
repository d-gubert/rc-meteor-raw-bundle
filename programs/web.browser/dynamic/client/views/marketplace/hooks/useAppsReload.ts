function module(e,l,t){let a,r,u;t.export({useAppsReload:()=>i},!0),t.link("@tanstack/react-query",{useQueryClient(e){a=e}},0),t.link("react",{useCallback(e){r=e}},1),t.link("../../../lib/queryKeys",{marketplaceQueryKeys(e){u=e}},2);let i=()=>{let e=a();return r(()=>{e.invalidateQueries({queryKey:u.all})},[e])}}

