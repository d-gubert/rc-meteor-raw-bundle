function module(e,t,a){let r,s;a.export({useChangeRole:()=>o},!0),a.link("@rocket.chat/fuselage-hooks",{useStableCallback(e){r=e}},0),a.link("@rocket.chat/ui-contexts",{useToastMessageDispatch(e){s=e}},1);let o=({onGrant:e,onRemove:t,permissionId:a})=>{let o=s();return r(async(r,s)=>{try{return s?await t(a,r):await e(a,r),!s}catch(e){o({type:"error",message:e})}return s})}}

