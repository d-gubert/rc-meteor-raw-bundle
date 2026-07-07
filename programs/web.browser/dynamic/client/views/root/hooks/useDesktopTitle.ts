function module(e,t,o){let i,n;o.export({useDesktopTitle:()=>c},!0),o.link("@rocket.chat/ui-contexts",{useSetting(e){i=e}},0),o.link("react",{useEffect(e){n=e}},1);let c=()=>{let e=i("Site_Name","Rocket.Chat");n(()=>{"undefined"==typeof window||e&&window.RocketChatDesktop?.setTitle(e)},[e])}}

