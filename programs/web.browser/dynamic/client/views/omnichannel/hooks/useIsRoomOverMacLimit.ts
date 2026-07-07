function module(e,t,i){let n,r;i.export({useIsRoomOverMacLimit:()=>l},!0),i.link("@rocket.chat/core-typings",{isOmnichannelRoom(e){n=e}},0),i.link("./useIsOverMacLimit",{useIsOverMacLimit(e){r=e}},1);let l=e=>{let t,i=r();if(!n(e)||e.closedAt)return!1;let{v:{activity:l=[]}={}}=e,o=(t=new Date,`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}`);return i&&!l.includes(o)}}

