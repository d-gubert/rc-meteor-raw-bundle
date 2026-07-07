function module(e,t,o){let s,l;o.export({useDesktopUserRoles:()=>n},!0),o.link("@rocket.chat/ui-contexts",{useUser(e){s=e}},0),o.link("react",{useEffect(e){l=e}},1);let n=()=>{let e=(s()?.roles??[]).join(",");l(()=>{"undefined"!=typeof window&&window.RocketChatDesktop?.setUserRoles?.(e?e.split(","):[])},[e])}}

