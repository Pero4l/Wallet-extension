window.ethereum = {
  isBlockSafe: true,

  request: async ({ method, params }) => {
    return window.postMessage(
      { type: "BLOCKSAFE_REQUEST", method, params },
      "*"
    );
  }
};
