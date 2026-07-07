function module(e,l,t){let o,n;t.export({useSelectAllAndScrollToTop:()=>s},!0),t.link("react",{useRef(e){o=e}},0),t.link("../../MessageList/contexts/SelectedMessagesContext",{useToggleSelectAll(e){n=e}},1);let s=()=>{let e=o(null),l=n();return{innerRef:e,selectAllAndScrollToTop:()=>{e.current?.scrollTo({top:0,behavior:"smooth"}),l()}}}}

