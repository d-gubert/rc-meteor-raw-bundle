function module(e,n,t){let l,i,c;t.link("react/jsx-runtime",{jsx(e){l=e}},0),t.link("@rocket.chat/fuselage",{NavBarItem(e){i=e}},1),t.link("./hooks/useOmnichannelLivechatToggle",{useOmnichannelLivechatToggle(e){c=e}},2),t.exportDefault(e=>{let{handleAvailableStatusChange:n,title:t,icon:a,isSuccess:o}=c();return l(i,{...e,id:"omnichannel-status-toggle",title:t,success:o,icon:a,onClick:n})})}

