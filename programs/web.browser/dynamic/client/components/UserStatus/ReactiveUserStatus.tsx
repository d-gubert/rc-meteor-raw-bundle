function module(t,e,s){let r,u,n,c;s.link("react/jsx-runtime",{jsx(t){r=t}},0),s.link("@rocket.chat/ui-client",{UserStatus(t){u=t}},1),s.link("@rocket.chat/ui-contexts",{useUserPresence(t){n=t}},2),s.link("react",{memo(t){c=t}},3),s.exportDefault(c(({uid:t,...e})=>{let s=n(t)?.status;return r(u.UserStatus,{status:s,...e})}))}

