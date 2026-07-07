function module(e,t,i){let n,r,a,l,o,d,s,c,u,h,k,x,b;i.link("react/jsx-runtime",{jsx(e){n=e},jsxs(e){r=e}},0),i.link("@rocket.chat/css-in-js",{css(e){a=e}},1),i.link("@rocket.chat/fuselage",{Button(e){l=e},Box(e){o=e},Card(e){d=e},CardTitle(e){s=e},CardBody(e){c=e},CardControls(e){u=e}},2),i.link("@rocket.chat/ui-contexts",{useRouter(e){h=e}},3),i.link("react",{useId(e){k=e}},4),i.link("react-i18next",{useTranslation(e){x=e}},5),i.link("../../../components/MarkdownText",{default(e){b=e}},6);let m=a`
	display: -webkit-box;
	overflow: hidden;
	-webkit-line-clamp: 5;
	-webkit-box-orient: vertical;
`;i.exportDefault(({id:e,title:t,description:i,...a})=>{let{t:p,i18n:f}=x(),g=h(),w=k(),C=k();return r(d,{"data-qa-id":e,"aria-labelledby":w,"aria-describedby":C,...a,height:"full",role:"region",children:[n(s,{id:w,children:p(t)}),n(c,{children:n(o,{className:m,id:C,children:i&&f.exists(i)&&n(b,{variant:"inlineWithoutBreaks",content:p(i)})})}),n(u,{children:n(l,{is:"a",href:g.buildRoutePath({pattern:"/admin/settings/:group?",params:{group:e}}),medium:!0,children:p("Open")})})]})})}

