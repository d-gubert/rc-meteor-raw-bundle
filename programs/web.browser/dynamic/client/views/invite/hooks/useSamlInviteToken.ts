function module(e,t,o){let n,l;o.export({useSamlInviteToken:()=>s},!0),o.link("@rocket.chat/fuselage-hooks",{useSessionStorage(e){n=e}},0),o.link("@rocket.chat/ui-contexts",{useRouteParameter(e){l=e}},1);let s=()=>{let e=l("hash");return n("saml_invite_token",e||null)}}

