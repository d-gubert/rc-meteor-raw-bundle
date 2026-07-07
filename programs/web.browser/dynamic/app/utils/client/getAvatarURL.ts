function module(e,t,o){let a;o.export({getAvatarURL:()=>n},!0),o.link("./getURL",{getURL(e){a=e}},0);let n=({username:e,roomId:t,cache:o})=>e?a(`/avatar/${encodeURIComponent(e)}${o?`?etag=${o}`:""}`):t?a(`/avatar/room/${encodeURIComponent(t)}${o?`?etag=${o}`:""}`):void 0}

