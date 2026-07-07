function module(e,t,r){let n;r.export({useCheckoutUrl:()=>o},!0),r.link("@rocket.chat/ui-contexts",{useAbsoluteUrl(e){n=e}},0);let o=()=>{let e=n()("/links/manage-subscription");return t=>{let r=new URL(e);return t&&Object.entries(t).forEach(([e,t])=>{r.searchParams.append(e,t.toString())}),r.toString()}}}

