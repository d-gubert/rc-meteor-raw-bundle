function module(e,t,i){let l,a,n,o;i.link("react/jsx-runtime",{jsx(e){l=e}},0),i.link("@rocket.chat/ui-contexts",{usePermission(e){a=e}},1),i.link("./MailerPage",{default(e){n=e}},2),i.link("../../notAuthorized/NotAuthorizedPage",{default(e){o=e}},3),i.exportDefault(()=>a("access-mailer")?l(n,{}):l(o,{}))}

