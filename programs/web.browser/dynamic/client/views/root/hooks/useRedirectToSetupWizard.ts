function module(e,t,i){let u,n,r,s,o;i.export({useRedirectToSetupWizard:()=>a},!0),i.link("@rocket.chat/ui-contexts",{useRole(e){u=e},useRouter(e){n=e},useSetting(e){r=e},useUserId(e){s=e}},0),i.link("react",{useEffect(e){o=e}},1);let a=()=>{let e=s(),t=r("Show_Setup_Wizard"),i=n(),a=u("admin"),d=!e&&"pending"===t||e&&a&&"in_progress"===t;o(()=>{d&&i.navigate("/setup-wizard")},[d,i])}}

