function module(e,t,u){let c,n;u.export({useSmtpQuery:()=>r},!0),u.link("@rocket.chat/ui-contexts",{useEndpoint(e){c=e}},0),u.link("@tanstack/react-query",{useQuery(e){n=e}},1);let r=()=>{let e=c("GET","/v1/smtp.check");return n({queryKey:["smtp.check"],queryFn:async()=>e()})}}

