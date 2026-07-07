function module(n,l,a){let s,i;async function e({message:n,params:l}){await s.call("sendMessage",{...n,msg:`${l} ( ͡\xb0 ͜ʖ ͡\xb0)`})}a.link("../../utils/client/lib/SDKClient",{sdk(n){s=n}},0),a.link("../../utils/client/slashCommand",{slashCommands(n){i=n}},1),i.add({command:"lennyface",callback:e,options:{description:"Slash_LennyFace_Description",params:"your_message_optional",clientOnly:!0}})}

