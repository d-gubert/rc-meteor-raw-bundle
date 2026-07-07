function module(e,t,n){let i,r,a,l,s,o,c,u,d,k,m,h,x,p;n.link("react/jsx-runtime",{jsx(e){i=e},jsxs(e){r=e},Fragment(e){a=e}},0),n.link("@rocket.chat/css-in-js",{css(e){l=e}},1),n.link("@rocket.chat/ui-client",{UserStatus(e){s=e}},2),n.link("@rocket.chat/ui-contexts",{useRolesDescription(e){o=e},useSetting(e){c=e}},3),n.link("react",{useMemo(e){u=e}},4),n.link("react-i18next",{useTranslation(e){d=e}},5),n.link("../../../components/LocalTime",{default(e){k=e}},6),n.link("../../../components/MarkdownText",{default(e){m=e}},7),n.link("../../../components/UserCard",{UserCard(e){h=e},UserCardInfo(e){x=e},UserCardRole(e){p=e}},8);let b=l`
	display: -webkit-box;
	overflow: hidden;
	-webkit-line-clamp: 3;
	-webkit-box-orient: vertical;
	word-break: break-all;
`;n.exportDefault(({user:e})=>{let t=c("UI_Use_Real_Name",!1),n=o(),{t:l}=d(),{username:f,avatarETag:g,name:w,statusText:U,nickname:_,roles:T,utcOffset:j,bio:C}=e,v=u(()=>({username:f,etag:g,name:t?w:f,nickname:_,status:i(s.Online,{}),customStatus:U??i(a,{}),roles:T&&n(T).map((e,t)=>i(p,{children:e},t)),localTime:j&&Number.isInteger(j)&&i(k,{utcOffset:j}),bio:C?i(x,{withTruncatedText:!1,className:b,height:"x60",children:"string"==typeof C?i(m,{variant:"inline",content:C}):C}):i(a,{})}),[g,C,n,w,_,T,t,U,f,j]);return r(a,{children:[i("p",{children:l("core.You_are_logged_in_as")}),i(h,{user:v})]})})}

