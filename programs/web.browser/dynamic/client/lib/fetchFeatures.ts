function module(e,t,n){let l,i;n.export({fetchFeatures:()=>o},!0),n.link("./loggedIn",{whenLoggedIn(e){l=e}},0),n.link("../../app/utils/client/lib/SDKClient",{sdk(e){i=e}},1);let o=()=>l().then(()=>i.rest.get("/v1/licenses.info",{})).then(({license:e})=>e.activeModules)}

