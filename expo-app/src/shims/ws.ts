const NativeWebSocket = globalThis.WebSocket;

if (!NativeWebSocket) {
  throw new Error("WebSocket is not available in this runtime.");
}

export const WebSocket = NativeWebSocket;
export default NativeWebSocket;
