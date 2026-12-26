import { useEffect, useEffectEvent, useState } from "react";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";

const ELEMENT_ID = "qr-reader";
// The camera sees the same code many times per second; repeats are ignored.
const REPEAT_DELAY = 4000;

function QRScanner({ onScan }) {
  const [error, setError] = useState("");
  const handleScan = useEffectEvent((code) => onScan(code));

  useEffect(() => {
    const scanner = new Html5Qrcode(ELEMENT_ID, { formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE], verbose: false });
    let last = { code: null, time: 0 };

    const started = scanner
      .start(
        { facingMode: "environment" },
        { fps: 10, qrbox: (width, height) => { const size = Math.floor(Math.min(width, height) * 0.7); return { width: size, height: size }; } },
        (code) => {
          const now = Date.now();
          if (code === last.code && now - last.time < REPEAT_DELAY) return;
          last = { code, time: now };
          handleScan(code);
        },
        // Called for every frame without a code; that is normal, not an error.
        () => {},
      )
      .then(() => true)
      .catch(() => {
        setError("The camera could not be opened. Allow camera access in your browser, or type the code below.");
        return false;
      });

    // The camera must be fully started before it can be stopped.
    return () => {
      started.then((isRunning) => isRunning && scanner.stop().then(() => scanner.clear()).catch(() => {}));
    };
  }, []);

  return (
    <div>
      <div id={ELEMENT_ID} className={`overflow-hidden rounded-xl bg-black ${error ? "hidden" : "min-h-64"}`} />
      {error && <p role="alert" className="card p-4 text-muted">{error}</p>}
    </div>
  );
}

export default QRScanner;
