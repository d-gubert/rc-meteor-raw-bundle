function module(l,a,s){let i,n;s.link("../../utils/client/lib/SDKClient",{sdk(l){i=l}},0),s.link("../../utils/client/slashCommand",{slashCommands(l){n=l}},1),n.add({command:"tableflip",callback:async({message:l,params:a})=>{await i.call("sendMessage",{...l,msg:`${a} (╯\xb0□\xb0）╯︵ ┻━┻`})},options:{description:"Slash_Tableflip_Description",params:"your_message_optional",clientOnly:!0}})}

