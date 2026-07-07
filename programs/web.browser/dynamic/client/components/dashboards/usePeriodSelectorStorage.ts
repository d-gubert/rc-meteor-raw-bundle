function module(e,o,t){let l;t.export({usePeriodSelectorStorage:()=>r},!0),t.link("@rocket.chat/fuselage-hooks",{useLocalStorage(e){l=e}},0);let r=(e,o)=>{let[t,r]=l(e,o[0]);return[t,{periods:o,value:t,onChange:e=>r(e)}]}}

