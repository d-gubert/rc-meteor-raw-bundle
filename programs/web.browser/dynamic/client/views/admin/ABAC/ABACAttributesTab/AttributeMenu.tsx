function module(t,e,i){let n,o,s,u;i.link("react/jsx-runtime",{jsx(t){n=t}},0),i.link("@rocket.chat/ui-client",{GenericMenu(t){o=t}},1),i.link("react-i18next",{useTranslation(t){s=t}},2),i.link("../hooks/useAttributeOptions",{useAttributeOptions(t){u=t}},3),i.exportDefault(({attribute:t})=>{let{t:e}=s(),i=u(t);return n(o,{title:e("Options"),icon:"kebab",sections:[{items:i}]})})}

