function module(e,t,c){let a,l,n;c.export({useSearchFocus:()=>s},!0),c.link("@rocket.chat/ui-contexts",{useLayout(e){a=e}},0),c.link("react",{useCallback(e){l=e},useEffect(e){n=e}},1);let s=e=>{let{navbar:t}=a();return n(()=>{e.isOpen||t.collapseSearch?.()},[t,e.isOpen]),l(()=>{t.expandSearch?.(),e.setOpen(!0)},[t,e])}}

