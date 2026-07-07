function module(e,t,E){let l,n;E.export({useE2EEState:()=>a},!0),E.link("react",{useSyncExternalStore(e){l=e}},0),E.link("../../../lib/e2ee",{e2e(e){n=e}},1);let o=e=>n.on("E2E_STATE_CHANGED",e),S=()=>n.getState(),a=()=>l(o,S)}

