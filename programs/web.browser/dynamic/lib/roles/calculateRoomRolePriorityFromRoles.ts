function module(o,e,t){let l;t.export({getRoomRolePriorityForRole:()=>r,calculateRoomRolePriorityFromRoles:()=>R},!0),t.link("@rocket.chat/core-typings",{ROOM_ROLE_PRIORITY_MAP(o){l=o}},0);let r=o=>l[o]??l.default,R=o=>o.reduce((o,e)=>Math.min(o,r(e)),l.default)}

