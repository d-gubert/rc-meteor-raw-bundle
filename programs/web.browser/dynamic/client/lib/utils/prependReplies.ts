function module(e,n,t){let a;t.export({prependReplies:()=>i},!0),t.link("../getPermaLink",{getPermaLink(e){a=e}},0);let i=async(e,n=[])=>{let t=await Promise.all(n.map(async({_id:e})=>{let n=await a(e);return`[ ](${n})`}));return t.push(e),t.join("\n")}}

