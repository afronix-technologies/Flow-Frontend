# General Sans Font Setup

## Download Instructions

General Sans is available from **Fontshare** (official source by Indian Type Foundry):
https://www.fontshare.com/?q=General+Sans

### Step 1: Download the Font
1. Visit https://www.fontshare.com/?q=General+Sans
2. Click "Download" on the General Sans card
3. This will download a ZIP file containing all weight variations

### Step 2: Extract & Place Files
1. Extract the ZIP file
2. Copy all `.ttf` or `.otf` files to: `public/fonts/general-sans/`

### Step 3: Files You Need
The font family includes these weights:
- General Sans Regular (400)
- General Sans Medium (500)
- General Sans Semibold (600)
- General Sans Bold (700)

And their italic variants.

### Step 4: Activate in CSS
Once files are in place, the `src/styles.css` already has the @font-face rules commented out. 
Uncomment the General Sans section when files are ready.

## File Structure Expected
```
public/fonts/general-sans/
├── GeneralSans-Regular.ttf
├── GeneralSans-Medium.ttf
├── GeneralSans-Semibold.ttf
├── GeneralSans-Bold.ttf
└── [italic variants...]
```
