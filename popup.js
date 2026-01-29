import { Wallet, ethers } from "./lib/ethers.min.js";

const output = document.getElementById("output");
const addressEl = document.getElementById("address");
const pendingDiv = document.getElementById("pending");
const requestDetails = document.getElementById("requestDetails");
const approveBtn = document.getElementById("approve");
const rejectBtn = document.getElementById("reject");

let wallet;
let currentRequest = null;

// Create wallet
document.getElementById("create").onclick = async () => {
  wallet = Wallet.createRandom();
  await chrome.storage.local.set({ privateKey: wallet.privateKey });
  addressEl.textContent = "Address: " + wallet.address;
  output.textContent = "Mnemonic: " + wallet.mnemonic.phrase;
};

// Listen for requests from content script (dApp)
window.addEventListener("message", async (event) => {
  if(event.data.type === "BETASAFE_REQUEST") {
    currentRequest = event.data;
    requestDetails.textContent = JSON.stringify(event.data, null, 2);
    pendingDiv.style.display = "block";
  }
});

// Approve button
approveBtn.onclick = async () => {
  if(!currentRequest) return;

  let result, error;
  try {
    if(!wallet) {
      const { privateKey } = await chrome.storage.local.get("privateKey");
      wallet = new Wallet(privateKey);
    }

    const { method, params } = currentRequest;

    if(method === "eth_requestAccounts") {
      result = [wallet.address];
    }

    if(method === "eth_sendTransaction") {
      // Sign transaction
      result = await wallet.signTransaction(params[0]);

      // OPTIONAL: send to Sepolia via RPC
      const provider = new ethers.JsonRpcProvider("https://sepolia.infura.io/v3/YOUR_INFURA_KEY");
      await provider.sendTransaction(result); // broadcast
    }
  } catch(err) {
    error = err.message;
  }

  // Send response back to dApp
  currentRequest.source.postMessage({
    type: "BETASAFE_RESPONSE",
    method: currentRequest.method,
    result,
    error
  }, "*");

  // Reset
  currentRequest = null;
  pendingDiv.style.display = "none";
};

// Reject button
rejectBtn.onclick = () => {
  if(!currentRequest) return;

  currentRequest.source.postMessage({
    type: "BETASAFE_RESPONSE",
    method: currentRequest.method,
    error: "User rejected"
  }, "*");

  currentRequest = null;
  pendingDiv.style.display = "none";
};
