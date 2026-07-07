function module(e,t,o){let l,n;o.export({original:()=>r},!0),o.link("./code.js",{code(e){l=e}},0),o.link("./markdown.js",{markdown(e){n=e}},1);let r=(e,t={supportSchemesForLink:"http,https",headers:!0})=>(e=l(e),(e=n(e,t)).html=e.html.replace(/\n/gm,"<br>"),e)}

