function module(e,n,t){let l,o,i;t.link("react/jsx-runtime",{jsx(e){l=e}},0),t.link("react-i18next",{useTranslation(e){o=e}},1),t.link("../Action",{default(e){i=e}},2),t.exportDefault(({collapsed:e=!1,...n})=>{let{t}=o();return l(i,{title:t(e?"Uncollapse":"Collapse"),icon:e?"chevron-left":"chevron-down",...n})})}

