function module(e,t,a){let r,o;a.export({registerMarketplaceRoute:()=>c},!0),a.link("react",{lazy(e){r=e}},0),a.link("../../lib/createRouteGroup",{createRouteGroup(e){o=e}},1);let c=o("marketplace","/marketplace",r(()=>a.dynamicImport("./MarketplaceRouter")));c("/:context?/:page?/:id?/:version?/:tab?/:contextualBar?",{name:"marketplace",component:r(()=>a.dynamicImport("./AppsRoute"))})}

