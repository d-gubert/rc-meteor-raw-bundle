function module(e,t,r){let o,s,a;r.export({useSortQueryOptions:()=>i},!0),r.link("@rocket.chat/ui-contexts",{useUserPreference(e){o=e},useSetting(e){s=e}},0),r.link("react",{useMemo(e){a=e}},1);let i=()=>{let e=o("sidebarSortby"),t=s("UI_Use_Real_Name");return a(()=>({sort:{..."activity"===e&&{lm:-1},..."activity"!==e&&{...t?{lowerCaseFName:1}:{lowerCaseName:1}}}}),[e,t])}}

