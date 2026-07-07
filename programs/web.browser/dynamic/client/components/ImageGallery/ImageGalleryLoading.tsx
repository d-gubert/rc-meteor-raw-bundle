function module(e,t,o){let l,n,r,i,a,c,s,u;o.export({ImageGalleryLoading:()=>k},!0),o.link("react/jsx-runtime",{jsx(e){l=e},jsxs(e){n=e}},0),o.link("@rocket.chat/css-in-js",{css(e){r=e}},1),o.link("@rocket.chat/fuselage",{IconButton(e){i=e},ModalBackdrop(e){a=e},Throbber(e){c=e}},2),o.link("react-dom",{createPortal(e){s=e}},3),o.link("react-i18next",{useTranslation(e){u=e}},4);let d=r`
	position: absolute;
	z-index: 10;
	top: 10px;
	right: 10px;
`,k=({onClose:e})=>{let{t}=u();return s(n(a,{display:"flex",justifyContent:"center",color:"pure-white",children:[l(i,{icon:"cross","aria-label":t("Close_gallery"),className:d,onClick:e}),l(c,{inheritColor:!0})]}),document.body)}}

