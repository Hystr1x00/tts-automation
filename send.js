require("dotenv").config()
const puppeteer = require("puppeteer")
const fs = require("fs")

async function sendVoiceNote(targetContact, voiceFilePath) {
    if (!fs.existsSync(voiceFilePath)) {
        throw new Error(`Voice file not found: ${voiceFilePath}`)
    }

    const browser = await puppeteer.launch({
        headless: false,
        userDataDir: "./wa-session",
        executablePath: process.env.CHROME_PATH || undefined,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    })

    const pages = await browser.pages();
    const page = pages.length > 0 ? pages[0] : await browser.newPage();

    await page.setUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36");

    // Check if targetContact is likely a phone number (digits > 5)
    // Removing spaces/dashes before checking
    const cleanTarget = targetContact.replace(/[\s\-\+]/g, '')
    const isPhoneNumber = /^\d{6,}$/.test(cleanTarget)

    if (isPhoneNumber) {
        console.log(`Target looks like a phone number (${cleanTarget}). Navigating to direct link...`)
        await page.goto(`https://web.whatsapp.com/send?phone=${cleanTarget}`)
    } else {
        await page.goto("https://web.whatsapp.com")
    }

    console.log("Waiting for WhatsApp Web to load...")

    // Wait for load. If direct link, we might land directly on chat, so waiting for title "WhatsApp" might be tricky if it changes title to contact name.
    // Safe bet: wait for span[title] OR assume load if time passes.
    try {
        await page.waitForSelector("span[title]", { timeout: 60000 })
    } catch (e) {
        console.log("Load check warning: Timeout waiting for initial selector. Continuing...")
    }
    console.log("WhatsApp Web loaded.")

    if (!isPhoneNumber) {
        // Search for contact/group ONLY if it's NOT a direct phone number link
        console.log(`Searching for: ${targetContact}`)
        const searchSelectors = [
            'div[contenteditable="true"][data-tab="3"]',
            'div[title="Search input textbox"]'
        ]

        let searchInput;
        for (const sel of searchSelectors) {
            try {
                searchInput = await page.waitForSelector(sel, { timeout: 5000 });
                if (searchInput) break;
            } catch (e) { }
        }

        if (searchInput) {
            await searchInput.click();
            await page.keyboard.type(targetContact);
            await page.keyboard.press("Enter");

            console.log("Waiting 3s for chat to open...");
            await new Promise(r => setTimeout(r, 3000));
        } else {
            console.error("Could not find search bar.")
        }
    } else {
        // If direct link, wait a bit for chat frame to be fully ready
        console.log("Waiting for direct chat to interpret...")
        await new Promise(r => setTimeout(r, 5000));
    }

    // --- Attachment Logic ---
    console.log("Looking for attachment icon...");
    const attachSelectors = [
        'span[data-icon="plus-rounded"]',
        'div[aria-label="Attach"]',
        'span[data-icon="plus"]',
        'span[data-icon="clip"]'
    ];

    let attachBtn;
    for (const sel of attachSelectors) {
        try {
            attachBtn = await page.waitForSelector(sel, { timeout: 10000 });
            if (attachBtn) {
                console.log(`Found attachment button: ${sel}`);
                await attachBtn.click();
                break;
            }
        } catch (e) { }
    }

    if (!attachBtn) {
        throw new Error("Could not find attachment button.");
    }

    // Wait for menu to open
    await new Promise(r => setTimeout(r, 1000));

    // Click AUDIO option
    console.log("Setting up FileChooser interceptor...");
    const fileChooserPromise = page.waitForFileChooser({ timeout: 10000 });

    console.log("Looking for 'Audio' option (purple icon)...");
    const audioSelectors = [
        '[aria-label="Audio"]',
        'span[data-icon="attach-audio"]',
        'li[data-animate-dropdown-item="true"] span[data-icon="attach-audio"]'
    ];

    let mediaBtn;
    for (const sel of audioSelectors) {
        try {
            mediaBtn = await page.waitForSelector(sel, { timeout: 2000 });
            if (mediaBtn) {
                console.log("Found Audio button. Clicking...");
                await mediaBtn.click();
                break;
            }
        } catch (e) { }
    }

    if (!mediaBtn) {
        throw new Error("Could not find Audio attachment option.");
    }

    try {
        console.log("Waiting for file chooser event...");
        const fileChooser = await fileChooserPromise;
        console.log("File chooser intercepted! Accepting file...");
        await fileChooser.accept([voiceFilePath]);
    } catch (error) {
        console.error("Error handling file chooser:", error);
    }

    console.log("File accepted. Waiting for Send Preview...");

    // --- Wait for Preview Modal ---
    const sendSelectors = [
        'span[data-icon="send"]',
        'div[aria-label="Send"]',
        'span[data-icon="arrow-forward"]'
    ];

    let sendBtn;
    for (let i = 0; i < 30; i++) {
        for (const sSel of sendSelectors) {
            try {
                sendBtn = await page.waitForSelector(sSel, { visible: true, timeout: 500 });
                if (sendBtn) {
                    console.log(`Found Send button (Visible): ${sSel}`);
                    await new Promise(r => setTimeout(r, 500));
                    await sendBtn.click();
                    break;
                }
            } catch (e) { }
        }
        if (sendBtn) break;
        console.log("Waiting for Send button/Preview...");
        await new Promise(r => setTimeout(r, 1000));
    }

    if (!sendBtn) {
        console.log("Send button selector failed. Trying 'Enter' key...");
        await page.keyboard.press('Enter');
        await new Promise(r => setTimeout(r, 1000));
    }

    console.log("Finished sequence. Waiting 5s before finish...");
    await new Promise(r => setTimeout(r, 5000))

    // Do NOT close browser here loop continues in broadcast mode. 
    // Actually for broadcast we might want to keep browser open?
    // Current main.js calls sendVoiceNote multiple times, which launches browser each time.
    // That's fine but slow. For now let's keep it robust (launch per send).
    // If we want optimization, we pass browser instance. But let's stick to this for stability first.
    await browser.close()
}

module.exports = { sendVoiceNote }
