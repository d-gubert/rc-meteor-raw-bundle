function module(t,e,a){let c,i,n,o,l,r,s,h,u,d,_,k;a.link("react/jsx-runtime",{jsx(t){c=t},jsxs(t){i=t}},0),a.link("@rocket.chat/fuselage",{Box(t){n=t},CodeSnippet(t){o=t}},1),a.link("@rocket.chat/fuselage-hooks",{useClipboard(t){l=t}},2),a.link("@rocket.chat/ui-client",{Page(t){r=t},PageHeader(t){s=t},PageScrollableContentWithShadow(t){h=t}},3),a.link("@rocket.chat/ui-contexts",{useAbsoluteUrl(t){u=t},useSetting(t){d=t}},4),a.link("react-i18next",{useTranslation(t){_=t}},5),a.link("../../../components/RawText",{default(t){k=t}},6),a.exportDefault(()=>{let{t}=_(),e=d("Site_Url",u()("")).replace(/\/$/,""),a=`<!-- Start of Rocket.Chat Livechat Script -->
	<script type="text/javascript">
	(function(w, d, s, u) {
		w.RocketChat = function(c) { w.RocketChat._.push(c) }; w.RocketChat._ = []; w.RocketChat.url = u;
		var h = d.getElementsByTagName(s)[0], j = d.createElement(s);
		j.async = true; j.src = '${e}/livechat/rocketchat-livechat.min.js?_=201903270000';
		h.parentNode.insertBefore(j, h);
	})(window, document, 'script', '${e}/livechat');
	</script>`,{copy:p,hasCopied:x}=l(a);return i(r,{children:[c(s,{title:t("Installation")}),c(h,{children:i(n,{maxWidth:"x600",alignSelf:"center",children:[c("p",{children:c(k,{children:t("To_install_RocketChat_Livechat_in_your_website_copy_paste_this_code_above_the_last_body_tag_on_your_site")})}),c(o,{buttonText:t(x?"Copied":"Copy"),buttonDisabled:x,onClick:()=>p(),children:a})]})})]})})}

