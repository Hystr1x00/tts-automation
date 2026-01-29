import sys
import os
import asyncio
import edge_tts

async def main():
    if len(sys.argv) < 2:
        print("Error: No text provided")
        sys.exit(1)

    input_arg = sys.argv[1]
    
    # Check if input is a file path
    if os.path.isfile(input_arg):
        try:
            with open(input_arg, "r", encoding="utf-8") as f:
                text = f.read()
            print(f"Reading text from file: {input_arg}")
        except Exception as e:
            print(f"Error reading file: {e}")
            sys.exit(1)
    else:
        text = input_arg

    # Voices: id-ID-GadisNeural (Female), id-ID-ArdiNeural (Male)
    voice = "id-ID-GadisNeural" 
    output_file = "voice.mp3"

    print(f"Generating audio for: {text} using {voice}")
    
    communicate = edge_tts.Communicate(text, voice)
    await communicate.save(output_file)
    print(f"Successfully saved to {output_file}")

if __name__ == "__main__":
    asyncio.run(main())
