function module(e,t,s){let n;s.export({useAccessiblityPreferencesValues:()=>o},!0),s.link("@rocket.chat/ui-contexts",{useUserPreference(e){n=e}},0);let o=()=>{let e=n("themeAppearence")||"auto",t=n("fontSize")||"100%",s=n("mentionsWithSymbol")||!1,o=n("clockMode")??0;return{themeAppearence:e,fontSize:t,mentionsWithSymbol:s,clockMode:o,hideUsernames:n("hideUsernames"),hideRoles:n("hideRoles")}}}

