function module(e,n,t){let i,l,o,c;t.link("react/jsx-runtime",{jsx(e){i=e}},0),t.link("@rocket.chat/fuselage",{Button(e){l=e}},1),t.link("@rocket.chat/ui-contexts",{useSessionDispatch(e){o=e}},2),t.link("react-i18next",{useTranslation(e){c=e}},3),t.exportDefault(e=>{let n=o("forceLogin"),{t}=c();return i(l,{primary:!0,small:!0,icon:"login",onClick:()=>n(!0),...e,children:t("Login")})})}

