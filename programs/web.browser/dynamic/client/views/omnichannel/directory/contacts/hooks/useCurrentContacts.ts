function module(t,e,n){let c,r;n.export({useCurrentContacts:()=>u},!0),n.link("@rocket.chat/ui-contexts",{useEndpoint(t){c=t}},0),n.link("@tanstack/react-query",{useQuery(t){r=t}},1);let u=t=>{let e=c("GET","/v1/omnichannel/contacts.search");return r({queryKey:["current-contacts",t],queryFn:()=>e(t)})}}

