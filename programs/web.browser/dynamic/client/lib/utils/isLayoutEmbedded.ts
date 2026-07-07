function module(e,r,t){let o;t.export({isLayoutEmbedded:()=>u},!0),t.link("../../providers/RouterProvider",{router(e){o=e}},0);let d=!1;o.subscribeToRouteChange(()=>{d="embedded"===o.getSearchParameters().layout});let u=()=>d}

