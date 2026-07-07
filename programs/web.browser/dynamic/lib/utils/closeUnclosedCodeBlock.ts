function module(e,o,l){l.export({closeUnclosedCodeBlock:()=>c},!0);let c=e=>(e.match(/```/g)||[]).length%2!=0?`${e}
\`\`\``:e}

