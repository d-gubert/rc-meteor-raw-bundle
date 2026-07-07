function module(e,t,i){let n,r,o;i.link("react/jsx-runtime",{jsx(e){n=e}},0),i.link("@rocket.chat/emitter",{Emitter(e){r=e}},1),i.link("@rocket.chat/ui-contexts",{SessionContext(e){o=e}},2);let c=new Map,l=new r,a={query:e=>[t=>l.on(e,t),()=>c.get(e)],dispatch:(e,t)=>{c.has(e)&&c.get(e)===t||(c.set(e,t),l.emit(e))}};i.exportDefault(({children:e})=>n(o.Provider,{value:a,children:e}))}

