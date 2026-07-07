function module(e,t,r){let n,c;r.export({useCreateChannelTypePermission:()=>a},!0),r.link("@rocket.chat/ui-contexts",{usePermission(e){n=e}},0),r.link("react",{useMemo(e){c=e}},1);let a=e=>{let t=n("create-c"),r=n("create-p"),a=n("create-team-channel",e),i=n("create-team-group",e);return c(()=>{if(e){if(!a&&i)return"p";if(a&&!i)return"c"}return!t&&r?"p":!!t&&!r&&"c"},[t,r,a,i,e])}}

