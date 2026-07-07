function module(a,t,e){let l,n;function r({canvas:a,context:t,init:e,t:r}){return l(async(l,c)=>{let i=a.current;if(!i)return;let u=t??await e(i,void 0,r);await n(u,l,c)})}e.export({useUpdateChartData:()=>r}),e.link("@rocket.chat/fuselage-hooks",{useStableCallback(a){l=a}},0),e.link("../../../../../app/livechat/client/lib/chartHandler",{updateChart(a){n=a}},1)}

