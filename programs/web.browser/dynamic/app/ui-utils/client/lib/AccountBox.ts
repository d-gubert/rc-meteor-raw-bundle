function module(t,e,s){let n;s.export({isAppAccountBoxItem:()=>u,AccountBox:()=>i},!0),s.link("../../../utils/client/lib/SDKClient",{sdk(t){n=t}},0);let u=t=>"isAppButtonItem"in t,i=new class{setStatus(t,e){return n.rest.post("/v1/users.setStatus",{status:t,message:e})}}}

