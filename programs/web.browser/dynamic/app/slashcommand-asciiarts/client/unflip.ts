function module(l,n,s){let a,i;s.link("../../utils/client/lib/SDKClient",{sdk(l){a=l}},0),s.link("../../utils/client/slashCommand",{slashCommands(l){i=l}},1),i.add({command:"unflip",callback:async({message:l,params:n})=>{await a.call("sendMessage",{...l,msg:`${n} ┬─┬ ノ( ゜-゜ノ)`})},options:{description:"Slash_TableUnflip_Description",params:"your_message_optional",clientOnly:!0}})}

