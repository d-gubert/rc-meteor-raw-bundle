function module(e,t,r){let u,i,l,n,a;r.link("react/jsx-runtime",{jsx(e){u=e}},0),r.link("@rocket.chat/ui-contexts",{useUserId(e){i=e},useRouter(e){l=e}},1),r.link("@rocket.chat/web-ui-registration",{default(e){n=e}},2),r.link("react",{useEffect(e){a=e}},3),r.exportDefault(()=>{let e=i(),t=l();return(a(()=>{e&&t.navigate("/home")},[e,t]),e)?null:u(n,{defaultRoute:"secret-register"})})}

