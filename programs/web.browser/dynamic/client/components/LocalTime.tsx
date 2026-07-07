function module(e,t,l){let n,i,o,r,a;l.link("react/jsx-runtime",{jsx(e){n=e},Fragment(e){i=e}},0),l.link("react",{memo(e){o=e}},1),l.link("react-i18next",{useTranslation(e){r=e}},2),l.link("../hooks/useUTCClock",{useUTCClock(e){a=e}},3),l.exportDefault(o(({utcOffset:e})=>{let t=a(e),{t:l}=r();return n(i,{children:l("Local_Time_time",{time:t})})}))}

