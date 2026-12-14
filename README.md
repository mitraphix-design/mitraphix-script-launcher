# Mitraphix Script Launcher
### 📥 Download Latest Release

[![Download](https://img.shields.io/badge/DOWNLOAD-V1.4.5--STABLE-007EC6?logo=gitlab&style=for-the-badge)](https://gitlab.com/mitraphix/mitraphix-script-launcher/-/releases)

**Mitraphix Script Launcher** is a professional, high-performance Adobe Illustrator extension designed to streamline your script-based workflow. It provides a modern, glassmorphic interface to organize, search, and launch your custom scripts with ease.

## 🎬 Video Demonstration

[![Mitraphix Script Launcher Video Demonstration](https://img.youtube.com/vi/74qvOjWFu6Q/hqdefault.jpg)](https://youtu.be/74qvOjWFu6Q)

Click the thumbnail above to watch the demonstration on YouTube.

## 🖥️ Interface Preview

![Mitraphix Script Launcher Screenshot](screenshot.png)

## ✨ What's New in v1.4.5

- **Persistent AppData Storage:** Enabled Node.js integration inside the CEP engine, allowing settings and script shortcuts to be permanently written to your local drive (`storage.json` under AppData) instead of temporary browser cache.
- **Fixed Folder Removal:** Corrected path-handling comparison so that removing script folders now works reliably on Windows.
- **Watchdog Saving Refinements:** Resolved a bug that blocked explicit empty configuration saves, such as when executing a "Reset All Settings" or removing the last remaining folder.
- **Improved Escape Key Control:** Pressing the `Escape` key inside the search bar now fully clears the search value, resets the filter list, and exits input focus.
- **Shortcut Modal Keyboard Navigation:** Added support for the `Escape` key to cancel/close the shortcut setter modal and the `Enter` key to submit/save it.
- **Delete Confirmation Modal:** Integrated a confirmation modal when deleting custom shortcuts from the Shortcut Manager to prevent accidental deletions.

## 🚀 Key Features

- **Multi-Folder Management:** Add and manage multiple script directories simultaneously.
- **Custom Keyboard Shortcuts:** Assign global shortcuts to any script for instant execution (Right-click a script to set).
- **Industrial-Grade Data Safety:**
  - **Atomic Writing:** Prevents file corruption during power failures or crashes.
  - **Self-Healing Watchdog:** Automatically detects and recovers data if the main storage file is missing or corrupted.
  - **Multi-Layer Backups:** Your data is protected by physical `.bak` files, `.emergency` snapshots, and browser-based redundancy.
- **Professional Shortcut Manager:** View, edit, and delete all your assigned shortcuts in a sorted, searchable list.
- **Conflict Management:** Beautiful custom modals to handle and resolve shortcut collisions.
- **Blazing Fast Search:** Find the script you need instantly with real-time filtering and a dedicated scanning status indicator.
- **Premium UI/UX:** A sleek, glassmorphic dark-theme with smooth animations, high-DPI font smoothing (Retina support), and interactive micro-animations.
- **Full Settings Reset:** A secure "Factory Reset" option to wipe all data and start fresh if needed.

## 🛠️ Installation

### ZXP Package (Recommended)
1. Go to the **Deploy > Releases** section in the left sidebar of this GitLab repository.
2. Download the latest `.zxp` file.
3. Install it using a ZXP manager like [Anastasiy's Extension Manager](https://install.anastasiy.com/), [ZXP Installer](https://zxpinstaller.com/), or the [aescripts ZXP Installer](https://aescripts.com/learn/post/zxp-installer).
4. Restart Adobe Illustrator.
5. Go to `Window > Extensions > Mitraphix Script Launcher`.

### Manual Development Install
1. Clone this repository into your extension folder:
   - **Win:** `C:\Users\<user>\AppData\Roaming\Adobe\CEP\extensions\`
   - **Mac:** `~/Library/Application Support/Adobe/CEP/extensions/`
2. Ensure you have enabled Debug Mode for Adobe extensions on your system.
3. Restart Adobe Illustrator.

## 📖 How to Use

1. **Add Folders:** Click the "Add Script Folder" icon in the header to select a directory containing your `.jsx`, `.js`, or `.jsxbin` scripts.
2. **Assign Shortcuts:** Right-click any script in the list to open the Shortcut Setter. Press your desired key combination and hit **Save**.
3. **Search & Filter:** Use the search bar at the top to filter scripts instantly. Press `Escape` to clear focus from the search bar.
4. **Manage Shortcuts:** Access the **Shortcut Manager** from the Settings menu to see all active shortcuts in an alphabetical list.
5. **Remove Folders:** Right-click any folder header to remove it from the launcher.
6. **Recovery:** If your settings ever seem missing, the app's internal Watchdog will attempt to restore them automatically within 60 seconds of startup.

## ⚡ Pro Tip: The Ultimate Workflow (Instant Execution)

Adobe Illustrator does not natively allow keyboard shortcuts to be assigned directly to Extension panels. However, you can use **Actions** to bypass this limitation and create a blazing-fast workflow!

**Step-by-Step Setup:**
1. Open the **Actions** panel in Illustrator (`Window > Actions`).
2. Create a **New Action** and assign a Function Key (e.g., `F2`).
3. Click the flyout menu (≡) on the top-right of the Actions panel and choose **"Insert Menu Item"**.
4. Type exactly **Mitraphix Script Launcher** in the prompt window and click **OK**.
5. Stop the Action recording.

**How it works:** Now, whenever you press `F2`, the Mitraphix Script Launcher will instantly open and take focus. You can then immediately press your custom script shortcut, and the script will execute instantly without needing to touch your mouse!

## 🤝 Support & Contribution

If you find this tool useful, consider supporting future Mitraphix projects:

- **GitLab:** [Follow Mitraphix on GitLab](https://gitlab.com/mitraphix)
- **Donate:** [Support via PayPal](https://paypal.me/mitraphix)

---

**Designed & Developed by Suman Mitra** © 2026 Mitraphix Design. All rights reserved.