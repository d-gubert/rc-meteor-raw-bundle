function module(e,t,n){let i,o,a;n.export({useVideoConfRoomName:()=>s},!0),n.link("@rocket.chat/core-typings",{isDirectMessageRoom(e){i=e}},0),n.link("@rocket.chat/ui-client",{useUserDisplayName(e){o=e}},1),n.link("@rocket.chat/ui-contexts",{useUserSubscription(e){a=e}},2);let s=e=>{let t=a(e._id),n=o({name:t?.fname,username:t?.name});return i(e)?n:e.fname||e.name}}

