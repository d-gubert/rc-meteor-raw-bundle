function module(e,t,n){let i,a,o;n.export({useRoomName:()=>s},!0),n.link("@rocket.chat/core-typings",{isDirectMessageRoom(e){i=e}},0),n.link("@rocket.chat/ui-client",{useUserDisplayName(e){a=e}},1),n.link("@rocket.chat/ui-contexts",{useUserSubscription(e){o=e}},2);let s=e=>{let t=o(e._id),n=a({name:t?.fname,username:t?.name});return i(e)?n:e.fname||e.name}}

