function module(e,r,o){let i,t,n,a,l,s,c,p,d,u,x,m,w,g,b,h,k,y,v,z,f,C,N;o.export({ImageGallery:()=>S},!0),o.link("react/jsx-runtime",{jsx(e){i=e},jsxs(e){t=e},Fragment(e){n=e}},0),o.link("@react-aria/focus",{FocusScope(e){a=e}},1),o.link("@rocket.chat/css-in-js",{css(e){l=e}},2),o.link("@rocket.chat/fuselage",{Box(e){s=e},ButtonGroup(e){c=e},IconButton(e){p=e},Palette(e){d=e},PaletteStyleTag(e){u=e},Throbber(e){x=e},spacing(e){m=e}},3),o.link("react",{useRef(e){w=e},useState(e){g=e}},4),o.link("react-dom",{createPortal(e){b=e}},5),o.link("react-i18next",{useTranslation(e){h=e}},6),o.link("swiper/modules/index.mjs",{Navigation(e){k=e},Zoom(e){y=e},Keyboard(e){v=e},A11y(e){z=e}},7),o.link("swiper/swiper-react.mjs",{Swiper(e){f=e},SwiperSlide(e){C=e}},8),o.link("swiper/swiper.css"),o.link("swiper/modules/zoom.css"),o.link("../../hooks/usePreventPropagation",{usePreventPropagation(e){N=e}},9);let P=l`
	.swiper {
		width: 100%;
		height: 100%;
	}
	.swiper-container {
		position: absolute;
		z-index: 99;
		top: 0;

		overflow: hidden;

		width: 100%;
		height: 100%;

		background-color: var(--rcx-color-surface-overlay, rgba(0, 0, 0, 0.6));
	}

	.swiper-slide {
		padding: ${m("x144")} ${m("x60")} ${m("x96")};
	}

	.rcx-swiper-prev-button,
	.rcx-swiper-next-button {
		position: absolute;
		z-index: 10;
		top: 50%;

		cursor: pointer;
	}

	.rcx-swiper-prev-button.swiper-button-disabled,
	.rcx-swiper-next-button.swiper-button-disabled {
		cursor: auto;
		pointer-events: none;

		opacity: 0.35;
	}

	.rcx-swiper-prev-button.swiper-button-hidden,
	.rcx-swiper-next-button.swiper-button-hidden {
		cursor: auto;
		pointer-events: none;

		opacity: 0;
	}

	.rcx-swiper-prev-button,
	.swiper-rtl .rcx-swiper-next-button {
		right: auto;
		left: 10px;
	}

	.rcx-swiper-next-button,
	.swiper-rtl .rcx-swiper-prev-button {
		right: 10px;
		left: auto;
	}

	.rcx-lazy-preloader {
		position: absolute;
		z-index: -1;
		left: 50%;
		top: 50%;

		transform: translate(-50%, -50%);

		color: ${d.text["font-pure-white"]};
	}

	.rcx-swiper-controls {
		position: absolute;
		top: 0;
		right: 0;
		padding: 10px;
		z-index: 2;

		width: 100%;
		display: flex;
		justify-content: flex-end;
		background-color: ${d.surface["surface-sidebar"]};
	}
`,S=({images:e,onClose:r,loadMore:o})=>{let{t:l}=h(),d=w(null),[,m]=g(),[S,j]=g(1),[I,_]=g(e.length),$=e=>{if(d.current?.swiper.zoom){let{scale:r,in:o}=d.current?.swiper.zoom;return j(r+e),o(r+e)}},B=N();return b(t(n,{children:[i(u,{theme:"dark",selector:".swiper-container.image-gallery",tagId:"image-gallery-palette"}),i(a,{contain:!0,autoFocus:!0,children:i(s,{role:"dialog","aria-modal":"true","aria-label":l("Image_gallery"),className:P,children:t("div",{role:"presentation",className:"swiper-container image-gallery",onClick:r,children:[t(c,{role:"toolbar",className:"rcx-swiper-controls",onClick:B,children:[1!==S&&i(p,{name:"resize",small:!0,icon:"arrow-collapse",title:l("Resize"),"rcx-swiper-zoom-out":!0,secondary:!0,onClick:()=>$(-(S-1))}),i(p,{name:"zoom-out",small:!0,icon:"h-bar",title:l("Zoom_out"),"rcx-swiper-zoom-out":!0,onClick:()=>$(-1),secondary:!0,disabled:1===S}),i(p,{name:"zoom-in",small:!0,icon:"plus",title:l("Zoom_in"),"rcx-swiper-zoom-in":!0,secondary:!0,onClick:()=>$(1)}),i(p,{name:"close",small:!0,icon:"cross","aria-label":l("Close_gallery"),className:"rcx-swiper-close-button",secondary:!0,onClick:r})]}),i(p,{icon:"chevron-right","aria-label":l("Next_image"),className:"rcx-swiper-prev-button",secondary:!0,onClick:B}),i(p,{icon:"chevron-left","aria-label":l("Previous_image"),className:"rcx-swiper-next-button",secondary:!0,onClick:B}),i(f,{ref:d,navigation:{nextEl:".rcx-swiper-next-button",prevEl:".rcx-swiper-prev-button"},keyboard:!0,zoom:{toggle:!1},lazyPreloaderClass:"rcx-lazy-preloader",runCallbacksOnInit:!0,onKeyPress:(e,o)=>"27"===String(o)&&r(),modules:[k,y,v,z],onInit:e=>m(e),onSlidesGridLengthChange:r=>{r.slideTo(e.length-I,0),_(e.length)},onReachBeginning:o,initialSlide:e.length-1,children:[...e].reverse().map(({_id:e,path:r,url:o,description:n})=>i(C,{children:t("div",{className:"swiper-zoom-container",children:[i("img",{src:r||o,loading:"lazy",alt:n||"","data-qa-zoom-scale":S,onClick:B}),i("div",{className:"rcx-lazy-preloader",children:i(x,{inheritColor:!0})})]})},e))})]})})})]}),document.body)}}

