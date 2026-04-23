#!/bin/bash

# General Sans Font Setup Script
# This script will open the Fontshare download page for General Sans

echo "Opening Fontshare - General Sans font page..."
echo ""
echo "Steps to complete:"
echo "1. Download the General Sans font family"
echo "2. Extract the ZIP file"
echo "3. Copy the .ttf or .otf files to: public/fonts/general-sans/"
echo "4. Run 'npm start' to test the fonts"
echo ""
echo "Opening browser..."

# Try to open the Fontshare page (works on most systems)
if command -v xdg-open &> /dev/null; then
    xdg-open "https://www.fontshare.com/?q=General+Sans"
elif command -v open &> /dev/null; then
    open "https://www.fontshare.com/?q=General+Sans"
elif command -v start &> /dev/null; then
    start "https://www.fontshare.com/?q=General+Sans"
else
    echo "Please visit: https://www.fontshare.com/?q=General+Sans"
fi
