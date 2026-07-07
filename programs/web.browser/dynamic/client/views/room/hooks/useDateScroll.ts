function module(e,t,l){let o,a,i,s,n,r;l.export({useDateScroll:()=>u},!0),l.link("@rocket.chat/css-in-js",{css(e){o=e}},0),l.link("@rocket.chat/fuselage-hooks",{useDebouncedCallback(e){a=e},useSafely(e){i=e}},1),l.link("react",{useRef(e){s=e},useState(e){n=e}},2),l.link("../providers/DateListProvider",{useDateListController(e){r=e}},3);let u=(e=8)=>{let[t,l]=i(n({date:"",show:!1,style:void 0,bubbleDateClassName:void 0,offset:0,showDivider:!0})),{list:u}=r(),b=s(null),d=s(null);return{handleDateScroll:a((t,a)=>{d.current&&(clearTimeout(d.current),d.current=null);let i=b.current?.getBoundingClientRect().bottom||0,s=[...u].reduce((l,o)=>{let{top:s,height:n}=o.getBoundingClientRect(),r=o.parentElement?.offsetTop;if(!o.dataset.id||(void 0!==r?r+100:0)<a)return l;let{id:u}=o.dataset;return s>i&&s<i+n?[l[0]?l[0]:t&&new Date(t.ts).toISOString()||new Date(u).toISOString(),l[1]||o,{position:"absolute",top:`${s-n-i+e}px`,left:" 50%",translate:"-50%",zIndex:11},!0]:s<i+n?[new Date(u).toISOString(),o,{position:"absolute",top:`${e}px`,left:" 50%",translate:"-50%",zIndex:11},!1]:l},[]);0===s.length&&t&&(s=[new Date(t.ts).toISOString(),void 0,{position:"absolute",top:`${e}px`,left:" 50%",translate:"-50%",zIndex:11},!0]);let[n,r,c,p]=s;if(l(e=>({...e,date:"",...n&&{date:n},show:!!n,style:c,showDivider:p??!0,bubbleDateClassName:o`
					opacity: 0;
					transition: opacity 0.6s;
					&.bubble-visible {
						opacity: 1;
					}
				`})),r){let{top:e}=r.getBoundingClientRect();if(e<i&&e>0)return}d.current=setTimeout(()=>l(e=>({...e,show:!1,showDivider:!0})),1e3)},5,[u,e,l]),bubbleRef:b,listStyle:t.show&&t.date&&!t.showDivider?o`
					position: relative;
					& [data-time='${t.date.replaceAll(/[-T:.]/g,"").substring(0,8)}'] {
						opacity: 0;
					}
				`:void 0,bubbleDate:t.date,bubbleDateStyle:t.style,showBubble:!!t.show,bubbleDateClassName:t.bubbleDateClassName}}}

