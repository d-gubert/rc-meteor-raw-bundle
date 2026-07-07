function module(t,e,n){let o,r;n.export({useSendTelemetryMutation:()=>u},!0),n.link("@rocket.chat/ui-contexts",{useEndpoint(t){o=t}},0),n.link("@tanstack/react-query",{useMutation(t){r=t}},1);let u=()=>{let t=o("POST","/v1/statistics.telemetry");return r({mutationFn:t,onError:t=>{console.warn(t)}})}}

