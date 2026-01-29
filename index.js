require("dotenv").config()
const fs = require("fs")
const Groq = require("groq-sdk")
const ffmpeg = require("fluent-ffmpeg")
const ffmpegPath = require("ffmpeg-static")
const { exec } = require("child_process")

ffmpeg.setFfmpegPath(ffmpegPath)

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
})

// Removed Google TTS client since we use Edge-TTS now

async function generateAIText(userMessage) {
    try {
        const completion = await groq.chat.completions.create({
            // Fallback to Llama 3.1 8B Instant if 70B is restricted
            model: "meta-llama/llama-4-scout-17b-16e-instruct",
            messages: [
                { role: "system", content: "Balas singkat dan jelas dalam Bahasa Indonesia gaul." },
                { role: "user", content: userMessage }
            ]
        })
        return completion.choices[0].message.content
    } catch (error) {
        console.error("AI Generation Error:", error.message)
        return "Maaf, AI lagi pusing. Coba lagi nanti."
    }
}

async function generateEdgeAudio(text) {
    return new Promise((resolve, reject) => {
        console.log("Calling Edge-TTS (Python)...")

        // Write text to a file to avoid command line length/formatting issues
        const inputFilePath = "tts_input.txt"
        fs.writeFileSync(inputFilePath, text, { encoding: "utf-8" })

        exec(`python tts_edge.py "${inputFilePath}"`, (error, stdout, stderr) => {
            if (error) {
                console.error(`exec error: ${error}`)
                return reject(error)
            }
            console.log(`Python Output: ${stdout.trim()}`)
            resolve()
        })
    })
}

function convertToOgg() {
    return new Promise((resolve, reject) => {
        // Edge-TTS outputs voice.mp3
        if (!fs.existsSync("voice.mp3")) {
            return reject(new Error("voice.mp3 not found!"))
        }

        ffmpeg("voice.mp3")
            .audioCodec("libopus")
            .audioChannels(1) // WhatsApp prefers mono for PTT
            .format("ogg")
            .save("voice.ogg")
            .on("end", () => {
                console.log("Conversion to OGG finished.")
                resolve()
            })
            .on("error", (err) => {
                console.error("FFmpeg Error:", err)
                reject(err)
            })
    })
}

async function generateVoiceConversation(userMessage) {
    console.log(`Generating response for: "${userMessage}"...`)
    const aiText = await generateAIText(userMessage)
    console.log("AI text:", aiText)

    await generateEdgeAudio(aiText)
    await convertToOgg()

    console.log("voice.ogg generated successfully.")
    return "voice.ogg"
}

// For direct prompt (no AI)
async function generateVoiceFromText(text) {
    console.log(`Generating voice for text: "${text}"...`)

    await generateEdgeAudio(text)
    await convertToOgg()

    console.log("voice.ogg generated successfully.")
    return "voice.ogg"
}

module.exports = { generateVoiceConversation, generateVoiceFromText }
