function module(e,l,t){let n,r,i,a,c,o,s,u,d,m;t.link("react/jsx-runtime",{jsx(e){n=e},jsxs(e){r=e}},0),t.link("@rocket.chat/css-in-js",{css(e){i=e}},1),t.link("@rocket.chat/fuselage",{Box(e){a=e},Icon(e){c=e},Skeleton(e){o=e},Palette(e){s=e}},2),t.link("./WebdavFilePickerGridItem",{default(e){u=e}},3),t.link("../../../../../components/GenericNoResults",{default(e){d=e}},4),t.link("../lib/getNodeIconType",{getNodeIconType(e){m=e}},5),t.exportDefault(({webdavNodes:e,onNodeClick:l,isLoading:t})=>{let f=i`
		&:hover {
			background-color: ${s.surface["surface-neutral"]};
			cursor: pointer;
		}
	`;return r(a,{display:"flex",flexWrap:"wrap",children:[t&&Array(6).fill("").map((e,l)=>n(u,{p:4,children:n(o,{variant:"rect",width:"full",height:"full"})},l)),!t&&e.map((e,t)=>{let{icon:i}=m(e.basename,e.type,e.mime);return r(u,{className:f,onClick:()=>l(e),children:[n(c,{mie:4,size:"x72",name:i}),n(a,{textAlign:"center",children:e.basename})]},t)}),!t&&e?.length===0&&n(d,{})]})})}

