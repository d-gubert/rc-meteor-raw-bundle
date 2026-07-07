function module(e,t,a){let i,r,n,s,l,o,c,d,p,u,h,m,g,f,b,k;a.link("react/jsx-runtime",{jsx(e){i=e},jsxs(e){r=e}},0),a.link("@rocket.chat/css-in-js",{css(e){n=e}},1),a.link("@rocket.chat/fuselage",{Box(e){s=e},Button(e){l=e},Field(e){o=e},FieldHint(e){c=e},FieldLabel(e){d=e},FieldRow(e){p=e},Icon(e){u=e},Palette(e){h=e}},2),a.link("@rocket.chat/random",{Random(e){m=e}},3),a.link("@rocket.chat/ui-contexts",{useToastMessageDispatch(e){g=e},useEndpoint(e){f=e},useTranslation(e){b=e},useUpload(e){k=e}},4),a.exportDefault(function({_id:e,label:t,value:a,hint:x,asset:y,required:v,disabled:w,fileConstraints:j}){let N=b(),F=g(),T=k("/v1/assets.setAsset"),$=f("POST","/v1/assets.unsetAsset"),D=async()=>{try{await $({assetName:y})}catch(e){F({type:"error",message:e})}},_=n`
		display: flex;
		align-items: center;

		& input[type='file'] {
			position: absolute !important;
			z-index: 10000;
			top: 0;
			left: 0;
			width: 100%;
			height: 100%;
			cursor: pointer;
			opacity: 0;

			& * {
				cursor: pointer;
			}
		}

		& .preview {
			overflow: hidden;
			width: 100px;
			height: 40px;
			margin-right: 0.75rem;
			border-width: 1px;
			border-color: ${h.stroke["stroke-light"]};
			border-radius: 4px;
			background-repeat: no-repeat;
			background-position: center center;
			background-size: contain;

			&.no-file {
				display: flex;
				align-items: center;
				justify-content: center;
			}
		}
	`;return r(o,{children:[i(d,{htmlFor:e,title:e,required:v,children:t}),i(p,{children:r(s,{className:_,children:[a?.url?i("div",{className:"preview",style:{backgroundImage:`url(${a.url}?_dc=${m.id()})`},role:"img","aria-label":N("Asset_preview")}):i("div",{className:"preview no-file background-transparent-light secondary-font-color",children:i(u,{size:"x16",name:"upload"})}),i("div",{className:"action",children:a?.url?i(l,{icon:"trash",disabled:w,onClick:D,children:N("Delete")}):r(s,{position:"relative",className:`rcx-button rcx-button--primary ${w?"is-disabled":""}`,children:[N("Select_file"),i("input",{type:"file",accept:`.${j?.extensions?.join(", .")}`,onChange:e=>{let{files:t}=e.target;(!t||0===t.length)&&"dataTransfer"in e&&e.dataTransfer.files&&(t=e.dataTransfer.files),Object.values(t??[]).forEach(async e=>{F({type:"info",message:N("Uploading_file")});let t=new FormData;t.append("asset",e,e.name),t.append("assetName",y);try{await T(t)}catch(e){F({type:"error",message:e})}})},disabled:w})]})})]})}),x&&i(c,{children:x})]})})}

