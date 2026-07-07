function module(e,t,i){let l,n,r;i.export({useResizeInlineBreakpoint:()=>s},!0),i.link("@rocket.chat/fuselage-hooks",{useResizeObserver(e){l=e},useStableArray(e){n=e}},0),i.link("react",{useMemo(e){r=e}},1);let s=(e=[],t=0)=>{let{ref:i,borderBoxSize:s}=l({debounceDelay:t}),o=s?s.inlineSize:0,u=n(e);return[i,...r(()=>u.map(e=>!o||o>e),[o,u])]}}

