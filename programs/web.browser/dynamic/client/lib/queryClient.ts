function module(e,n,r){let t;r.export({queryClient:()=>o},!0),r.link("@tanstack/react-query",{QueryClient(e){t=e}},0);let o=new t({defaultOptions:{queries:{refetchOnWindowFocus:!1,retry:"true"===process.env.TEST_MODE||"api"===process.env.TEST_MODE},mutations:{onError:console.warn}}})}

