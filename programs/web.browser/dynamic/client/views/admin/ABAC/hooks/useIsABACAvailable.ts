function module(e,t,l){let s,a;l.export({useIsABACAvailable:()=>n},!0),l.link("@rocket.chat/ui-contexts",{useSetting(e){s=e}},0),l.link("../../../../hooks/useHasLicenseModule",{useHasLicenseModule(e){a=e}},1);let n=()=>{let{data:e=!1}=a("abac"),t=s("ABAC_Enabled",!1);return e&&t}}

