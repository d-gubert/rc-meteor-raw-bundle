function module(e,n,t){let s,u;t.export({useUnreadMessages:()=>r},!0),t.link("@rocket.chat/ui-contexts",{useSession(e){s=e}},0),t.link("react-i18next",{useTranslation(e){u=e}},1);let r=()=>{let{t:e}=u(),n=s("unread");if("number"==typeof n)return e("unread_messages_counter",{count:n})}}

