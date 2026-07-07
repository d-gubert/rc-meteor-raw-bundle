function module(e,t,r){let o,l,n,i,c,a,s,u;r.export({ImageGalleryError:()=>k},!0),r.link("react/jsx-runtime",{jsx(e){o=e},jsxs(e){l=e}},0),r.link("@rocket.chat/css-in-js",{css(e){n=e}},1),r.link("@rocket.chat/fuselage",{IconButton(e){i=e},ModalBackdrop(e){c=e}},2),r.link("react-dom",{createPortal(e){a=e}},3),r.link("react-i18next",{useTranslation(e){s=e}},4),r.link("../GenericError/GenericError",{default(e){u=e}},5);let d=n`
	position: absolute;
	z-index: 10;
	top: 10px;
	right: 10px;
`,k=({onClose:e})=>{let{t}=s();return a(l(c,{display:"flex",justifyContent:"center",color:"pure-white",children:[o(u,{buttonAction:e,buttonTitle:t("Close")}),o(i,{icon:"cross","aria-label":t("Close_gallery"),className:d,onClick:e})]}),document.body)}}

