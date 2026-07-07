function module(e,t,n){let i,o,c;n.export({useDirectMessageAction:()=>l},!0),n.link("@rocket.chat/ui-client",{useGoToDirectMessage(e){i=e}},0),n.link("react",{useMemo(e){o=e}},1),n.link("react-i18next",{useTranslation(e){c=e}},2);let l=(e,t)=>{let{t:n}=c(),l=i(e,t);return o(()=>{if(l)return{content:n("Direct_Message"),icon:"balloon",onClick:l,type:"communication"}},[l,n])}}

