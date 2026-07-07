function module(t,e,n){let o,a;n.export({useRemoveWebDAVAccountIntegrationMutation:()=>u},!0),n.link("@rocket.chat/ui-contexts",{useEndpoint(t){o=t}},0),n.link("@tanstack/react-query",{useMutation(t){a=t}},1);let u=t=>{let e=o("POST","/v1/webdav.removeWebdavAccount");return a({mutationFn:async({accountSelected:t})=>{await e({accountId:t})},...t})}}

