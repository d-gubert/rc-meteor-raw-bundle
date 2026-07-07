function module(e,l,t){let n,s,r,a,i;t.link("react/jsx-runtime",{jsx(e){n=e},jsxs(e){s=e}},0),t.link("@rocket.chat/fuselage",{MessageRole(e){r=e},MessageRoles(e){a=e}},1),t.link("react-i18next",{useTranslation(e){i=e}},2),t.exportDefault(({roles:e,isBot:l})=>{let{t}=i();return s(a,{children:[e.map((e,l)=>n(r,{children:e},l)),l&&n(r,{children:t("Bot")})]})})}

