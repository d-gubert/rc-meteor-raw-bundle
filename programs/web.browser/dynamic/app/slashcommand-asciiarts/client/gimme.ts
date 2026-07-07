function module(i,l,n){let s,a;async function e({message:i,params:l}){await s.call("sendMessage",{...i,msg:`༼ つ ◕_◕ ༽つ ${l}`})}n.link("../../utils/client/lib/SDKClient",{sdk(i){s=i}},0),n.link("../../utils/client/slashCommand",{slashCommands(i){a=i}},1),a.add({command:"gimme",callback:e,options:{description:"Slash_Gimme_Description",params:"your_message_optional",clientOnly:!0}})}

