function module(r,e,o){o.export({RocketChatError:()=>s});class s extends Error{error;reason;details;constructor(r,e,o){super(e?`${e} [${r}]`:`[${r}]`),this.error=r,this.reason=e,this.details=o}}}

