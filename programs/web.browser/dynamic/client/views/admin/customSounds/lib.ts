function module(e,n,t){let i;function l(e,n){let t=[];return e.name||t.push("Name"),e._id||n||t.push("Sound File"),n&&!i.includes(n.type)&&t.push("FileType"),t}t.export({validate:()=>l}),t.link("../../../../lib/constants",{CUSTOM_SOUND_ALLOWED_MIME_TYPES(e){i=e}},0)}

