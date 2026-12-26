const SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";

// Downloads the Razorpay checkout only when someone is about to pay.
const loadRazorpay = () =>
  new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve(window.Razorpay);

    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.onload = () => resolve(window.Razorpay);
    script.onerror = () => {
      script.remove();
      reject(new Error("The payment window could not be loaded. Check your connection and try again."));
    };
    document.body.append(script);
  });

export default loadRazorpay;
