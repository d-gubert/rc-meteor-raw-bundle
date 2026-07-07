function module(t,e,n){let r,o,l;n.link("react/jsx-runtime",{jsx(t){r=t}},0),n.link("../apps/orchestrator",{AppClientOrchestratorInstance(t){o=t}},1),n.link("../contexts/AppsContext",{AppsContext(t){l=t}},2),n.exportDefault(({children:t})=>r(l.Provider,{value:o,children:t}))}

