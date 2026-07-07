function module(t,e,r){let o,l;r.export({getRoomAvatarURL:()=>a},!0),r.link("./getAvatarURL",{getAvatarURL(t){o=t}},0),r.link("../../../client/lib/settings",{settings(t){l=t}},1);let a=({roomId:t,cache:e=""})=>{let r=(l.peek("Accounts_RoomAvatarExternalProviderUrl")||"").trim().replace(/\/$/,"");return r&&"string"==typeof r?r.replace("{roomId}",t):t?o({roomId:t,cache:e}):void 0}}

