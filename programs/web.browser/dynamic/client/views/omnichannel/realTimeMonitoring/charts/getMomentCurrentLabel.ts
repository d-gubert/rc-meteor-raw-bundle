function module(e,t,n){let a,o;n.export({getMomentCurrentLabel:()=>r},!0),n.link("date-fns",{format(e){a=e},addHours(e){o=e}},0);let r=(e=Date.now())=>{let t=new Date(e),n=o(t,1);return`${a(t,"ha")}-${a(n,"ha")}`}}

