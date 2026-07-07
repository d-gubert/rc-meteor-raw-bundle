function module(e,t,s){let r,n,a,i,o,l,c,u,d;s.link("react/jsx-runtime",{jsx(e){r=e}},0),s.link("@rocket.chat/css-in-js",{css(e){n=e}},1),s.link("@rocket.chat/fuselage",{Box(e){a=e},IconButton(e){i=e}},2),s.link("@rocket.chat/ui-avatar",{UserAvatar(e){o=e}},3),s.link("@rocket.chat/ui-contexts",{useSetting(e){l=e},useUser(e){c=e}},4),s.link("react",{forwardRef(e){u=e}},5),s.link("../../../components/UserStatus",{UserStatus(e){d=e}},6);let f={_id:"",username:"Anonymous",status:"online",avatarETag:void 0},m=u(function(e,t){let s=c(),{status:u=!s?"online":"offline",username:m,avatarETag:k}=s||f,x=l("Presence_broadcast_disabled",!1);return r(i,{...e,ref:t,position:"relative",display:"flex",flexDirection:"column",overflow:"visible",icon:m?r(o,{size:"x28",username:m,etag:k}):"user",children:r(a,{position:"absolute",role:"status",className:n`
					bottom: 0;
					right: 0;
					transform: translate(30%, 30%);
				`,display:"flex",justifyContent:"center",alignItems:"center",overflow:"hidden",size:"x12",borderWidth:"default",bg:"surface-tint",borderColor:"extra-light",borderRadius:"full",children:r(d,{small:!0,status:x?"disabled":u})})})});s.exportDefault(m)}

