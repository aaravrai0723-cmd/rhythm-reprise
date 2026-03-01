#!/usr/bin/env python3
"""
Simple HTTP server to run the rhythm game.
Opens the game in your default browser automatically.
"""

import http.server
import socketserver
import webbrowser
import os
import sys
from pathlib import Path

PORT = 8000

class MyHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

def main():
    # Change to the script directory
    script_dir = Path(__file__).parent
    os.chdir(script_dir)
    
    # Check if dist folder exists
    if not os.path.exists('dist'):
        print("⚠️  Warning: dist/ folder not found. Run 'npm run build' first!")
        print("   Building now...")
        import subprocess
        result = subprocess.run(['npm', 'run', 'build'], capture_output=True, text=True)
        if result.returncode != 0:
            print("❌ Build failed!")
            print(result.stderr)
            return
        print("✅ Build successful!")
    
    # Start server
    with socketserver.TCPServer(("", PORT), MyHTTPRequestHandler) as httpd:
        url = f"http://localhost:{PORT}/index.html"
        print(f"🎵 Rhythm Reprise Server Starting...")
        print(f"🌐 Opening game at: {url}")
        print(f"📝 Press Ctrl+C to stop the server")
        print(f"")
        print(f"⚠️  Note: Make sure you have an audio file at songs/exampleSong/audio.mp3")
        
        # Open browser
        webbrowser.open(url)
        
        # Serve forever
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n👋 Server stopped. Thanks for playing!")

if __name__ == "__main__":
    main()

