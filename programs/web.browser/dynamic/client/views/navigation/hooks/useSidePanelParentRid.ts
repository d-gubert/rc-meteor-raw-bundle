function module(e,t,o){let l,a,n;o.export({useSidePanelParentRid:()=>i},!0),o.link("@rocket.chat/fuselage-hooks",{useStableCallback(e){l=e},useLocalStorage(e){a=e}},0),o.link("../contexts/RoomsNavigationContext",{collapsibleFilters(e){n=e}},1);let i=()=>{let[e,t]=a("sidePanelParentRid",void 0);return{parentRid:e,setParentRoom:l((e,o)=>{n.some(t=>e===t)&&t(o)})}}}

