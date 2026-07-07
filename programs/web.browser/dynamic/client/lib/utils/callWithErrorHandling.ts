function module(t,e,l){let r,a;l.export({callWithErrorHandling:()=>i},!0),l.link("../../../app/utils/client/lib/SDKClient",{sdk(t){r=t}},0),l.link("../toast",{dispatchToastMessage(t){a=t}},1);let i=async(t,...e)=>{try{return await r.call(t,...e)}catch(t){throw a({type:"error",message:t}),t}}}

