function module(t,n,e){let o,i,u;e.link("react/jsx-runtime",{jsx(t){o=t}},0),e.link("@rocket.chat/ui-contexts",{useEndpoint(t){i=t}},1),e.link("./ActionInputBase",{default(t){u=t}},2),e.exportDefault(function({endpoint:t,...n}){let e=i(t.method,t.path);return o(u,{onAction:()=>e({}),...n})})}

