function module(e,t,i){let n,u,c,l;i.export({useAppUiKitInteraction:()=>o},!0),i.link("@rocket.chat/fuselage-hooks",{useStableCallback(e){n=e}},0),i.link("@rocket.chat/ui-contexts",{useStream(e){u=e},useUserId(e){c=e}},1),i.link("react",{useEffect(e){l=e}},2);let o=e=>{let t=u("notify-user"),i=c(),o=n(e);l(()=>{if(i)return t(`${i}/uiInteraction`,o)},[t,i,o])}}

