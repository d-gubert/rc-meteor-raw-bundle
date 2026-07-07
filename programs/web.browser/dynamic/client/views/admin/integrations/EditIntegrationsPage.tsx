function module(t,e,o){let i,n,u,l;o.link("react/jsx-runtime",{jsx(t){i=t}},0),o.link("@rocket.chat/ui-contexts",{useRouteParameter(t){n=t}},1),o.link("./incoming/EditIncomingWebhook",{default(t){u=t}},2),o.link("./outgoing/EditOutgoingWebhook",{default(t){l=t}},3),o.exportDefault(()=>"outgoing"===n("type")?i(l,{}):i(u,{}))}

