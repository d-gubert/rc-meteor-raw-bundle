function module(s,a,l){let n,i;l.link("../../utils/client/lib/SDKClient",{sdk(s){n=s}},0),l.link("../../utils/client/slashCommand",{slashCommands(s){i=s}},1),i.add({command:"shrug",callback:async({message:s,params:a})=>{await n.call("sendMessage",{...s,msg:`${a} \xaf\\\\_(ツ)_/\xaf`})},options:{description:"Slash_Shrug_Description",params:"your_message_optional",clientOnly:!0}})}

