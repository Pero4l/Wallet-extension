// Inject provider into every page
const script = document.createElement("script");
script.textContent = `
  window.ethereum = {
    isBetaSafe: true,
    request: async ({ method, params }) => {
      return new Promise((resolve, reject) => {
        window.postMessage({ type: 'BETASAFE_REQUEST', method, params }, '*');

        function handler(event) {
          if(event.data.type === 'BETASAFE_RESPONSE' && event.data.method === method) {
            window.removeEventListener('message', handler);
            if(event.data.error) reject(event.data.error);
            else resolve(event.data.result);
          }
        }

        window.addEventListener('message', handler);
      });
    }
  };
`;
document.documentElement.appendChild(script);
