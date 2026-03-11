#!/bin/bash
# PWA Icon Generator
# Requires: imagemagick or inkscape

echo "🎨 Generating PWA icons from SVG..."

# Check if inkscape is available
if command -v inkscape &> /dev/null; then
    sizes=(72 96 128 144 152 192 384 512)
    
    for size in "${sizes[@]}"; do
        inkscape -w $size -h $size icon.svg -o "icon-${size}x${size}.png"
        echo "✓ Generated icon-${size}x${size}.png"
    done
    
    echo "✅ All icons generated!"
else
    echo "❌ Inkscape not found. Please install it or use an online converter."
    echo "   sudo apt-get install inkscape"
    echo ""
    echo "Or manually convert icon.svg to PNG at these sizes:"
    echo "   72x72, 96x96, 128x128, 144x144, 152x152, 192x192, 384x384, 512x512"
fi
