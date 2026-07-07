function module(t,e,l){let i,o,u;l.export({useCustomScript:()=>c},!0),l.link("@rocket.chat/ui-contexts",{useUserId(t){i=t}},0),l.link("react",{useEffect(t){o=t}},1),l.link("../../../lib/utils/fireGlobalEvent",{fireGlobalEvent(t){u=t}},2);let c=()=>{let t=i();o(()=>{t?u("Custom_Script_Logged_In"):u("Custom_Script_Logged_Out")},[t])}}

