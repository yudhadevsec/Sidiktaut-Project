// Sidiktaut background service worker.
// Production endpoint. For local backend work, point this at
// http://127.0.0.1:5000/scan and add that origin to host_permissions.
const API_ENDPOINT = "https://yudhadevsec.pythonanywhere.com/scan";

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "REQUEST_SCAN" && request.url) {

    performScan(request.url)
      .then(data => sendResponse({ success: true, data: data }))
      .catch(err => sendResponse({ success: false, error: err.message }));

    return true; // Keep the message channel open for the async reply.
  }

  if (request.action === "SHOW_DETAIL_OVERLAY") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, request);
      }
    });
  }
});

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: "sidiktaut_scan_link",
      title: "Scan this link with Sidiktaut",
      contexts: ["link"]
    });
  });
});

chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId === "sidiktaut_scan_link" && info.linkUrl) {
    handleContextMenuScan(info.linkUrl);
  }
});

async function performScan(url) {
  try {
    const response = await fetch(API_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-CLIENT-ID": "sidiktaut-ext" },
      body: JSON.stringify({ url })
    });

    if (!response.ok) {
        try {
            const errData = await response.json();
            throw new Error(errData.error || "Server Error");
        } catch (e) {
            throw new Error(`Scan server returned an error (${response.status})`);
        }
    }

    return await response.json();
  } catch (error) {
    if (error.message.includes("Failed to fetch")) {
        throw new Error("Could not reach the scan server. Check your connection and try again.");
    }
    throw error;
  }
}

async function handleContextMenuScan(url) {
  const loadingId = `loading-${Date.now()}`;

  chrome.notifications.create(loadingId, {
    type: "basic",
    iconUrl: "icon.png",
    title: "SidikTaut",
    message: "Analyzing link...",
    priority: 1,
    silent: true
  });

  try {
    const data = await performScan(url); // Re-use fungsi fetch diatas

    chrome.notifications.clear(loadingId);

    const resultId = `res-${Date.now()}`;
    const storageKey = `data_${resultId}`;
    await chrome.storage.local.set({ [storageKey]: data });

    const malicious = data.malicious || 0;
    const isSafe = malicious === 0;

    chrome.notifications.create(resultId, {
      type: "basic",
      iconUrl: "icon.png",
      title: isSafe ? "No threats detected" : "Threat detected",
      message: isSafe
        ? `Reputation score: ${data.reputation}/100. Click for details.`
        : `${malicious} engine(s) flagged this link. Click for details.`,
      buttons: [{ title: "View details" }],
      priority: 2,
      requireInteraction: true
    });

  } catch (error) {
    chrome.notifications.clear(loadingId);
    chrome.notifications.create(`err-${Date.now()}`, {
      type: "basic", iconUrl: "icon.png", title: "Scan failed", message: error.message
    });
  }
}

chrome.notifications.onButtonClicked.addListener((notifId, btnIdx) => openDetail(notifId));
chrome.notifications.onClicked.addListener((notifId) => openDetail(notifId));

async function openDetail(notifId) {
  const storageKey = `data_${notifId}`;
  const res = await chrome.storage.local.get(storageKey);
  const data = res[storageKey];
  if (!data) return;

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) return;

  if (!tab.url.startsWith("http")) {
    chrome.notifications.create("err-url", {
      type: "basic", iconUrl: "icon.png", title: "Error", message: "Details cannot open on a browser system page."
    });
    return;
  }

  try {
    await chrome.tabs.sendMessage(tab.id, { action: "SHOW_DETAIL_OVERLAY", data });
  } catch (err) {
    // The content script may not be loaded yet. Inject it, then retry.
    chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["content.js"]
    }).then(() => {
        setTimeout(() => {
            chrome.tabs.sendMessage(tab.id, { action: "SHOW_DETAIL_OVERLAY", data });
        }, 500);
    });
  }
}