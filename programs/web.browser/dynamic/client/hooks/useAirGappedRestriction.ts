function module(e,t,i){let r;i.export({useAirGappedRestriction:()=>n},!0),i.link("@rocket.chat/ui-contexts",{useSetting(e){r=e}},0);let n=()=>{let e=r("Cloud_Workspace_AirGapped_Restrictions_Remaining_Days");if("number"!=typeof e)return[!1,!1,-1];if(e<0)return[!1,!1,e];let t=0===e;return[t,!t&&e<=7,e]}}

