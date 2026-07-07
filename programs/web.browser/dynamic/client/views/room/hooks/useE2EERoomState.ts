function module(e,t,o){let E,n,u;o.export({useE2EERoomState:()=>l},!0),o.link("react",{useMemo(e){E=e},useSyncExternalStore(e){n=e}},0),o.link("./useE2EERoom",{useE2EERoom(e){u=e}},1);let l=e=>{let t=u(e),o=E(()=>[e=>t?t.onStateChange(e):()=>void 0,()=>t?t.getState():void 0],[t]);return n(...o)}}

