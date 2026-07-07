function module(r,o,t){t.export({FormValidationError:()=>s,FormFetchError:()=>e,ContactNotFoundError:()=>n,ProviderNotFoundError:()=>c});class s extends Error{constructor(r){super(r)}}class e extends Error{constructor(r){super(r)}}class n extends e{constructor(){super("error-contact-not-found")}}class c extends e{constructor(){super("error-provider-not-found")}}}

