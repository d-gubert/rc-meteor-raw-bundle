function module(e,t,n){let i,o,s,l;n.link("react/jsx-runtime",{jsx(e){i=e}},0),n.link("@rocket.chat/ui-client",{GenericMenu(e){o=e}},1),n.link("react-i18next",{useTranslation(e){s=e}},2),n.link("../hooks/useRoomItems",{useRoomItems(e){l=e}},3),n.exportDefault(({room:e})=>{let{t}=s(),n=l(e);return i(o,{title:t("Options"),icon:"kebab",sections:[{items:n}]})})}

