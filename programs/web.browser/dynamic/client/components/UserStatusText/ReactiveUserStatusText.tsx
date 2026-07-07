function module(t,e,s){let u,a,r,n;s.link("react/jsx-runtime",{jsx(t){u=t}},0),s.link("@rocket.chat/ui-contexts",{useUserPresence(t){a=t}},1),s.link("react",{memo(t){r=t}},2),s.link("./UserStatusText",{default(t){n=t}},3),s.exportDefault(r(({uid:t})=>{let e=a(t);return u(n,{status:e?.status,statusText:e?.statusText,statusExpiresAt:e?.statusExpiresAt})}))}

