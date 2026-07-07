function module(e,o,t){let s,l;t.export({useMessageComposerIsBlocked:()=>r},!0),t.link("@rocket.chat/core-typings",{isDirectMessageRoom(e){s=e}},0),t.link("../../contexts/RoomContext",{useRoom(e){l=e}},1);let r=({subscription:e})=>{let o=l();if(!s(o)||!e)return!1;let t=!!e.blocked,r=!!e.blocker;return t||r}}

