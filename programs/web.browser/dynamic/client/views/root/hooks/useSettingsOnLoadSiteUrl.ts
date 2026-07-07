function module(t,e,i){let l,n,o;i.export({useSettingsOnLoadSiteUrl:()=>r},!0),i.link("@rocket.chat/ui-contexts",{useSetting(t){l=t}},0),i.link("react",{useEffect(t){n=t}},1),i.link("../../../lib/meteorRuntimeConfig",{setRootUrl(t){o=t}},2);let r=()=>{let t=l("Site_Url");n(()=>{null!=t&&""!==t.trim()&&o(t)},[t])}}

