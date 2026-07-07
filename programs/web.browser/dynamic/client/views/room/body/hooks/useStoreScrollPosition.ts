function module(e,t,o){let l,r;function n({rid:e,isAtBottom:t,virtualizerRef:o}){return l(()=>{let l=o.current?.scrollOffset;if(null==l)return;let n=r.getStore(e);n?.update({scroll:l,atBottom:t.current})},100,[e,t,o])}o.export({useStoreScrollPosition:()=>n}),o.link("@rocket.chat/fuselage-hooks",{useDebouncedCallback(e){l=e}},0),o.link("../../../../lib/RoomManager",{RoomManager(e){r=e}},1)}

