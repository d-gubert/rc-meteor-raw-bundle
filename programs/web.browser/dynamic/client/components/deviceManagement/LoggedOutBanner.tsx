function module(n,e,t){let i,r,a,l,c;t.link("react/jsx-runtime",{jsx(n){i=n}},0),t.link("@rocket.chat/fuselage",{Banner(n){r=n},Box(n){a=n},Icon(n){l=n}},1),t.link("react-i18next",{useTranslation(n){c=n}},2),t.exportDefault(()=>{let{t:n}=c();return i(r,{variant:"warning",icon:i(l,{name:"warning",size:"x24"}),children:i(a,{textAlign:"left",children:n("Logged_Out_Banner_Text")})})})}

