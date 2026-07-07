function module(e,l,t){let i,o,u;t.export({useDropdownVisibility:()=>s},!0),t.link("@rocket.chat/fuselage-hooks",{useToggle(e){i=e},useOutsideClick(e){o=e}},0),t.link("react",{useCallback(e){u=e}},1);let s=({reference:e,target:l})=>{let[t,s]=i(!1);return o([l,e],u(()=>s(!1),[s])),{isVisible:t,toggle:s}}}

