function module(e,i,r){r.export({getUserEmailVerified:()=>a},!0);let a=e=>Array.isArray(e.emails)?e.emails.find(({verified:e})=>!!e)?.verified:void 0}

