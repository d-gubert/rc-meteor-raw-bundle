function module(e,i,n){let o,a,t;n.export({useNotificationAllowed:()=>l},!0),n.link("react",{useCallback(e){o=e},useSyncExternalStore(e){a=e}},0),n.link("../../lib/notificationManager",{notificationManager(e){t=e}},1);let l=()=>a(o(e=>t.on("change",()=>{t.allowed="granted"===Notification.permission,e()}),[]),()=>t.allowed)}

