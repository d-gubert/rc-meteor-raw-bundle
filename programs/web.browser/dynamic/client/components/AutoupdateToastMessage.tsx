function module(e,t,a){let l,n,i,s,o,c,d;a.export({AutoupdateToastMessage:()=>r},!0),a.link("react/jsx-runtime",{jsx(e){l=e},jsxs(e){n=e}},0),a.link("@rocket.chat/css-in-js",{css(e){i=e}},1),a.link("@rocket.chat/fuselage",{Box(e){s=e},Button(e){o=e}},2),a.link("react-i18next",{useTranslation(e){c=e}},3),a.link("../hooks/useIdleActiveEvents",{useIdleActiveEvents(e){d=e}},4);let r=()=>{let{t:e}=c();return d({id:"autoupdate",awayOnWindowBlur:!0},()=>{window.location.reload()}),n(s,{display:"flex",alignItems:"center",className:i`
				gap: 8px;
			`,children:[e("An_update_is_available"),l(o,{primary:!0,small:!0,onClick:()=>window.location.reload(),children:e("Reload_to_update")})]})}}

