function module(e,t,n){let s,r;function i(e,t,n){let i="string"==typeof e?r.state.get(e):e;return i?.settings?.preferences?.[t]??n??s.peek(`Accounts_Default_User_Preferences_${t}`)}n.export({getUserPreference:()=>i}),n.link("../../../../client/lib/settings",{settings(e){s=e}},0),n.link("../../../../client/stores",{Users(e){r=e}},1)}

