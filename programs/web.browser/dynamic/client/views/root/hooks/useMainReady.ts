function module(e,t,a){let s,u,c,i;a.export({useMainReady:()=>n},!0),a.link("@rocket.chat/ui-contexts",{useUserId(e){s=e}},0),a.link("../../../cachedStores",{PublicSettingsCachedStore(e){u=e},SubscriptionsCachedStore(e){c=e}},1),a.link("../../../lib/userData",{useUserDataSyncReady(e){i=e}},2);let n=()=>{let e=s(),t=c.useReady(),a=u.useReady(),n=i();return!e||n&&t&&a}}

