function module(e,t,n){let i,r,s,a,o,l,u;n.link("react/jsx-runtime",{jsx(e){i=e}},0),n.link("@rocket.chat/css-in-js",{css(e){r=e}},1),n.link("@rocket.chat/fuselage",{Box(e){s=e}},2),n.link("react",{useEffect(e){a=e},useState(e){o=e}},3),n.link("react-i18next",{useTranslation(e){l=e}},4),n.link("../uikit/hooks/useUiKitActionManager",{useUiKitActionManager(e){u=e}},5),n.exportDefault(()=>{let{t:e}=l(),t=u(),[n,c]=o(!1);return(a(()=>{if(!t)return;let e=({busy:e})=>c(e);return t.on("busy",e),()=>{t.off("busy",e)}},[t]),n)?i(s,{className:r`
					transform: translateX(-50%);
					pointer-events: none;
				`,position:"absolute",insetInlineStart:"50%",p:16,bg:"tint",color:"default",textAlign:"center",fontSize:"p2",elevation:"2",borderRadius:"0 0 4px 4px",zIndex:99999,children:e("Loading")}):null})}

