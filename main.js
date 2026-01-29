require("dotenv").config()
const readline = require("readline")
const { generateVoiceConversation } = require("./index")
const { sendVoiceNote } = require("./send")
const path = require("path")

// --- HARDCODED CONTACTS LIST ---
// Format: "628xxx" (International format without +) or "Name"
const BROADCAST_LIST = [
    "6287821533748", // Ganti dengan nomor target
    // "Nama Kontak Lain"
]

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
})

async function main() {
    console.log("--- WHATSAPP AI BROADCASTER ---")
    console.log("1. Kirim ke Single Kontak (Manual)")
    console.log("2. Kirim ke Broadcast List (Hardcoded)")

    rl.question("Pilih Mode (1/2): ", async (mode) => {
        if (mode === '2') {
            // BROADCAST MODE
            rl.question("Masukkan prompt/pesan AI untuk Broadcast: ", async (prompt) => {
                if (!prompt) { console.error("Prompt harus diisi!"); rl.close(); return; }

                try {
                    console.log("\n[1/2] Generating Voice...")
                    const fileName = await generateVoiceConversation(prompt)
                    const absolutePath = path.resolve(fileName)

                    console.log(`\n[2/2] Broadcasting to ${BROADCAST_LIST.length} contacts...`)

                    for (const contact of BROADCAST_LIST) {
                        console.log(`\n>>> Sending to: ${contact}`)
                        try {
                            await sendVoiceNote(contact, absolutePath)
                            console.log(`>>> Success sending to ${contact}`)
                        } catch (err) {
                            console.error(`>>> Failed sending to ${contact}: ${err.message}`)
                        }
                        // Delay safe
                        await new Promise(r => setTimeout(r, 5000));
                    }
                    console.log("\n--- Broadcast Finished ---")
                } catch (error) {
                    console.error("Error:", error)
                } finally {
                    rl.close()
                }
            })
        } else {
            // SINGLE Manual Mode
            rl.question("Masukkan prompt/pesan untuk AI: ", async (prompt) => {
                if (!prompt) {
                    console.error("Prompt tidak boleh kosong!")
                    rl.close()
                    return
                }

                rl.question("Masukkan Nama Kontak/Target WhatsApp: ", async (target) => {
                    if (!target) {
                        console.error("Target tidak boleh kosong!")
                        rl.close()
                        return
                    }

                    try {
                        const fileName = await generateVoiceConversation(prompt)
                        const absolutePath = path.resolve(fileName)

                        console.log(`Sending ${absolutePath} to ${target}...`)
                        await sendVoiceNote(target, absolutePath)
                        console.log("Done!")

                    } catch (error) {
                        console.error("Error occurred:", error)
                    } finally {
                        rl.close()
                    }
                })
            })
        }
    })
}

main()
