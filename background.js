const COMMAND = "copy-url";

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== COMMAND) return;

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !tab.url) return;

  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: async (url) => {
        const showToast = (message, success) => {
          const toast = document.createElement("div");
          toast.textContent = message;
          toast.setAttribute("role", "status");
          toast.style.all = "initial";
          toast.style.position = "fixed";
          toast.style.right = "20px";
          toast.style.bottom = "20px";
          toast.style.zIndex = "2147483647";
          toast.style.padding = "10px 14px";
          toast.style.borderRadius = "8px";
          toast.style.background = success ? "#18181b" : "#dc2626";
          toast.style.color = "#ffffff";
          toast.style.font = "500 13px/1.4 system-ui, -apple-system, sans-serif";
          toast.style.boxShadow = "0 6px 24px rgba(0, 0, 0, 0.22)";
          toast.style.opacity = "0";
          toast.style.transform = "translateY(6px)";
          toast.style.transition = "opacity 150ms ease, transform 150ms ease";

          (document.body || document.documentElement).appendChild(toast);
          requestAnimationFrame(() => {
            toast.style.opacity = "1";
            toast.style.transform = "translateY(0)";
          });

          setTimeout(() => {
            toast.style.opacity = "0";
            toast.style.transform = "translateY(4px)";
            setTimeout(() => toast.remove(), 150);
          }, 1600);
        };

        let copied = false;

        try {
          if (window.isSecureContext && navigator.clipboard) {
            await navigator.clipboard.writeText(url);
            copied = true;
          }
        } catch {
          // Fall through to execCommand for restricted contexts.
        }

        if (!copied) {
          try {
            const activeElement = document.activeElement;
            const selection = document.getSelection();
            const ranges = [];

            if (selection) {
              for (let i = 0; i < selection.rangeCount; i++) {
                ranges.push(selection.getRangeAt(i).cloneRange());
              }
            }

            const textarea = document.createElement("textarea");
            textarea.value = url;
            textarea.setAttribute("readonly", "");
            textarea.style.position = "fixed";
            textarea.style.top = "0";
            textarea.style.left = "0";
            textarea.style.opacity = "0";

            try {
              document.body.appendChild(textarea);
              textarea.select();
              textarea.setSelectionRange(0, url.length);
              copied = document.execCommand("copy");
            } finally {
              textarea.remove();

              if (selection) {
                selection.removeAllRanges();
                ranges.forEach((range) => selection.addRange(range));
              }

              if (activeElement instanceof HTMLElement) {
                activeElement.focus({ preventScroll: true });
              }
            }
          } catch {
            // The failure toast below reports the final result.
          }
        }

        showToast(copied ? "URL copied" : "Couldn't copy URL", copied);
        return copied;
      },
      args: [tab.url]
    });
  } catch {
    // Restricted pages such as chrome:// pages cannot show an in-page toast.
  }
});
