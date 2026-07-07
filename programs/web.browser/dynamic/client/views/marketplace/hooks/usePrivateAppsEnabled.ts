function module(e,t,a){let i;a.export({usePrivateAppsEnabled:()=>l},!0),a.link("@rocket.chat/ui-client",{useLicense(e){i=e}},0);let l=()=>(i({loadValues:!0}).data?.limits?.privateApps?.max??0)!==0}

