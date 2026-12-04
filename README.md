# TabNote 📝

<!-- This is a placeholder for a future Chrome Web Store link -->
<p align="center">
  <a href="#">
    <img src="https://img.shields.io/badge/Chrome_Web_Store-Coming_Soon-blue.svg" alt="Chrome Web Store"/>
  </a>
</p>

<p align="center">
  <a href="#" target="_blank">
    <img src="./misc/preview.gif" alt="TabNote Demo" width="100%" style="border-radius: 12px;"/>
  </a>
</p>

**TabNote** is a sleek, modern, and high-performance sticky note extension for Chromium browsers, designed to give you a dedicated, persistent notepad for every single tab you open. Boost your productivity by jotting down thoughts, to-do lists, and code snippets right where you need them, without ever leaving your page.

Our goal is to create a beautiful, frictionless note-taking experience that feels like a native part of your browser.

## ✨ Features

-   **Per-Tab Persistent Notes:** Every note is automatically saved and tied to its specific website, ready for you when you return.
-   **Full Markdown Support:** Write in rich text with headers, lists, bold, italics, code blocks, and more. What you write is what you get.
-   **Interactive Checkboxes:** Create to-do lists with ` - [ ] ` and check them off directly in the rendered view. The changes are saved automatically!
-   **High-Performance UI:**
    -   **GPU-Accelerated Dragging:** Enjoy a buttery-smooth, 60fps dragging experience thanks to CSS `transform`.
    -   **Lazy Loading:** The extension only activates when you click the icon, ensuring zero impact on your browser's performance, no matter how many tabs you have open.
-   **Advanced Customization & Controls:**
    -   **Settings Panel:** Customize font size, note opacity, and default note templates.
    -   **Themes:** Choose between dark, light, and ocean color schemes.
    -   **Backup & Restore:** Export all notes to a JSON backup and import it later.
    -   **Optional Cloud Sync:** Sync notes across devices using Chrome profile storage, with explicit opt-in and local-only fallback when storage quotas are exceeded.
    -   **Keyboard Shortcut:** Toggle the note on the active page with `Alt+Shift+N` (customizable in browser shortcut settings).
    -   **Global Search:** Search notes saved for all websites from the settings panel.
    -   **Snap to Corner:** Instantly move and pin the note to the top-right corner with a single click.
    -   **Copy Content:** A one-click button to copy the note's raw content to your clipboard.
-   **Modern & Intuitive Design:** A sleek, dark-themed UI inspired by macOS aesthetics, designed to be both beautiful and functional.

## 🚀 Installation (From Source)

Until the extension is published on the Chrome Web Store, you can install it manually:

1.  **Download or Clone:** Download this repository as a ZIP file and extract it, or clone it using Git.
2.  **Open Chrome Extensions:** In your browser, navigate to `chrome://extensions`.
3.  **Enable Developer Mode:** Turn on the "Developer mode" toggle in the top-right corner.
4.  **Load Unpacked:** Click the **`Load unpacked`** button.
5.  **Select Folder:** In the file dialog, select the project folder (the one containing `manifest.json`).

The TabNote icon will now appear in your browser's toolbar!

## 🛠️ Usage

Using TabNote is incredibly simple:

1.  **Click the Icon:** Click the TabNote icon in your toolbar to show or hide the note for the current tab.
2.  **Click to Edit:** Click anywhere on the note's content to enter **Edit Mode**.
3.  **Click Away to View:** Click outside the note to exit Edit Mode and see your beautifully rendered **Markdown**.
4.  **Drag to Move:** Click and drag the header to position the note anywhere on the screen.
5.  **Use Header Controls:** Use the icons in the header to minimize, pin, snap, copy, or open settings.

## 💡 Roadmap & Upcoming Features

This project is under continuous development. Here are some of the features on our roadmap:

-   **Official Chrome Web Store Listing.**

Chrome profile sync is off by default. Note contents are sent to Chrome Sync only after the user opts in; quota failures are reported and local notes are preserved. Publishing to the Chrome Web Store requires the maintainer's developer account.

## Testing

Run the backup and sync validation tests with `node --test`.

The extension requests access to the active tab only after the user clicks its toolbar button or invokes its keyboard shortcut. Rendered Markdown is sanitized before it is added to the page.

## 🤝 Contributing

Contributions to this project are welcome! If you have any suggestions or improvements, please fork the repository and submit a pull request.

1.  Fork the Project.
2.  Create your Feature Branch (`git checkout -b feature/AmazingNoteFeature`).
3.  Commit your Changes (`git commit -m 'Add some AmazingNoteFeature'`).
4.  Push to the Branch (`git push origin feature/AmazingNoteFeature`).
5.  Open a Pull Request.

## 🔧 Tech Stack

This project was brought to life with these amazing technologies:

-   **JavaScript (ES6+):** The core logic of the extension.
-   **HTML5 & CSS3:** For the structure and modern styling.
-   **Chrome Extension APIs (Manifest V3):** The foundation of the extension.
-   **marked.js:** A robust library for parsing Markdown content.

## 📄 License

This project is licensed under the MIT License - see the `LICENSE` file for details.