import { ScanResponse } from "../types";

// In development the backend runs locally. In production it runs on
// PythonAnywhere. The frontend never holds the VirusTotal key.
const API_BASE_URL = import.meta.env.DEV
  ? "http://127.0.0.1:5000"
  : "https://yudhadevsec.pythonanywhere.com";

export const scanUrl = async (url: string): Promise<ScanResponse> => {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/scan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
  } catch {
    throw new Error(
      "Could not reach the scan server. It may be offline or restarting. Check your connection and try again."
    );
  }

  if (!res.ok) {
    let message = `Scan server returned an error (${res.status}).`;
    try {
      const data = await res.json();
      if (data.error) message = data.error;
    } catch {
      // Keep the status based message above.
    }
    throw new Error(message);
  }

  return (await res.json()) as ScanResponse;
};
