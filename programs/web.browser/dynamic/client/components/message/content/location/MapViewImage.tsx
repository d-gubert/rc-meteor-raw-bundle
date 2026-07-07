function module(t,e,n){let i,l,r;n.link("react/jsx-runtime",{jsx(t){i=t}},0),n.link("@rocket.chat/ui-client",{ExternalLink(t){l=t}},1),n.link("react-i18next",{useTranslation(t){r=t}},2),n.exportDefault(({linkUrl:t,imageUrl:e})=>{let{t:n}=r();return i(l,{to:t,children:i("img",{src:e,alt:n("Shared_Location")})})})}

