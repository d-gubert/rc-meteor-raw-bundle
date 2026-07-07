function module(e,o,n){let t;n.export({useUserSoundPreferences:()=>u},!0),n.link("@rocket.chat/ui-contexts",{useUserPreference(e){t=e}},0);let u=()=>{let e=t("masterVolume",100)??100;return{masterVolume:e,notificationsSoundVolume:(t("notificationsSoundVolume",100)??100)*e/100,voipRingerVolume:(t("voipRingerVolume",100)??100)*e/100}}}

