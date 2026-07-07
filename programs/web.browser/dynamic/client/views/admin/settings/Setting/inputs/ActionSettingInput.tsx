function module(t,n,e){let i,o,u,l;e.link("react/jsx-runtime",{jsx(t){i=t}},0),e.link("@rocket.chat/core-typings",{isActionSettingWithEndpoint(t){o=t}},1),e.link("./EndpointActionInput",{default(t){u=t}},2),e.link("./MethodActionInput",{default(t){l=t}},3),e.exportDefault(function({value:t,...n}){return o(t)?i(u,{endpoint:{method:t.method,path:t.path},...n}):i(l,{value:t,...n})})}

