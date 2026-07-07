function module(e,t,r){let o,s;r.export({useErrorHandler:()=>l},!0),r.link("@rocket.chat/fuselage-hooks",{useStableCallback(e){o=e}},0),r.link("@rocket.chat/ui-contexts",{useToastMessageDispatch(e){s=e}},1);let l=()=>{let e=s();return o((t,r)=>{console.error(t),e({type:"error",message:t??r})})}}

