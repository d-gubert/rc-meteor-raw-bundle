function module(e,t,r){let a,n;r.export({useFirstUnreadMessageId:()=>s},!0),r.link("react",{useSyncExternalStore(e){a=e}},0),r.link("../contexts/ChatContext",{useChat(e){n=e}},1);let s=()=>{let e=n();if(!e)throw Error("useFirstUnreadMessageId must be used within a ChatContextProvider");return a(e.readStateManager.onUnreadStateChange,e.readStateManager.getFirstUnreadRecordId)}}

